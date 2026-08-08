// require('dotenv').config();


// // 🔥 Debug: Check if credentials are loading
// console.log('📧 EMAIL_USER:', process.env.EMAIL_USER);
// console.log('📧 EMAIL_PASSWORD exists:', !!process.env.EMAIL_PASSWORD);
// console.log('📧 EMAIL_PASSWORD length:', process.env.EMAIL_PASSWORD?.length || 0);
// const { sendCaseAcceptedEmail } = require('../utils/email.service');

// const testCase = {
//   _id: 'TEST123',
//   title: 'Test Case',
//   category: 'criminal',
//   status: 'lawyer_assigned'
// };

// const testLawyer = {
//   name: 'kesa ',
//   specializations: ['Criminal', 'Cyber']
// };

// const testClient = {
//   name: 'Amir',
//   email: 'mo.amir6646@gmail.com' // 🔥 Apna email daalo
// };

// sendCaseAcceptedEmail(testCase, testLawyer, testClient)
//   .then(() => console.log('✅ Test email sent successfully'))
//   .catch((err) => console.error('❌ Test failed:', err));


require('dotenv').config()
const { sendEmail } = require('../utils/email.util')

const test = async () => {
  console.log('EMAIL_USER:', process.env.EMAIL_USER)
  console.log('EMAIL_PASS exists:', !!process.env.EMAIL_PASS)
  
  const result = await sendEmail(
    'mo.amir6646@gmail.com',
    'Test Email — Nyaya Sahayak',
    '<h2>Ye ek test email hai</h2><p>Agar ye mila, matlab email system kaam kar raha hai.</p>'
  )
  
  console.log('Result:', result)
  process.exit(0)
}

test()