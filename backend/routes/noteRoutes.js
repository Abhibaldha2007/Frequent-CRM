const express = require('express');
const router = express.Router();
const Note = require('../models/Note');
const { protect } = require('../middleware/authMiddleware');

// 1. GET NOTES BY CUSTOMER OR DEAL ID (e.g., GET /api/notes/Customer/676f...)
router.get('/:related_to/:related_id', protect, async (req, res) => {
  try {
    const { related_to, related_id } = req.params;
    const notes = await Note.find({ related_to, related_id })
      .populate('created_by', 'full_name avatar')
      .sort({ created_at: -1 });
    res.status(200).json(notes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 2. ADD NEW NOTE / CALL LOG / EMAIL LOG
router.post('/', protect, async (req, res) => {
  try {
    const newNote = await Note.create({
      ...req.body,
      created_by: req.user.id
    });
    const populatedNote = await newNote.populate('created_by', 'full_name avatar');
    res.status(201).json(populatedNote);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 3. DELETE NOTE
router.delete('/:id', protect, async (req, res) => {
  try {
    await Note.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Note deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;