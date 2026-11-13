import type { Metadata } from 'next'
import { Inter, Roboto_Mono } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
})

const robotoMono = Roboto_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-roboto-mono',
})

export const metadata: Metadata = {
  title: 'Think & Type - Master Your Typing Skills',
  description: 'Learn typing with interactive lessons, games, and real-time feedback. Progress from beginner to advanced with our structured learning path.',
  keywords: 'typing, typing practice, typing games, typing lessons, typing speed, typing accuracy',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${robotoMono.variable}`}>
      <body className="min-h-screen bg-white dark:bg-gray-900">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
} 