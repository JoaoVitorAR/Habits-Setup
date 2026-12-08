import * as Dialog from "@radix-ui/react-dialog";
import { Plus, X } from "phosphor-react";
import { useState } from "react";
import logoImage from "../assets/logo.svg";
import { NewHabitForm } from "./NewHabitForm";

interface HeaderProps {
  onHabitCreated: () => void;
}

export function Header({ onHabitCreated }: HeaderProps) {
  const [isOpen, setIsOpen] = useState(false);

  function handleHabitCreated() {
    setIsOpen(false);
    onHabitCreated();
  }

  return (
    <header className="flex w-full items-center justify-between gap-4">
      <div>
        <img src={logoImage} alt="Habits" className="w-32 sm:w-auto" />
      </div>

      <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
        <Dialog.Trigger
          type="button"
          className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-3 font-semibold text-white transition-colors hover:bg-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-600 focus:ring-offset-2 focus:ring-offset-background sm:px-5"
        >
          <Plus size={20} aria-hidden="true" />
          Novo hábito
        </Dialog.Trigger>

        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm" />
          <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[90dvh] w-[calc(100%_-_2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl sm:p-8">
            <Dialog.Close className="absolute right-6 top-6 rounded-lg text-zinc-400 transition-colors hover:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-violet-600 focus:ring-offset-2 focus:ring-offset-zinc-900">
              <X size={24} aria-label="Fechar" />
            </Dialog.Close>

            <Dialog.Title className="text-3xl font-extrabold leading-tight">
              Criar hábito
            </Dialog.Title>
            <Dialog.Description className="mt-2 text-sm text-zinc-400">
              Escolha um compromisso e os dias em que deseja praticá-lo.
            </Dialog.Description>

            <NewHabitForm onCreated={handleHabitCreated} />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </header>
  );
}
