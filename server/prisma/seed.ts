import { prisma } from "../src/lib/prisma";
import { today } from "../src/lib/calendar";

const examples = [
  { title: "Beber 2 L de água", weekDays: [0, 1, 2, 3, 4, 5, 6] },
  { title: "Fazer exercício", weekDays: [1, 3, 5] },
  { title: "Ler por 20 minutos", weekDays: [0, 2, 4, 6] },
];

async function seed() {
  const currentDay = today();

  const inserted = await prisma.$transaction(async (db) => {
    if (await db.habit.count()) return false;

    const habits = [];
    for (const { title, weekDays } of examples) {
      const habit = await db.habit.create({
        data: {
          title,
          created_at: currentDay.subtract(55, "day").toDate(),
          weekDays: { create: weekDays.map((week_day) => ({ week_day })) },
        },
      });
      habits.push({ id: habit.id, weekDays });
    }

    // Cria oito semanas de histórico e deixa os hábitos de hoje disponíveis.
    for (let offset = 1; offset <= 55; offset++) {
      const date = currentDay.subtract(offset, "day");
      const dayHabits = habits
        .filter(({ weekDays }, index) => weekDays.includes(date.day()) && (offset + index) % 5 !== 0)
        .map(({ id }) => ({ habit_id: id }));

      if (dayHabits.length) {
        await db.day.upsert({
          where: { date: date.toDate() },
          update: { dayHabits: { create: dayHabits } },
          create: { date: date.toDate(), dayHabits: { create: dayHabits } },
        });
      }
    }

    return true;
  }, { timeout: 15000 });

  console.log(inserted ? "Dados de demonstração incluídos." : "O banco já tem hábitos. Seed ignorado.");
}

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
