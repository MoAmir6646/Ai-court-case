require('dotenv').config()
const mongoose = require('mongoose')
const { Lawyer, User } = require('../models')

const cleanup = async () => {
  await mongoose.connect(process.env.MONGODB_URI)

  const allLawyers = await Lawyer.find()
  let deletedCount = 0
  let validCount = 0

  for (const lawyer of allLawyers) {
    const user = await User.findById(lawyer.userId)
    if (!user) {
      console.log(`❌ Deleting orphaned lawyer: ${lawyer._id}`)
      await Lawyer.findByIdAndDelete(lawyer._id)
      deletedCount++
    } else {
      console.log(`✅ Valid: ${user.name} (${lawyer._id})`)
      validCount++
    }
  }

  console.log(`\nTotal deleted: ${deletedCount}`)
  console.log(`Total valid: ${validCount}`)
  process.exit(0)
}

cleanup()