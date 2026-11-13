import mongoose from 'mongoose'

const typingSessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  text: {
    type: String,
    required: true,
  },
  wpm: {
    type: Number,
    required: true,
  },
  accuracy: {
    type: Number,
    required: true,
  },
  errors: {
    type: Number,
    required: true,
  },
  duration: {
    type: Number, // in seconds
    required: true,
  },
  completedAt: {
    type: Date,
    default: Date.now,
  },
  errorMap: {
    type: Map,
    of: Number,
    default: new Map(),
  },
})

export const TypingSession = mongoose.models.TypingSession || mongoose.model('TypingSession', typingSessionSchema) 