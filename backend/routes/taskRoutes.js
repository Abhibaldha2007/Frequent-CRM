const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const { protect } = require('../middleware/authMiddleware');

// 1. GET ALL TASKS
router.get('/', protect, async (req, res) => {
  const query = { deleted_at: null };
  if (req.user.role === 'sales_rep') query.assigned_to = req.user.id;
  const tasks = await Task.find(query).populate('assigned_to', 'full_name').sort({ due_date: 1 });
  res.json(tasks);
});

// 2. CREATE NEW TASK
router.post('/', protect, async (req, res) => {
  try {
    const newTask = await Task.create({
      ...req.body,
      assigned_to: req.body.assigned_to || req.user.id
    });
    res.status(201).json(newTask);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 3. UPDATE TASK (Status: Pending -> Completed change karva)
router.put('/:id', protect, async (req, res) => {
  try {
    const updatedTask = await Task.findOneAndUpdate(
      { _id: req.params.id, deleted_at: null },
      req.body,
      { new: true }
    );
    if (!updatedTask) return res.status(404).json({ message: 'Task not found' });
    res.status(200).json(updatedTask);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 4. SOFT DELETE TASK
router.delete('/:id', protect, async (req, res) => {
  await Task.findByIdAndUpdate(req.params.id, { deleted_at: new Date() });
  res.json({ message: 'Task moved to Archive' });
});

module.exports = router;