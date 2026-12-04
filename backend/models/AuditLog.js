const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  entity_type: { type: String, enum: ['Deal', 'Customer', 'Task'], required: true },
  entity_id: { type: mongoose.Schema.Types.ObjectId, refPath: 'entity_type', required: true },
  field_name: { type: String, required: true },
  old_value: { type: String, default: null },
  new_value: { type: String, default: null }
}, { timestamps: { createdAt: 'created_at', updatedAt: false } });

module.exports = mongoose.model('AuditLog', auditLogSchema);