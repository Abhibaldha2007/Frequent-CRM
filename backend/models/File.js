const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
  related_to: { type: String, enum: ['Customer', 'Deal'], required: true },
  related_id: { type: mongoose.Schema.Types.ObjectId, refPath: 'related_to', required: true },
  filename: { type: String, required: true },
  filepath: { type: String, required: true },
  uploaded_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('File', fileSchema);