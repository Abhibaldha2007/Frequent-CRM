const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: { type: String, default: null },
  description: { type: String, default: null },
  assigned_to: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  status: { type: String, enum: ['Pending', 'In Progress', 'Completed'], default: 'Pending' },
  due_date: { type: Date, default: null },
  deleted_at: { type: Date, default: null },
  related_to: { type: String, enum: ['Customer', 'Deal', null], default: null },
  related_id: { type: mongoose.Schema.Types.ObjectId, refPath: 'related_to', default: null }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('Task', taskSchema);