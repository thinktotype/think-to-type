import connectDB from './db'

const exercises = [
  {
    level: 1,
    type: 'letters',
    text: 'asdf jkl; asdf jkl; asdf jkl;',
    description: 'Basic home row keys',
  },
  {
    level: 1,
    type: 'letters',
    text: 'qwer uiop qwer uiop qwer uiop',
    description: 'Top row keys',
  },
  {
    level: 1,
    type: 'letters',
    text: 'zxcv bnm, zxcv bnm, zxcv bnm,',
    description: 'Bottom row keys',
  },
  {
    level: 2,
    type: 'words',
    text: 'the quick brown fox jumps over the lazy dog',
    description: 'Common words and basic punctuation',
  },
  {
    level: 2,
    type: 'words',
    text: 'hello world! how are you today?',
    description: 'Simple sentences with punctuation',
  },
  {
    level: 3,
    type: 'paragraph',
    text: 'The quick brown fox jumps over the lazy dog. This pangram contains every letter of the English alphabet at least once. Pangrams are often used to display font samples and test keyboards.',
    description: 'Full paragraph with punctuation',
  },
  {
    level: 3,
    type: 'paragraph',
    text: 'Programming is the process of creating a set of instructions that tell a computer how to perform a task. Programming can be done using a variety of computer programming languages.',
    description: 'Technical content',
  },
]

async function seed() {
  try {
    await connectDB()

    // Create exercises collection if it doesn't exist
    const Exercise = mongoose.models.Exercise || mongoose.model('Exercise', new mongoose.Schema({
      level: Number,
      type: String,
      text: String,
      description: String,
    }))

    // Clear existing exercises
    await Exercise.deleteMany({})

    // Insert new exercises
    await Exercise.insertMany(exercises)

    console.log('Database seeded successfully')
    process.exit(0)
  } catch (error) {
    console.error('Error seeding database:', error)
    process.exit(1)
  }
}

seed() 