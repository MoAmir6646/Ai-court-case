// require('dotenv').config()
// const mongoose = require('mongoose')
// const { Case, Lawyer } = require('../models')

// const run = async () => {
//   await mongoose.connect(process.env.MONGODB_URI)

//   // Step 1: Saare verified lawyers ko Jaunpur/UP dedo
//   const updateResult = await Lawyer.updateMany(
//     { verificationStatus: 'verified' },
//     {
//       specializations: ['criminal', 'civil', 'family', 'corporate', 'property', 'tax', 'labor', 'cyber', 'other'],
//       practiceCities: ['Jaunpur', 'Uttar Pradesh', 'Lucknow', 'Delhi', 'Mumbai'],
//       isAvailable: true
//     }
//   )
//   console.log('✅ Updated lawyers:', updateResult.modifiedCount)

//   // Step 2: Latest case dekho
//   const latestCase = await Case.findOne().sort({ createdAt: -1 })
//   console.log('\nCase category:', latestCase.category)
//   console.log('Case city:', latestCase.city)
//   console.log('Case state:', latestCase.state)

//   // Step 3: Naya regex-based query test karo
//   const cityRegex = latestCase.city ? new RegExp(latestCase.city, 'i') : null
//   const stateRegex = latestCase.state ? new RegExp(latestCase.state, 'i') : null

//   const orConditions = []
//   if (cityRegex) orConditions.push({ practiceCities: { $elemMatch: { $regex: cityRegex } } })
//   if (stateRegex) orConditions.push({ practiceCities: { $elemMatch: { $regex: stateRegex } } })

//   const query = {
//     verificationStatus: 'verified',
//     isAvailable: true,
//     specializations: { $in: [latestCase.category] },
//   }
//   if (orConditions.length > 0) query.$or = orConditions

//   console.log('\nQuery used:', JSON.stringify(query, null, 2))

//   const matches = await Lawyer.find(query)
//   console.log('\n✅ MATCHES FOUND:', matches.length)
//   matches.forEach(m => console.log('-', m._id, m.practiceCities))

//   process.exit(0)
// }

// run()


require('dotenv').config()
const mongoose = require('mongoose')
const { Case, Lawyer, User } = require('../models')

const check = async () => {
  await mongoose.connect(process.env.MONGODB_URI)

  const vijayUser = await User.findOne({ name: 'vijay' })
  if (!vijayUser) {
    console.log('❌ Vijay user not found — checking with different search')
    const allUsers = await User.find({ role: 'user' }).select('name email')
    console.log('All client users:', allUsers.map(u => `${u.name} (${u.email})`))
    process.exit(1)
  }

  const latestCase = await Case.findOne({ userId: vijayUser._id }).sort({ createdAt: -1 })
  if (!latestCase) {
    console.log('❌ No case found for vijay')
    process.exit(1)
  }
  console.log('Case category:', latestCase.category)
  console.log('Case city:', latestCase.city)
  console.log('Case state:', latestCase.state)

  const talhaUser = await User.findOne({ email: 'talha@gmail.com' })
  const talhaLawyer = await Lawyer.findOne({ userId: talhaUser._id })
  console.log('\nTalha specializations:', talhaLawyer.specializations)
  console.log('Talha practiceCities:', talhaLawyer.practiceCities)
  console.log('Talha verificationStatus:', talhaLawyer.verificationStatus)
  console.log('Talha isAvailable:', talhaLawyer.isAvailable)

  process.exit(0)
}

check()