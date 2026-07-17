const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  level: { type: String, enum: ['super_admin', 'admin', 'moderator'], default: 'admin' },
  permissions: [{
    type: String,
    enum: [
      'manage_users', 'manage_lawyers', 'manage_cases',
      'manage_payments', 'view_analytics', 'manage_content',
      'manage_disputes', 'manage_settings', 'full_access'
    ]
  }],
  lastActive: { type: Date },
  actionsCount: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Admin', adminSchema);
