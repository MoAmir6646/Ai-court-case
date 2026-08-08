require('dotenv').config()
const mongoose = require('mongoose')
const { Lawyer } = require('../models')

const listAll = async () => {
  await mongoose.connect(process.env.MONGODB_URI)

  const lawyers = await Lawyer.find().populate('userId', 'name email')

  lawyers.forEach((l) => {
    console.log(`Name: ${l.userId?.name} | Email: ${l.userId?.email}`)
  })

  process.exit(0)
}

listAll()