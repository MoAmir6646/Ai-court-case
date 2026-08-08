const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendEmail = async (to, subject, html) => {
  try {
    await transporter.sendMail({
      from: `"Nyaya Sahayak" <${process.env.EMAIL_USER}>`,  // hamesha authenticated Gmail se bhejo
      to,
      subject,
      html
    });
    console.log(`✅ Email sent to ${to}`);
    return true;
  } catch (error) {
    console.error('❌ Email sending failed:', error.message);
    return false;
  }
};
const { caseAcceptedTemplate, dailyDigestTemplate, pendingReminderTemplate } = require('./emailTemplates');

const sendCaseAcceptedEmail = async (caseData, client, lawyerName) => {
  return sendEmail(
    client.email,
    `Aapka case accept ho gaya — ${caseData.caseNumber}`,
    caseAcceptedTemplate(client.name, caseData.title, caseData.caseNumber, lawyerName)
  );
};

const sendDailyDigest = async (caseData, client) => {
  return sendEmail(
    client.email,
    `📋 Case update — ${caseData.caseNumber}`,
    dailyDigestTemplate(client.name, caseData.title, caseData.caseNumber, caseData.status)
  );
};

const sendPendingReminder = async (caseData, client) => {
  return sendEmail(
    client.email,
    `⏰ Reminder: Lawyer select karein — ${caseData.caseNumber}`,
    pendingReminderTemplate(client.name, caseData.title, caseData.caseNumber)
  );
};

module.exports = { sendEmail, sendCaseAcceptedEmail, sendDailyDigest, sendPendingReminder };