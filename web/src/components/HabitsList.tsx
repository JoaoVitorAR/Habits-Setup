import * as Checkbox from "@radix-ui/react-checkbox";
import dayjs from "dayjs";
import { Check } from "phosphor-react";
import { useEffect, useState } from "react";
import { request } from "../lib/api";

interface HabitsListProps {
  date: Date;
  onProgressChange: (completed: number, amount: number) => void;
}

interface HabitsInfo {
  possibleHabits: Array<{
    id: string;
    title: string;
    created_at: string;
  }>;
  completedHabits: string[];
}

export function HabitsList({ date, onProgressChange }: HabitsListProps) {
  const [habitsInfo, setHabitsInfo] = useState<HabitsInfo>();
  const [pendingHabitId, setPendingHabitId] = useState<string>();
  const [error, setError] = useState<string>();
  const dateKey = dayjs(date).format("YYYY-MM-DD");

  useEffect(() => {
    const controller = new AbortController();

    request<HabitsInfo>(`/day?date=${dateKey}`, { signal: controller.signal })
      .then((habits) => {
        setHabitsInfo(habits);
        onProgressChange(habits.completedHabits.length, habits.possibleHabits.length);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError("Não foi possível carregar os hábitos deste dia.");
        }
      });

    return () => controller.abort();
  }, [dateKey, onProgressChange]);

  async function handleToggleHabit(habitId: string) {
    if (!habitsInfo || pendingHabitId) return;

    try {
      setPendingHabitId(habitId);
      setError(undefined);
      const { completed } = await request<{ completed: boolean }>(`/habits/${habitId}/toggle`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date: dateKey }),
      });

      const completedIds = new Set(habitsInfo.completedHabits);
      if (completed) completedIds.add(habitId);
      else completedIds.delete(habitId);
      const completedHabits = [...completedIds];

      setHabitsInfo({ ...habitsInfo, completedHabits });
      onProgressChange(completedHabits.length, habitsInfo.possibleHabits.length);
    } catch {
      setError("Não foi possível atualizar o hábito.");
    } finally {
      setPendingHabitId(undefined);
    }
  }

  const isToday = dayjs(date).isSame(dayjs(), "day");

  return (
    <div className="mt-6 flex flex-col gap-3">
      {habitsInfo?.possibleHabits.map((habit) => (
        <Checkbox.Root
          key={habit.id}
          onCheckedChange={() => handleToggleHabit(habit.id)}
          checked={habitsInfo.completedHabits.includes(habit.id)}
          disabled={!isToday || Boolean(pendingHabitId)}
          className="group flex items-center gap-3 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-zinc-700 bg-zinc-800 transition-colors group-data-[state=checked]:border-green-500 group-data-[state=checked]:bg-green-500 group-focus:ring-2 group-focus:ring-violet-600 group-focus:ring-offset-2 group-focus:ring-offset-background">
            <Checkbox.Indicator>
              <Check size={20} className="text-white" />
            </Checkbox.Indicator>
          </span>
          <span className="text-xl font-semibold leading-tight text-white group-data-[state=checked]:text-zinc-400 group-data-[state=checked]:line-through">
            {habit.title}
          </span>
        </Checkbox.Root>
      ))}

      {habitsInfo?.possibleHabits.length === 0 && (
        <p className="text-sm text-zinc-400">Nenhum hábito planejado para este dia.</p>
      )}
      {!habitsInfo && !error && <p role="status" className="text-sm text-zinc-400">Carregando hábitos…</p>}
      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
    </div>
  );
}
