require('dotenv').config()
const mongoose = require('mongoose')
const { Lawyer } = require('../models')

const check = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log('✅ Database Connected\n')

    const lawyers = await Lawyer.find({ 
      verificationStatus: 'verified' 
    }).populate('userId', 'name email')

    console.log(`📊 Total Verified Lawyers: ${lawyers.length}\n`)

    if (lawyers.length === 0) {
      console.log('⚠️ Koi verified lawyer nahi hai!')
      console.log('💡 Pehle lawyer profile create karo aur verified karo.')
    } else {
      lawyers.forEach((l, i) => {
        console.log(`${i + 1}. ${l.userId?.name || 'Unknown'}`)
        console.log(`   Specializations: ${l.specializations.join(', ')}`)
        console.log(`   Bar ID: ${l.barCouncilId}`)
        console.log(`   Verified: ${l.verificationStatus}\n`)
      })
    }

    process.exit(0)
  } catch (error) {
    console.error('❌ Error:', error.message)
    process.exit(1)
  }
}

check()