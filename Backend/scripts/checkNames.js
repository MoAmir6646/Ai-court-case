require('dotenv').config()
const mongoose = require('mongoose')
const { Lawyer } = require('../models')

const check = async () => {
  await mongoose.connect(process.env.MONGODB_URI)

  const lawyers = await Lawyer.find({ verificationStatus: 'verified' }).populate('userId', 'name email')

  lawyers.forEach(l => {
    console.log(`Lawyer ID: ${l._id}`)
    console.log(`  userId populated:`, l.userId)
    console.log(`  Name:`, l.userId?.name || 'MISSING')
    console.log('---')
  })

  process.exit(0)
}

check()