const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  full_name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'sales_rep' },
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  reset_token_hash: { type: String, default: null },
  reset_token_expires_at: { type: Date, default: null },
  deleted_at: { type: Date, default: null },
  avatar: { type: String, default: null }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('User', userSchema);