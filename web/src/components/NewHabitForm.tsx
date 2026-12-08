import * as Checkbox from "@radix-ui/react-checkbox";
import { Check } from "phosphor-react";
import { FormEvent, useState } from "react";
import { request } from "../lib/api";

const availableWeekDays = [
  "Domingo",
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
];

interface NewHabitFormProps {
  onCreated: () => void;
}

export function NewHabitForm({ onCreated }: NewHabitFormProps) {
  const [title, setTitle] = useState("");
  const [weekDays, setWeekDays] = useState<number[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string>();

  async function createNewHabit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    const normalizedTitle = title.trim();

    if (!normalizedTitle || weekDays.length === 0) {
      setError("Informe o hábito e selecione ao menos um dia.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError(undefined);
      await request("/habits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: normalizedTitle, weekDays }),
      });
      setTitle("");
      setWeekDays([]);
      onCreated();
    } catch {
      setError("Não foi possível criar o hábito. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleToggleWeekDay(weekDay: number) {
    setWeekDays((currentDays) =>
      currentDays.includes(weekDay)
        ? currentDays.filter((day) => day !== weekDay)
        : [...currentDays, weekDay],
    );
  }

  return (
    <form onSubmit={createNewHabit} className="mt-6 flex w-full flex-col">
      <label htmlFor="title" className="font-semibold leading-tight">
        Qual seu comprometimento?
      </label>

      <input
        type="text"
        id="title"
        maxLength={120}
        placeholder="Ex.: exercícios, dormir bem..."
        className="mt-3 rounded-lg bg-zinc-800 p-4 text-white placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-600 focus:ring-offset-2 focus:ring-offset-zinc-900"
        autoFocus
        value={title}
        onChange={(event) => setTitle(event.target.value)}
      />

      <span className="mt-4 font-semibold leading-tight">Qual a recorrência?</span>

      <div className="mt-3 flex flex-col gap-3">
        {availableWeekDays.map((weekDay, index) => (
          <Checkbox.Root
            key={weekDay}
            className="group flex items-center gap-3 focus:outline-none"
            checked={weekDays.includes(index)}
            onCheckedChange={() => handleToggleWeekDay(index)}
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border-2 border-zinc-700 bg-zinc-800 transition-colors group-data-[state=checked]:border-green-500 group-data-[state=checked]:bg-green-500 group-focus:ring-2 group-focus:ring-violet-600 group-focus:ring-offset-2 group-focus:ring-offset-background">
              <Checkbox.Indicator>
                <Check size={20} className="text-white" />
              </Checkbox.Indicator>
            </span>
            <span className="leading-tight text-white">{weekDay}</span>
          </Checkbox.Root>
        ))}
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm text-red-400">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-6 flex items-center justify-center gap-3 rounded-lg bg-green-600 p-4 font-semibold transition-colors hover:bg-green-500 focus:outline-none focus:ring-2 focus:ring-green-600 focus:ring-offset-2 focus:ring-offset-zinc-900 disabled:cursor-wait disabled:opacity-60"
      >
        <Check size={20} weight="bold" />
        {isSubmitting ? "Criando..." : "Confirmar"}
      </button>
    </form>
  );
}
