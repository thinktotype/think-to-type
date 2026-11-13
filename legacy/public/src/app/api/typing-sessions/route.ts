import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import connectDB from '@/lib/db'
import { TypingSession } from '@/models/TypingSession'
import { User } from '@/models/User'

export async function POST(req: Request) {
  try {
    const session = await getServerSession()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    const { text, wpm, accuracy, errors, duration, errorMap } = await req.json()

    const user = await User.findOne({ email: session.user.email })
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const typingSession = await TypingSession.create({
      userId: user._id,
      text,
      wpm,
      accuracy,
      errors,
      duration,
      errorMap,
    })

    // Update user's experience and level
    const experienceGained = Math.round((wpm * accuracy) / 100)
    user.experience += experienceGained
    user.level = Math.floor(user.experience / 1000) + 1
    user.lastActive = new Date()
    await user.save()

    return NextResponse.json(typingSession)
  } catch (error) {
    console.error('Error saving typing session:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession()
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()

    const user = await User.findOne({ email: session.user.email })
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const typingSessions = await TypingSession.find({ userId: user._id })
      .sort({ completedAt: -1 })
      .limit(10)

    return NextResponse.json(typingSessions)
  } catch (error) {
    console.error('Error fetching typing sessions:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
} 