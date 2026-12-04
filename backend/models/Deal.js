const mongoose = require('mongoose');

const dealSchema = new mongoose.Schema({
  customer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', default: null },
  title: { type: String, default: null },
  value: { type: Number, default: 0.00 },
  cost: { type: Number, required: true, default: 0.00 },
  profit: { type: Number, default: 0.00 },
  stage: { 
    type: String, 
    enum: ['Lead', 'Qualification', 'Proposal', 'Negotiation', 'Closed'], 
    default: 'Lead' 
  },
  due_date: { type: Date, default: null },
  created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assigned_to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  deleted_at: { type: Date, default: null }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('Deal', dealSchema);