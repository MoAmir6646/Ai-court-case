require('dotenv').config()
const mongoose = require('mongoose')
const { User, Lawyer, Case } = require('../models')

const check = async () => {
  await mongoose.connect(process.env.MONGODB_URI)

  const user = await User.findOne({ email: 'azam@gmail.com' })
  if (!user) {
    console.log('❌ User azam not found')
    process.exit(1)
  }
  console.log('User ID:', user._id)

  const lawyer = await Lawyer.findOne({ userId: user._id })
  if (!lawyer) {
    console.log('❌ Lawyer profile not found for azam')
    process.exit(1)
  }
  console.log('Lawyer ID:', lawyer._id)
  console.log('Verification:', lawyer.verificationStatus)

  const cases = await Case.find({ lawyerId: lawyer._id })
  console.log('\nCases assigned to azam:', cases.length)
  cases.forEach(c => {
    console.log(`- ${c.title} (${c.caseNumber}) — status: ${c.status}`)
  })

  process.exit(0)
}

check()