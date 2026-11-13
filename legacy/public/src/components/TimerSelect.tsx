'use client'

import { useState } from 'react'

interface TimerSelectProps {
  onTimerChange: (seconds: number) => void
  initialTimer?: number
}

export function TimerSelect({ onTimerChange, initialTimer = 60 }: TimerSelectProps) {
  const [selectedTimer, setSelectedTimer] = useState(initialTimer)

  const timerOptions = [30, 60, 120, 300, 600, 1800] // 30s, 1min, 2min, 5min, 10min, 30min

  const handleTimerChange = (seconds: number) => {
    setSelectedTimer(seconds)
    onTimerChange(seconds)
  }

  return (
    <div className="mb-6">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        Select Timer Duration
      </label>
      <div className="flex gap-2">
        {timerOptions.map((seconds) => (
          <button
            key={seconds}
            onClick={() => handleTimerChange(seconds)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedTimer === seconds
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {seconds === 30
              ? '30s'
              : seconds === 60
              ? '1m'
              : seconds === 120
              ? '2m'
              : seconds === 300
              ? '5m'
              : seconds === 600
              ? '10m'
              : '30m'}
          </button>
        ))}
      </div>
    </div>
  )
} 