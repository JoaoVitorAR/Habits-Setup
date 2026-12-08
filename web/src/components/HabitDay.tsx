import * as Popover from '@radix-ui/react-popover';
import clsx from 'clsx'
import { ProgressBar } from './ProgressBar';
import dayjs from 'dayjs';
import { HabitsList } from './HabitsList';
import { useCallback, useState } from 'react';

interface HabitProps {
    date: Date
    completed?: number
    amount?: number
    onProgressChange: (date: string, completed: number, amount: number) => void
}

export function HabitDay({completed = 0, amount = 0, date, onProgressChange}: HabitProps){
    const [open, setOpen] = useState(false)
    const completedPercentage = amount > 0 ? Math.round((completed / amount) * 100) : 0
    const day = dayjs(date)
    const dateKey = day.format('YYYY-MM-DD')
    const fullDate = day.format('DD/MM/YYYY')
    const dayAndMonth = day.format('DD/MM')
    const dayOfWeek = day.format('dddd')
    const isToday = day.isSame(dayjs(), 'day')

    const handleProgressChange = useCallback((completed: number, amount: number) => {
        onProgressChange(dateKey, completed, amount)
    }, [dateKey, onProgressChange])

    return(
        <Popover.Root open={open} onOpenChange={setOpen}>
          <div className="group relative size-8 sm:size-9">
            <Popover.Trigger
                aria-label={`${dayOfWeek}, ${fullDate}: ${completedPercentage}% concluído`}
                aria-current={isToday ? 'date' : undefined}
                className={clsx('peer block size-full rounded-md border transition-colors hover:brightness-125 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white', {
                    'bg-zinc-900 border-zinc-800': completedPercentage === 0,
                    'bg-violet-900 border-violet-700': completedPercentage > 0 && completedPercentage < 20,
                    'bg-violet-800 border-violet-600': completedPercentage >= 20 && completedPercentage < 40,
                    'bg-violet-700 border-violet-500': completedPercentage >= 40 && completedPercentage < 60,
                    'bg-violet-600 border-violet-500': completedPercentage >= 60 && completedPercentage < 80,
                    'bg-violet-500 border-violet-400': completedPercentage >= 80,
                    'ring-2 ring-inset ring-violet-300': isToday,
                })}
            />
            {!open && (
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-md border border-zinc-700 bg-zinc-900 px-2 py-1 text-xs font-semibold text-zinc-100 shadow-lg group-hover:block peer-focus-visible:block"
                >
                    {fullDate}
                </span>
            )}
          </div>

            <Popover.Portal>
                <Popover.Content sideOffset={8} collisionPadding={12} className="z-20 flex w-80 max-w-[calc(100vw_-_1.5rem)] flex-col rounded-xl border border-zinc-700 bg-zinc-900 p-5 shadow-xl">
                    <span className="font-semibold text-zinc-400">{dayOfWeek}</span>
                    <span className="mt-1 font-extrabold leading-tight text-3xl">{dayAndMonth}</span>

                    <ProgressBar progress={completedPercentage}/>

                    <HabitsList date={date} onProgressChange={handleProgressChange}/>
                    
                    <Popover.Arrow height={8} width={16} className="fill-zinc-900"/>
                </Popover.Content>
            </Popover.Portal>
        </Popover.Root>
        
    )
}
