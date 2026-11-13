'use client'

import { useState } from 'react'
import { TypingPractice } from '@/components/TypingPractice'
import { TimerSelect } from '@/components/TimerSelect'
import { Navigation } from '@/components/Navigation'

export default function PracticePage() {
  const [timer, setTimer] = useState(60)

  const handleTimerChange = (seconds: number) => {
    setTimer(seconds)
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navigation />
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
          Typing Practice
        </h1>
        <TimerSelect onTimerChange={handleTimerChange} initialTimer={timer} />
        <TypingPractice timer={timer} />
      </main>
    </div>
  )
} 