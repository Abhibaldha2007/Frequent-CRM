const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// 1. REGISTER USER (POST /api/auth/register)
router.post('/register', async (req, res) => {
  try {
    const { full_name, email, password, role, department, region } = req.body;

    // Check if user already exists
    const userExists = await User.findOne({ email, deleted_at: null });
    if (userExists) {
      return res.status(400).json({ message: 'ERROR: EMAIL ALREADY REGISTERED.' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      full_name,
      email,
      password: hashedPassword,
      role: role || 'sales_rep',
      department: department || 'Sales',
      region: region || 'Global'
    });

    res.status(201).json({
      message: 'USER ACCOUNT CREATED SUCCESSFULLY.',
      user: {
        id: newUser._id,
        full_name: newUser.full_name,
        email: newUser.email,
        role: newUser.role,
        avatar: newUser.avatar
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 2. LOGIN USER (POST /api/auth/login)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find active user (not soft-deleted)
    const user = await User.findOne({ email, deleted_at: null });
    if (!user) {
      return res.status(401).json({ message: 'ACCESS DENIED: INVALID CREDENTIALS.' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'ACCESS DENIED: INVALID CREDENTIALS.' });
    }

    // Generate JWT Token
    const token = jwt.sign(
      { id: user._id, role: user.role, name: user.full_name },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        avatar: user.avatar
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'SYSTEM ERROR: DATABASE UNREACHABLE.' });
  }
});

// 3. UPDATE PROFILE INFO (PUT /api/auth/update-profile)
router.put('/update-profile', protect, async (req, res) => {
  try {
    const { full_name, email } = req.body;

    // Check karo ke aa email bija koi active user pase to nathi ne
    const existingUser = await User.findOne({
      email,
      _id: { $ne: req.user.id },
      deleted_at: null
    });

    if (existingUser) {
      return res.status(400).json({ message: 'ERROR: EMAIL ALREADY IN USE BY ANOTHER OPERATOR.' });
    }

const updatedUser = await User.findByIdAndUpdate(
  req.user.id,
  { full_name, email },
  { returnDocument: 'after' }
).select('-password');

    res.json({
      message: 'PROFILE DATA UPDATED SUCCESSFULLY.',
      user: {
        id: updatedUser._id,
        full_name: updatedUser.full_name,
        email: updatedUser.email,
        role: updatedUser.role,
        avatar: updatedUser.avatar
      }
    });
  } catch (error) {
    res.status(400).json({ message: 'ERROR: UNABLE TO UPDATE PROFILE.' });
  }
});

// 4. CHANGE PASSWORD (PUT /api/auth/change-password)
router.put('/change-password', protect, async (req, res) => {
  try {
    const { current_password, new_password } = req.body;

    if (!new_password || new_password.length < 6) {
      return res.status(400).json({ message: 'ERROR: MINIMUM LENGTH 6 CHARS REQUIRED.' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'USER NOT FOUND.' });
    }

    const isMatch = await bcrypt.compare(current_password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'AUTH_FAIL: CURRENT PASSWORD INCORRECT.' });
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(new_password, salt);
    await user.save();

    res.json({ message: 'SECURITY UPDATE: PASSWORD CHANGED.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;