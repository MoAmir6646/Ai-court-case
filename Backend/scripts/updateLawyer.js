// require('dotenv').config()
// const mongoose = require('mongoose')
// const { Lawyer } = require('../models')

// const updateLawyerProfile = async () => {
//   await mongoose.connect(process.env.MONGODB_URI)

//   const result = await Lawyer.updateMany(
//     {},
//     {
//       specializations: ['criminal', 'civil', 'family', 'corporate'],
//       practiceCities: ['Lucknow', 'Uttar Pradesh', 'Delhi', 'Mumbai'],
//       verificationStatus: 'verified',
//       isAvailable: true
//     }
//   )

//   console.log(`✅ Updated ${result.modifiedCount} lawyer(s)`)

//   const lawyers = await Lawyer.find().populate('userId', 'name')
//   lawyers.forEach(l => {
//     console.log(`- ${l.userId?.name}: ${l.specializations.join(', ')} | ${l.practiceCities.join(', ')} | ${l.verificationStatus}`)
//   })

//   process.exit(0)
// }

// updateLawyerProfile()


require('dotenv').config()
const mongoose = require('mongoose')
const { Lawyer } = require('../models')

const updateLawyerProfile = async () => {
  await mongoose.connect(process.env.MONGODB_URI)

  const result = await Lawyer.updateMany(
    {},
    {
      specializations: ['criminal', 'civil', 'family', 'corporate', 'property', 'tax', 'labor', 'cyber', 'other'],
      practiceCities: ['Lucknow', 'Uttar Pradesh', 'Delhi', 'Mumbai', 'Maharashtra', 'Kanpur', 'Jaunpur', 'Bangalore', 'Karnataka'],
      verificationStatus: 'verified',
      isAvailable: true
    }
  )

  console.log(`✅ Updated ${result.modifiedCount} lawyer(s)`)

  const lawyers = await Lawyer.find().populate('userId', 'name')
  lawyers.forEach(l => {
    console.log(`- ${l.userId?.name}: ${l.specializations.join(', ')} | ${l.practiceCities.join(', ')} | ${l.verificationStatus}`)
  })

  process.exit(0)
}

updateLawyerProfile()