
require('dotenv').config()
const mongoose = require('mongoose')
const { User } = require('../models')

const resetPassword = async () => {
  await mongoose.connect(process.env.MONGODB_URI)

  const email = process.argv[2]
  const newPassword = process.argv[3]

  if (!email || !newPassword) {
    console.log('Usage: node scripts/resetPassword.js <email> <newPassword>')
    process.exit(1)
  }

  const user = await User.findOne({ email })
  if (!user) {
    console.log('❌ User not found')
    process.exit(1)
  }

  user.password = newPassword
  await user.save()

  console.log(`✅ Password reset for ${user.name} (${user.email})`)
  console.log(`New password: ${newPassword}`)

  process.exit(0)
}

resetPassword()