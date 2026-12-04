const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  first_name: { type: String, default: null },
  last_name: { type: String, default: null },
  email: { type: String, default: null },
  state: { type: String, default: null },
  phone: { type: String, default: null },
  company: { type: String, default: null },
  job_title: { type: String, default: null },
  status: { type: String, enum: ['Active', 'Inactive', 'Lead'], default: 'Lead' },
  source: { type: String, default: null },
  assigned_to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  score: { type: Number, default: 0 },
  potential_value: { type: Number, default: 0.00 },
  deleted_at: { type: Date, default: null },
  avatar: { type: String, default: null }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('Customer', customerSchema);