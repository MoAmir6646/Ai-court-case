// require('dotenv').config();
// const nodemailer = require('nodemailer');

// console.log('🔍 Checking credentials:');
// console.log('EMAIL_USER:', process.env.EMAIL_USER);
// console.log('EMAIL_PASSWORD:', process.env.EMAIL_PASSWORD ? '✅ Set' : '❌ Missing');
// console.log('EMAIL_FROM:', process.env.EMAIL_FROM);

// const transporter = nodemailer.createTransporter({
//   service: 'gmail',
//   auth: {
//     user: process.env.EMAIL_USER,
//     pass: process.env.EMAIL_PASSWORD
//   }
// });

// async function testDirectEmail() {
//   try {
//     console.log('\n📧 Sending direct test email...');
    
//     const info = await transporter.sendMail({
//       from: process.env.EMAIL_USER,
//       to: 'mo.amir6646@gmail.com',
//       subject: 'Direct Test Email',
//       html: '<h2>Test</h2><p>This is a direct test.</p>'
//     });
    
//     console.log('✅ Email sent:', info.messageId);
//   } catch (error) {
//     console.error('❌ Error:', error.message);
//     console.error('Full error:', error);
//   }
// }

// testDirectEmail();


require('dotenv').config();
const nodemailer = require('nodemailer');

console.log('🔍 Checking credentials:');
console.log('EMAIL_USER:', process.env.EMAIL_USER);
console.log('EMAIL_PASSWORD:', process.env.EMAIL_PASSWORD ? '✅ Set' : '❌ Missing');
console.log('EMAIL_FROM:', process.env.EMAIL_FROM);

// 🔥 Sahi method: createTransport
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

async function testDirectEmail() {
  try {
    console.log('\n📧 Sending direct test email...');
    
    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: 'mo.amir6646@gmail.com',
      subject: 'Direct Test Email',
      html: '<h2>✅ Test</h2><p>Your email service is working!</p>'
    });
    
    console.log('✅ Email sent:', info.messageId);
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testDirectEmail();