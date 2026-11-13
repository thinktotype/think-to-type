import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec)

async function runSeed() {
  try {
    console.log('Running database seed...')
    await execAsync('ts-node src/lib/seed.ts')
    console.log('Database seed completed successfully')
  } catch (error) {
    console.error('Error running database seed:', error)
    process.exit(1)
  }
}

runSeed() 