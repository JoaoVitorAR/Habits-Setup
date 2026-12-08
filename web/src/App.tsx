import './styles/global.css'
import './lib/dayjs'
import { useState } from 'react'
import { Header } from './components/Header'
import { SummaryTable } from './components/SummaryTable'

export function App() {
  const [summaryVersion, setSummaryVersion] = useState(0)

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(124,58,237,0.12),_transparent_38%)] px-4 py-10 sm:px-8 sm:py-16">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 sm:gap-14">
        <Header onHabitCreated={() => setSummaryVersion((value) => value + 1)} />
        <SummaryTable refreshKey={summaryVersion} />
      </div>
    </main>
  )
}
