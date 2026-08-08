require('dotenv').config()
const mongoose = require('mongoose')
const { Lawyer } = require('../models')

const updateAll = async () => {
  await mongoose.connect(process.env.MONGODB_URI)

  const result = await Lawyer.updateMany(
    {},
    {
      specializations: ['criminal', 'civil', 'family', 'corporate', 'property', 'tax', 'labor', 'cyber', 'other'],
      practiceCities: ['Jaunpur', 'Uttar Pradesh', 'Lucknow', 'Delhi', 'Mumbai'],
      verificationStatus: 'verified',
      isAvailable: true
    }
  )

  console.log(`✅ Updated ${result.modifiedCount} lawyers total`)

  const lawyers = await Lawyer.find().populate('userId', 'name email')
  lawyers.forEach(l => {
    console.log(`- ${l.userId?.name} (${l.userId?.email}): status=${l.verificationStatus}`)
  })

  process.exit(0)
}

updateAll()