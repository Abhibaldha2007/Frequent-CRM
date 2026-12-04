const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const File = require('../models/File');
const User = require('../models/User');
const Customer = require('../models/Customer');
const { protect } = require('../middleware/authMiddleware');

// Uploads folder setup
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const cleanName = file.originalname.replace(/[^a-zA-Z0-9.\-_]/g, '');
    cb(null, `${Date.now()}_${cleanName}`);
  }
});

const upload = multer({ storage });

// 1. UPLOAD DOCUMENT (Customer / Deal)
router.post('/file', protect, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const newFile = await File.create({
      related_to: req.body.related_to,
      related_id: req.body.related_id,
      filename: req.file.originalname,
      filepath: `uploads/${req.file.filename}`,
      uploaded_by: req.user.id
    });
    res.status(201).json(newFile);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 2. UPLOAD USER AVATAR
router.post('/user-avatar', protect, upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No image uploaded' });
    const dbPath = `uploads/${req.file.filename}`;
    await User.findByIdAndUpdate(req.user.id, { avatar: dbPath });
    res.json({ status: 'success', path: dbPath });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 3. UPLOAD CUSTOMER AVATAR
router.post('/customer-avatar/:id', protect, upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No image uploaded' });
    const dbPath = `uploads/${req.file.filename}`;
    await Customer.findByIdAndUpdate(req.params.id, { avatar: dbPath });
    res.json({ status: 'success', path: dbPath });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE USER AVATAR
router.delete('/user-avatar', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (user?.avatar) {
      const fullPath = path.join(__dirname, '..', user.avatar);
      if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
      user.avatar = null;
      await user.save();
    }
    res.json({ status: 'success' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE ATTACHED FILE
router.delete('/file/:id', protect, async (req, res) => {
  try {
    const file = await File.findById(req.params.id);
    if (file) {
      const fullPath = path.join(__dirname, '..', file.filepath);
      if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
      await File.findByIdAndDelete(req.params.id);
    }
    res.json({ status: 'success' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;