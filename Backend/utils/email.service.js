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

// 📰 News Briefing Data (Reuse from research)
const getNewsBriefing = (category) => {
  const newsData = [
    {
      category: 'criminal',
      title: 'Supreme Court: Rape conviction can be based on sole testimony',
      content: 'The Supreme Court held that conviction in rape cases can be based on the sole testimony of the victim if it inspires confidence.',
      source: 'Supreme Court Judgment 2024',
      date: '2024-03-15'
    },
    {
      category: 'criminal',
      title: 'Amendment in IPC Section 375 (Rape)',
      content: 'New amendment expands definition of rape to include non-penetrative sexual assault. Punishment enhanced to 10 years minimum.',
      source: 'Criminal Law Amendment Act 2024',
      date: '2024-02-20'
    },
    {
      category: 'civil',
      title: 'Supreme Court: Landmark judgment on property disputes',
      content: 'Supreme Court ruled that adverse possession claims must be backed by clear evidence of continuous possession for 12 years.',
      source: 'Supreme Court Judgment 2024',
      date: '2024-03-05'
    },
    {
      category: 'family',
      title: 'Family Court: New guidelines for child custody',
      content: 'Family courts to prioritize child\'s welfare over parental rights in custody disputes. New guidelines issued by the Supreme Court.',
      source: 'Supreme Court Guidelines',
      date: '2024-02-28'
    },
    {
      category: 'corporate',
      title: 'New Companies Act amendments',
      content: 'Government introduces new amendments to Companies Act to ease compliance burden for startups and small businesses.',
      source: 'Ministry of Corporate Affairs',
      date: '2024-03-01'
    }
  ];

  // Filter by category
  const filtered = newsData.filter(item => 
    item.category.toLowerCase() === category?.toLowerCase()
  );

  // Return top 3 from category, or general if none found
  if (filtered.length > 0) {
    return filtered.slice(0, 3);
  }
  return newsData.slice(0, 3); // Default: general news
};

// 📧 Case Accepted Email with News Briefing
const sendCaseAcceptedEmail = async (caseData, lawyer, client) => {
  try {
    const newsBriefing = getNewsBriefing(caseData.category);

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #2c3e50; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .header h2 { margin: 0; }
          .content { padding: 20px; background: #f8f9fa; border-radius: 0 0 8px 8px; }
          .section { background: white; padding: 15px; border-radius: 8px; margin: 15px 0; }
          .section h3 { margin-top: 0; color: #2c3e50; }
          .highlight { background: #e8f4fd; padding: 15px; border-left: 4px solid #3498db; }
          .footer { text-align: center; padding: 20px; color: #7f8c8d; font-size: 12px; }
          .btn { background: #3498db; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; }
          .news-item { background: #f1f2f6; padding: 10px; margin: 8px 0; border-radius: 4px; }
          .news-item small { color: #7f8c8d; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2>⚖️ Nyaya Sahayak</h2>
            <p style="margin: 0; opacity: 0.8;">Case Update Notification</p>
          </div>
          
          <div class="content">
            <h3>✅ Case Accepted by Lawyer</h3>
            <p>Dear <strong>${client.name || 'Client'}</strong>,</p>
            <p>Your case has been accepted by <strong>${lawyer.name}</strong>.</p>
            
            <div class="section">
              <h3>📋 Case Details</h3>
              <p><strong>Case ID:</strong> #${caseData._id.toString().slice(-6)}</p>
              <p><strong>Category:</strong> ${caseData.category || 'General'}</p>
              <p><strong>Status:</strong> ${caseData.status}</p>
              <p><strong>Lawyer:</strong> ${lawyer.name}</p>
              <p><strong>Specialization:</strong> ${lawyer.specializations?.join(', ') || 'General'}</p>
            </div>
            
            <div class="highlight">
              <h4 style="margin-top: 0;">📌 Next Steps</h4>
              <ul>
                <li>Lawyer will review your case details</li>
                <li>You will receive further updates via email</li>
                <li>You can message your lawyer directly from the platform</li>
              </ul>
            </div>

            ${newsBriefing.length > 0 ? `
              <div class="section">
                <h3>📰 Weekly Legal Briefing</h3>
                <p>Latest updates relevant to your case category:</p>
                ${newsBriefing.map(item => `
                  <div class="news-item">
                    <strong>${item.title}</strong><br>
                    ${item.content.substring(0, 120)}...<br>
                    <small>Source: ${item.source} | ${item.date}</small>
                  </div>
                `).join('')}
              </div>
            ` : ''}
            
            <div style="text-align: center; margin: 20px 0;">
              <a href="${process.env.CLIENT_URL || 'http://localhost:3000'}/cases/${caseData._id}" class="btn">View Case</a>
            </div>
          </div>
          
          <div class="footer">
            <p>© 2024 Nyaya Sahayak - Legal Tech Platform</p>
            <p>This is an automated notification. Please do not reply to this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;

    await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: client.email,
      subject: `✅ Case #${caseData._id.toString().slice(-6)} - Accepted by ${lawyer.name}`,
      html
    });

    console.log(`📧 Case accepted email sent to ${client.email}`);
    return true;

  } catch (error) {
    console.error('❌ Email error:', error.message);
    return false;
  }
};

module.exports = { 
  sendEmail, 
  sendCaseUpdateDigest, 
  sendCaseAcceptedEmail,
  getNewsBriefing 
};