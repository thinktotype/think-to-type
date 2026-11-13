import Link from 'next/link'
import { motion } from 'framer-motion'
import { Navigation } from '@/components/Navigation'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navigation />
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mb-4">
              Think & Type
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              Master typing with interactive lessons and real-time feedback
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg"
            >
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                Start Typing
              </h2>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Begin your typing journey with our interactive practice sessions.
                Track your progress and improve your speed and accuracy.
              </p>
              <Link
                href="/practice"
                className="inline-block bg-primary-600 text-white px-6 py-2 rounded-md hover:bg-primary-700 transition-colors"
              >
                Start Practice
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg"
            >
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                Track Progress
              </h2>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                View your typing statistics, track improvements, and earn
                achievements as you progress through different levels.
              </p>
              <Link
                href="/dashboard"
                className="inline-block bg-primary-600 text-white px-6 py-2 rounded-md hover:bg-primary-700 transition-colors"
              >
                View Dashboard
              </Link>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg"
          >
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
              Features
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-4xl mb-2">🎯</div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Real-time Feedback
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  Get instant feedback on your typing speed and accuracy
                </p>
              </div>
              <div className="text-center">
                <div className="text-4xl mb-2">📊</div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Progress Tracking
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  Track your improvement over time with detailed statistics
                </p>
              </div>
              <div className="text-center">
                <div className="text-4xl mb-2">🎮</div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Interactive Games
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  Learn while having fun with typing games and challenges
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </main>
    </div>
  )
} 