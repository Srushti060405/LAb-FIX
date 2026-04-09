
const mongoose = require('mongoose');

const pcSchema = new mongoose.Schema({
  pcId: { type: String, required: true },
  lab: { type: String, required: true },
  specs: { type: String, required: true },
  status: { type: String, enum: ['working', 'faulty'], default: 'working' }
});

module.exports = mongoose.model('PC', pcSchema);
