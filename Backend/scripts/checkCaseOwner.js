require('dotenv').config()
const mongoose = require('mongoose')
const { Case } = require('../models')

const check = async () => {
  await mongoose.connect(process.env.MONGODB_URI)
  const c = await Case.findById('6a5b6294b24b65625bcbfdb1').populate('userId', 'name email')
  console.log('Case title:', c.title)
  console.log('Case owner:', c.userId?.name, '|', c.userId?.email)
  process.exit(0)
}
check()