
const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  pcId: { type: String }, 
  pcLocation: { type: String, required: true },
  issueType: { type: String, required: true },
  description: { type: String, required: true },
  reporter: { type: String, required: true },
  contact: { type: String, required: true },
  status: { type: String, enum: ['pending','in-progress','resolved'], default: 'pending' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Report', reportSchema);
