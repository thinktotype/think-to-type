'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useSession } from 'next-auth/react'

interface TypingStats {
  wpm: number
  accuracy: number
  errors: number
  timeElapsed: number
  errorMap: Map<string, number>
}

interface Word {
  text: string
  status: 'pending' | 'current' | 'correct' | 'incorrect'
  errors: number
}

interface TypingPracticeProps {
  timer: number
}

export function TypingPractice({ timer: initialTimer }: TypingPracticeProps) {
  const { data: session } = useSession()
  const [text, setText] = useState('')
  const [userInput, setUserInput] = useState('')
  const [startTime, setStartTime] = useState<number | null>(null)
  const [stats, setStats] = useState<TypingStats>({
    wpm: 0,
    accuracy: 100,
    errors: 0,
    timeElapsed: 0,
    errorMap: new Map(),
  })
  const [isActive, setIsActive] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [timer, setTimer] = useState(initialTimer)
  const [words, setWords] = useState<Word[]>([])
  const [currentWordIndex, setCurrentWordIndex] = useState(0)

  // Update timer when prop changes
  useEffect(() => {
    setTimer(initialTimer)
  }, [initialTimer])

  // Sample text for practice
  const sampleText = 'The quick brown fox jumps over the lazy dog. This is a sample text for typing practice.'

  useEffect(() => {
    setText(sampleText)
    // Split text into words and initialize word status
    const initialWords = sampleText.split(' ').map(word => ({
      text: word,
      status: 'pending',
      errors: 0
    }))
    setWords(initialWords)
  }, [])

  const calculateStats = useCallback(() => {
    if (!startTime) return

    const timeElapsed = (Date.now() - startTime) / 1000 / 60 // in minutes
    const wordsTyped = userInput.trim().split(/\s+/).length
    const wpm = Math.round(wordsTyped / timeElapsed)

    let errors = 0
    const errorMap = new Map<string, number>()

    for (let i = 0; i < userInput.length; i++) {
      if (userInput[i] !== text[i]) {
        errors++
        const key = text[i]
        errorMap.set(key, (errorMap.get(key) || 0) + 1)
      }
    }

    const accuracy = Math.max(
      0,
      Math.round(((userInput.length - errors) / userInput.length) * 100)
    )

    setStats({
      wpm,
      accuracy,
      errors,
      timeElapsed: timeElapsed * 60, // in seconds
      errorMap,
    })
  }, [startTime, userInput, text])

  useEffect(() => {
    let interval: NodeJS.Timeout

    if (isActive) {
      interval = setInterval(() => {
        calculateStats()
        if (timer > 0) {
          setTimer(prev => prev - 1)
        } else {
          setIsActive(false)
          if (session) {
            saveSession()
          }
        }
      }, 1000)
    }

    return () => {
      if (interval) {
        clearInterval(interval)
      }
    }
  }, [isActive, calculateStats, timer, session])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setUserInput(value)

    if (!isActive && value.length > 0) {
      setIsActive(true)
      setStartTime(Date.now())
    }

    // Update word status based on typing
    const currentWord = words[currentWordIndex]
    if (currentWord) {
      const isCorrect = value === currentWord.text
      const newWords = [...words]
      newWords[currentWordIndex] = {
        ...currentWord,
        status: isCorrect ? 'correct' : 'incorrect',
        errors: isCorrect ? 0 : 1
      }
      setWords(newWords)

      if (isCorrect) {
        setCurrentWordIndex(prev => prev + 1)
        setUserInput('')
      }
    }

    if (currentWordIndex === words.length - 1 && value === words[words.length - 1].text) {
      setIsActive(false)
      if (session) {
        saveSession()
      }
    }
  }

  const saveSession = async () => {
    if (isSaving) return

    try {
      setIsSaving(true)
      const response = await fetch('/api/typing-sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          wpm: stats.wpm,
          accuracy: stats.accuracy,
          errors: stats.errors,
          duration: stats.timeElapsed,
          errorMap: Object.fromEntries(stats.errorMap),
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to save session')
      }
    } catch (error) {
      console.error('Error saving typing session:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const renderWords = () => {
    return words.map((word, index) => {
      let className = 'word'
      if (word.status === 'correct') {
        className += ' text-green-500'
      } else if (word.status === 'incorrect') {
        className += ' text-red-500'
      } else if (index === currentWordIndex) {
        className += ' text-blue-500'
      }
      return (
        <span key={index} className={className + ' mx-1'}>
          {word.text}
        </span>
      )
    })
  }

  return (
    <div className="typing-container">
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <div className="text-xl font-semibold">Time: {timer}s</div>
          <div className="text-xl font-semibold">WPM: {stats.wpm}</div>
          <div className="text-xl font-semibold">Accuracy: {stats.accuracy}%</div>
        </div>
        <div className="text-2xl mb-4 p-4 bg-gray-100 dark:bg-gray-800 rounded-lg">
          {renderWords()}
        </div>
        <input
          type="text"
          value={userInput}
          onChange={handleInputChange}
          className="typing-input w-full p-2 border rounded-md"
          placeholder="Start typing..."
          disabled={!isActive || timer === 0}
        />
      </div>

      {!isActive && timer === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 p-4 bg-green-100 dark:bg-green-900 rounded-lg"
        >
          <h3 className="text-lg font-semibold text-green-800 dark:text-green-200">
            Practice Complete!
          </h3>
          <p className="text-green-700 dark:text-green-300">
            Great job! Your final stats: {stats.wpm} WPM with {stats.accuracy}%
            accuracy.
          </p>
          {session && isSaving && (
            <p className="text-sm text-green-600 dark:text-green-400 mt-2">
              Saving your progress...
            </p>
          )}
        </motion.div>
      )}
    </div>
  )
} 