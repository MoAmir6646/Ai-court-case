const caseAcceptedTemplate = (clientName, caseTitle, caseNumber, lawyerName) => `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="background: #16233D; padding: 20px; border-radius: 8px 8px 0 0;">
      <h2 style="color: #C9A66B; margin: 0;">⚖️ Nyaya Sahayak</h2>
    </div>
    <div style="background: #F1F3F6; padding: 24px; border-radius: 0 0 8px 8px;">
      <p>Namaste ${clientName},</p>
      <p>Achhi khabar! <strong>${lawyerName}</strong> ne aapka case accept kar liya hai.</p>
      <div style="background: white; padding: 16px; border-radius: 6px; margin: 16px 0;">
        <p style="margin: 4px 0;"><strong>Case:</strong> ${caseTitle}</p>
        <p style="margin: 4px 0;"><strong>Case Number:</strong> ${caseNumber}</p>
      </div>
      <p style="color: #55617A; font-size: 12px; margin-top: 24px;">
        Ye automated email hai — koi bhi legal decision lene se pehle apne lawyer se confirm karein.
      </p>
    </div>
  </div>
`;

const dailyDigestTemplate = (clientName, caseTitle, caseNumber, status) => `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="background: #16233D; padding: 20px; border-radius: 8px 8px 0 0;">
      <h2 style="color: #C9A66B; margin: 0;">⚖️ Nyaya Sahayak — Daily Update</h2>
    </div>
    <div style="background: #F1F3F6; padding: 24px; border-radius: 0 0 8px 8px;">
      <p>Namaste ${clientName},</p>
      <p>Aapke case mein pichhle 24 ghante mein update hui hai:</p>
      <div style="background: white; padding: 16px; border-radius: 6px; margin: 16px 0;">
        <p style="margin: 4px 0;"><strong>${caseTitle}</strong> (${caseNumber})</p>
        <p style="margin: 4px 0; color: #55617A;">Status: ${status.replace('_', ' ')}</p>
      </div>
      <p style="color: #55617A; font-size: 12px; margin-top: 24px;">Ye automated daily digest hai.</p>
    </div>
  </div>
`;

const pendingReminderTemplate = (clientName, caseTitle, caseNumber) => `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="background: #16233D; padding: 20px; border-radius: 8px 8px 0 0;">
      <h2 style="color: #C9A66B; margin: 0;">⚖️ Nyaya Sahayak — Reminder</h2>
    </div>
    <div style="background: #F1F3F6; padding: 24px; border-radius: 0 0 8px 8px;">
      <p>Namaste ${clientName},</p>
      <p>Aapka case <strong>"${caseTitle}"</strong> (${caseNumber}) abhi bhi lawyer select karne ka wait kar raha hai.</p>
      <p>Apne dashboard pe jaake matched advocates dekhein aur ek chunein.</p>
      <p style="color: #55617A; font-size: 12px; margin-top: 24px;">Ye automated reminder hai.</p>
    </div>
  </div>
`;
const meetingConfirmedTemplate = (recipientName, otherPartyName, caseTitle, scheduledTime, meetingLink) => `
  <!DOCTYPE html>
  <html>
  <head>
    <style>
      body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
      .container { max-width: 600px; margin: 0 auto; padding: 20px; }
      .header { background: #a9762f; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
      .header h2 { margin: 0; }
      .content { padding: 20px; background: #f8f9fa; border-radius: 0 0 8px 8px; }
      .section { background: white; padding: 15px; border-radius: 8px; margin: 15px 0; }
      .btn { display: inline-block; background: #a9762f; color: white; padding: 12px 28px; text-decoration: none; border-radius: 6px; font-weight: 600; }
      .footer { text-align: center; padding: 20px; color: #7f8c8d; font-size: 12px; }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        <h2>⚖️ Nyaya Sahayak</h2>
        <p style="margin: 0; opacity: 0.85;">Consultation Confirmed</p>
      </div>
      <div class="content">
        <p>Dear <strong>${recipientName}</strong>,</p>
        <p>Your consultation with <strong>${otherPartyName}</strong> regarding <strong>${caseTitle}</strong> has been confirmed.</p>

        <div class="section">
          <p><strong>📅 Scheduled Time:</strong> ${scheduledTime}</p>
          <p><strong>📌 Case:</strong> ${caseTitle}</p>
        </div>

        <div style="text-align: center; margin: 24px 0;">
          <a href="${meetingLink}" class="btn">Join Video Call</a>
        </div>

        <p style="font-size: 13px; color: #7f8c8d;">
          Click the button above at the scheduled time to join your video consultation. No account or app download needed — it opens directly in your browser.
        </p>
      </div>
      <div class="footer">
        <p>© 2026 Nyaya Sahayak — Legal Tech Platform</p>
        <p>This is an automated notification. Please do not reply to this email.</p>
      </div>
    </div>
  </body>
  </html>
`;

module.exports = { caseAcceptedTemplate, dailyDigestTemplate, pendingReminderTemplate, meetingConfirmedTemplate };