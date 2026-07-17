const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const { User, Lawyer } = require('../models');

async function seedLawyers() {
  try {
    console.log('🌱 Connecting to MongoDB Atlas...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected successfully!\n');
    
    let users = await User.find({ role: 'user' });
    
    if (users.length === 0) {
      console.log('📝 Creating test users...');
      
      const userData = [
        { name: 'Rahul Sharma', email: 'rahul@test.com', phone: '9000000001', password: await bcrypt.hash('password123', 10), role: 'user' },
        { name: 'Priya Patel', email: 'priya@test.com', phone: '9000000002', password: await bcrypt.hash('password123', 10), role: 'user' },
        { name: 'Amit Kumar', email: 'amit@test.com', phone: '9000000003', password: await bcrypt.hash('password123', 10), role: 'user' }
      ];
      
      users = await User.insertMany(userData);
      console.log(`✅ Created ${users.length} users\n`);
    }
    
    const existingLawyers = await Lawyer.countDocuments();
    if (existingLawyers > 0) {
      console.log(`⚠️ ${existingLawyers} lawyers already exist. Skipping seed.\n`);
      
      const lawyers = await Lawyer.find().populate('userId', 'name');
      console.log('📋 Existing lawyers:');
      lawyers.forEach((l, i) => {
        console.log(`${i + 1}. ${l.userId?.name} - ${l.specializations?.join(', ')}`);
      });
      
      process.exit(0);
    }
    
    const lawyerData = [
      {
        userId: users[0]._id,
        barCouncilId: 'DLC/1234/2020',
        barCouncilState: 'Delhi',
        enrollmentYear: 2020,
        specializations: ['criminal', 'cyber'],
        experienceYears: 8,
        practiceCities: ['Delhi', 'Noida'],
        consultationFee: 5000,
        isAvailable: true,
        verificationStatus: 'verified',
        stats: { rating: 4.8, totalCases: 45, completedCases: 38, activeCases: 7, totalEarnings: 0, totalReviews: 12 },
        bio: 'Experienced criminal lawyer with 8+ years of practice in Delhi courts.',
        languages: ['Hindi', 'English']
      },
      {
        userId: users[1]._id,
        barCouncilId: 'MHC/5678/2021',
        barCouncilState: 'Maharashtra',
        enrollmentYear: 2021,
        specializations: ['family', 'civil'],
        experienceYears: 5,
        practiceCities: ['Mumbai', 'Pune'],
        consultationFee: 3000,
        isAvailable: true,
        verificationStatus: 'verified',
        stats: { rating: 4.5, totalCases: 30, completedCases: 25, activeCases: 5, totalEarnings: 0, totalReviews: 9 },
        bio: 'Family and civil law expert with focus on divorce and property disputes.',
        languages: ['Hindi', 'English', 'Marathi']
      },
      {
        userId: users[2]._id,
        barCouncilId: 'KHC/9012/2022',
        barCouncilState: 'Karnataka',
        enrollmentYear: 2022,
        specializations: ['corporate', 'tax'],
        experienceYears: 3,
        practiceCities: ['Bangalore', 'Hyderabad'],
        consultationFee: 4000,
        isAvailable: true,
        verificationStatus: 'verified',
        stats: { rating: 4.2, totalCases: 18, completedCases: 12, activeCases: 6, totalEarnings: 0, totalReviews: 5 },
        bio: 'Corporate lawyer specializing in tax law and business disputes.',
        languages: ['English', 'Kannada', 'Hindi']
      }
    ];
    
    await Lawyer.insertMany(lawyerData);
    console.log(`✅ Created ${lawyerData.length} lawyers successfully!\n`);
    
    const lawyers = await Lawyer.find().populate('userId', 'name');
    console.log('📋 Lawyers created:');
    lawyers.forEach((l, i) => {
      console.log(`${i + 1}. ${l.userId?.name} - ${l.specializations?.join(', ')}`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

seedLawyers();