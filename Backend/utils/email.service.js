const nodemailer = require('nodemailer');

// Email transporter
const transporter = nodemailer.createTransport({
  service: 'gmail', // or use SendGrid, AWS SES
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// Send email
const sendEmail = async (to, subject, html) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to,
      subject,
      html
    };
    
    await transporter.sendMail(mailOptions);
    console.log(`📧 Email sent to ${to}`);
    return true;
  } catch (error) {
    console.error('Email error:', error);
    return false;
  }
};

// Case update digest email
const sendCaseUpdateDigest = async (userEmail, userName, caseData, newsBriefing) => {
  const subject = `🔔 Case Update: ${caseData.title || caseData._id}`;
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2c3e50;">⚖️ Case Update Digest</h2>
      
      <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <h3>📋 Case Details</h3>
        <p><strong>Case ID:</strong> ${caseData._id}</p>
        <p><strong>Title:</strong> ${caseData.title || 'N/A'}</p>
        <p><strong>Status:</strong> ${caseData.status}</p>
        <p><strong>Category:</strong> ${caseData.category || 'General'}</p>
        <p><strong>Updated:</strong> ${new Date().toLocaleDateString()}</p>
      </div>
      
      <div style="background: #e8f4fd; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <h3>📰 Weekly Legal Briefing</h3>
        <p>Here are the latest updates from the legal world relevant to your case:</p>
        <ul>
          ${newsBriefing.map(item => `
            <li style="margin-bottom: 10px;">
              <strong>${item.title}</strong><br>
              ${item.content.substring(0, 150)}...
              <br>
              <small style="color: #7f8c8d;">Source: ${item.source} | ${item.date}</small>
            </li>
          `).join('')}
        </ul>
      </div>
      
      <div style="background: #f1f2f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
        <p style="margin: 0; font-size: 14px; color: #7f8c8d;">
          ⚠️ This is an automated notification. Please verify all information with official sources.
        </p>
      </div>
      
      <p style="color: #7f8c8d; font-size: 12px; text-align: center;">
        Nyaya Sahayak - Legal Tech Platform
      </p>
    </div>
  `;
  
  return await sendEmail(userEmail, subject, html);
};

module.exports = { sendEmail, sendCaseUpdateDigest };