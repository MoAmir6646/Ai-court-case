require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const { User } = require('../models')

const verify = async () => {
  await mongoose.connect(process.env.MONGODB_URI)

  const user = await User.findOne({ email: 'sajju@gmail.com' }).select('+password')
  
  console.log('User found:', !!user)
  console.log('Stored hash:', user.password)
  
  const testPassword = 'newpass123'
  const isMatch = await bcrypt.compare(testPassword, user.password)
  console.log(`Does "${testPassword}" match?`, isMatch)

  process.exit(0)
}

verify()