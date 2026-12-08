import dayjs from "dayjs";
import { useCallback, useEffect, useMemo, useState } from "react";
import { request } from "../lib/api";
import { HabitDay } from "./HabitDay";

const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
type Progress = {
  amount: number;
  completed: number;
};
type Summary = Array<Progress & { date: string }>;

interface SummaryTableProps {
  refreshKey: number;
}

export function SummaryTable({ refreshKey }: SummaryTableProps) {
  const [selectedMonth, setSelectedMonth] = useState(() => dayjs().format("YYYY-MM"));
  const [progressByDate, setProgressByDate] = useState(() => new Map<string, Progress>());
  const [oldestMonth, setOldestMonth] = useState(() => dayjs().startOf("month").subtract(11, "month"));
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>();

  const dates = useMemo(() => {
    const firstDay = dayjs(`${selectedMonth}-01`);
    return Array.from({ length: firstDay.daysInMonth() }, (_, index) =>
      firstDay.add(index, "day").toDate(),
    );
  }, [selectedMonth]);

  const currentMonth = dayjs().startOf("month");
  const monthOptions = Array.from(
    { length: currentMonth.diff(oldestMonth, "month") + 1 },
    (_, index) => currentMonth.subtract(index, "month"),
  );

  const updateProgress = useCallback((date: string, completed: number, amount: number) => {
    setProgressByDate((current) => {
      const previous = current.get(date);
      if (previous?.completed === completed && previous.amount === amount) return current;
      return new Map(current).set(date, { completed, amount });
    });
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSummary() {
      try {
        setIsLoading(true);
        setError(undefined);
        const days = await request<Summary>("/summary", {
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;
        setProgressByDate(new Map(days.map((day) => [day.date.slice(0, 10), day])));
        setOldestMonth((previous) => days.reduce((oldest, day) => {
          const month = dayjs(day.date.slice(0, 10)).startOf("month");
          return month.isBefore(oldest) ? month : oldest;
        }, previous));
      } catch {
        if (!controller.signal.aborted) {
          setError("Não foi possível carregar o histórico de hábitos.");
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    loadSummary();
    return () => controller.abort();
  }, [refreshKey]);

  return (
    <section
      aria-labelledby="summary-title"
      className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4 shadow-2xl shadow-black/20 sm:p-6"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 id="summary-title" className="text-2xl font-bold sm:text-3xl">
            Calendário de hábitos
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Selecione um dia para ver os hábitos. Você pode marcar os de hoje.
          </p>
        </div>
        <label className="flex flex-col gap-1 text-xs font-semibold text-zinc-400">
          Mês
          <select
            value={selectedMonth}
            onChange={(event) => setSelectedMonth(event.target.value)}
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm font-medium text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
          >
            {monthOptions.map((month) => (
              <option key={month.format("YYYY-MM")} value={month.format("YYYY-MM")}>
                {month.format("MMMM [de] YYYY")}
              </option>
            ))}
          </select>
        </label>
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-lg bg-red-950/60 p-3 text-sm text-red-300">
          {error}
        </p>
      )}

      <div className="flex min-w-0">
        <div aria-hidden="true" className="mr-3 grid shrink-0 grid-flow-row grid-rows-7 gap-2 self-start">
          {weekDays.map((weekDay) => (
            <div
              key={weekDay}
              className="flex h-8 items-center text-xs font-semibold text-zinc-400 sm:h-9"
            >
              {weekDay}
            </div>
          ))}
        </div>

        <div role="group" aria-label="Dias do mês" className="grid grid-flow-col grid-rows-7 gap-x-1 gap-y-2 min-[375px]:gap-x-2">
          {Array.from({ length: dates[0].getDay() }, (_, index) => (
            <div key={`start-${index}`} aria-hidden="true" />
          ))}
          {dates.map((date) => {
            const dateKey = dayjs(date).format("YYYY-MM-DD");
            const dayInSummary = progressByDate.get(dateKey);

            return (
              <HabitDay
                key={dateKey}
                date={date}
                amount={dayInSummary?.amount}
                completed={dayInSummary?.completed}
                onProgressChange={updateProgress}
              />
            );
          })}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-400">
        {isLoading && <span role="status">Carregando resumo…</span>}
        <div className="ml-auto flex items-center gap-1.5" aria-label="Escala de conclusão">
          <span className="mr-1">Menos</span>
          <span aria-hidden="true" className="size-3 rounded-sm border border-zinc-700 bg-zinc-800" />
          <span aria-hidden="true" className="size-3 rounded-sm bg-violet-900" />
          <span aria-hidden="true" className="size-3 rounded-sm bg-violet-700" />
          <span aria-hidden="true" className="size-3 rounded-sm bg-violet-500" />
          <span className="ml-1">Mais</span>
        </div>
      </div>
    </section>
  );
}
