const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  related_to: { type: String, enum: ['Customer', 'Deal'], required: true },
  related_id: { type: mongoose.Schema.Types.ObjectId, refPath: 'related_to', required: true },
  note: { type: String, required: true },
  created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  type: { type: String, enum: ['Note', 'Email', 'Call', 'Meeting'], default: 'Note' }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

module.exports = mongoose.model('Note', noteSchema);