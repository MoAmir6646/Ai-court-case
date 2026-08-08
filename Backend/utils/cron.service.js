const cron = require('node-cron');
const { sendDailyDigest, sendPendingReminder } = require('./email.util');
const { Case } = require('../models');

// 1. Daily Digest Job — Har din 9 AM pe
const startDailyDigestJob = () => {
  cron.schedule('*/2 * * * *', async () => {
    console.log('📧 Running daily digest job...');

    try {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      const cases = await Case.find({
        updatedAt: { $gte: yesterday },
        status: { $in: ['lawyer_assigned', 'hearing_scheduled', 'in_progress'] }
      }).populate('userId', 'name email');

      console.log(`📊 Found ${cases.length} cases updated in last 24 hours`);

      for (const caseData of cases) {
        if (caseData.userId?.email) {
          await sendDailyDigest(caseData, caseData.userId);
        }
      }

      console.log('✅ Daily digest job completed');
    } catch (error) {
      console.error('❌ Daily digest job error:', error.message);
    }
  });

  console.log('🕐 Daily digest job scheduled for 9:00 AM');
};

// 2. Pending Case Reminder — Har 6 hours mein
const startPendingReminderJob = () => {
  cron.schedule('0 */6 * * *', async () => {
    console.log('⏰ Running pending case reminder job...');

    try {
      const cases = await Case.find({
        status: 'ai_analyzed',
        createdAt: { $lt: new Date(Date.now() - 24 * 60 * 60 * 1000) }
      }).populate('userId', 'name email');

      console.log(`📊 Found ${cases.length} pending cases needing lawyer selection`);

      for (const caseData of cases) {
        if (caseData.userId?.email) {
          await sendPendingReminder(caseData, caseData.userId);
        }
      }

      console.log('✅ Pending reminder job completed');
    } catch (error) {
      console.error('❌ Pending reminder job error:', error.message);
    }
  });

  console.log('🕐 Pending reminder job scheduled for every 6 hours');
};

// 3. Weekly Summary — Har Sunday 10 AM
const startWeeklySummaryJob = () => {
  cron.schedule('0 10 * * 0', async () => {
    console.log('📊 Running weekly summary job...');

    try {
      const startOfWeek = new Date();
      startOfWeek.setDate(startOfWeek.getDate() - 7);

      const stats = await Case.aggregate([
        { $match: { createdAt: { $gte: startOfWeek } } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]);

      console.log('📈 Weekly Statistics:', stats);
      console.log('✅ Weekly summary job completed');
    } catch (error) {
      console.error('❌ Weekly summary error:', error.message);
    }
  });

  console.log('🕐 Weekly summary job scheduled for Sunday 10:00 AM');
};

// Start all cron jobs
const startAllCronJobs = () => {
  console.log('🔄 Starting all cron jobs...');
  startDailyDigestJob();
  startPendingReminderJob();
  startWeeklySummaryJob();
  console.log('✅ All cron jobs started');
};

module.exports = { startAllCronJobs };