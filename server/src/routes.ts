import { FastifyInstance } from "fastify";
import { z } from "zod";
import { calendarDate, today } from "./lib/calendar";
import { prisma } from "./lib/prisma";

const createHabitBody = z.object({
  title: z.string().trim().min(1).max(120),
  weekDays: z.array(z.number().int().min(0).max(6)).min(1).max(7)
    .refine((days) => new Set(days).size === days.length, {
      message: "Os dias da semana não podem se repetir.",
    }),
});
const getDayQuery = z.object({ date: calendarDate });
const toggleHabitParams = z.object({ id: z.uuid() });
const toggleHabitBody = z.object({ date: calendarDate.optional() });

export async function appRoutes(app: FastifyInstance) {
  app.get("/health", async () => ({ status: "ok" }));

  app.post("/habits", async (request, reply) => {
    const { title, weekDays } = createHabitBody.parse(request.body);

    const habit = await prisma.habit.create({
      data: {
        title,
        created_at: today().toDate(),
        weekDays: {
          create: weekDays.map((weekDay) => ({ week_day: weekDay })),
        },
      },
    });

    return reply.status(201).send(habit);
  });

  app.get("/day", async (request) => {
    const { date } = getDayQuery.parse(request.query);
    const [possibleHabits, day] = await Promise.all([
      prisma.habit.findMany({
        where: {
          created_at: { lte: date.toDate() },
          weekDays: { some: { week_day: date.day() } },
        },
        orderBy: { created_at: "asc" },
      }),
      prisma.day.findUnique({
        where: { date: date.toDate() },
        select: { dayHabits: { select: { habit_id: true } } },
      }),
    ]);
    const completedIds = new Set(day?.dayHabits.map(({ habit_id }) => habit_id));

    return {
      possibleHabits,
      completedHabits: possibleHabits.filter(({ id }) => completedIds.has(id)).map(({ id }) => id),
    };
  });

  app.patch("/habits/:id/toggle", async (request, reply) => {
    const { id } = toggleHabitParams.parse(request.params);
    const { date } = toggleHabitBody.parse(request.body ?? {});
    const currentDay = today();
    const targetDate = date ?? currentDay;

    if (targetDate.valueOf() !== currentDay.valueOf()) {
      return reply.status(409).send({ message: "Só é possível editar hábitos de hoje." });
    }

    const habit = await prisma.habit.findUnique({
      where: { id },
      select: { created_at: true, weekDays: { where: { week_day: targetDate.day() } } },
    });
    if (!habit) {
      return reply.status(404).send({ message: "Hábito não encontrado." });
    }
    if (!habit.weekDays.length || habit.created_at > targetDate.toDate()) {
      return reply.status(409).send({ message: "Este hábito não está planejado para hoje." });
    }

    const completed = await prisma.$transaction(async (transaction) => {
      const day = await transaction.day.upsert({
        where: { date: targetDate.toDate() },
        update: {},
        create: { date: targetDate.toDate() },
      });
      const dayHabit = await transaction.dayHabit.findUnique({
        where: {
          day_id_habit_id: { day_id: day.id, habit_id: id },
        },
      });

      if (dayHabit) {
        await transaction.dayHabit.delete({ where: { id: dayHabit.id } });
        return false;
      }

      await transaction.dayHabit.create({
        data: { day_id: day.id, habit_id: id },
      });
      return true;
    });

    return { completed };
  });

  app.get("/summary", async () => {
    const currentDay = today();
    const summary = await prisma.$queryRaw<
      Array<{ id: string; date: Date; completed: number; amount: number }>
    >`
      SELECT
        D.id,
        D.date,
        (
          SELECT cast(count(*) as float)
          FROM days_habits DH
          JOIN habits H ON H.id = DH.habit_id
          JOIN habit_week_days HWD ON HWD.habit_id = H.id
          WHERE DH.day_id = D.id
            AND HWD.week_day = cast(strfTime('%w', D.date / 1000.0, 'unixepoch') as int)
            AND H.created_at <= D.date
        ) as completed,
        (
          SELECT cast(count(*) as float)
          FROM habit_week_days HWD
          JOIN habits H ON H.id = HWD.habit_id
          WHERE
            HWD.week_day = cast(strfTime('%w', D.date / 1000.0, 'unixepoch') as int)
            AND H.created_at <= D.date
        ) as amount
      FROM days D
      ORDER BY D.date
    `;

    if (!summary.some(({ date }) => date.getTime() === currentDay.valueOf())) {
      const amount = await prisma.habit.count({
        where: {
          created_at: { lte: currentDay.toDate() },
          weekDays: { some: { week_day: currentDay.day() } },
        },
      });
      if (amount > 0) {
        summary.push({ id: "today", date: currentDay.toDate(), amount, completed: 0 });
      }
    }

    return summary;
  });
}
