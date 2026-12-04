const express = require('express');
const User = require('../models/User');
const Role = require('../models/Role');
const Deal = require('../models/Deal');
const Customer = require('../models/Customer');
const Task = require('../models/Task');
const Product = require('../models/Product');
const { protect, superAdminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

// --- 1. TEAM ROSTER & ROLE MANAGEMENT ---
router.get('/users', protect, async (req, res) => {
  try {
    const users = await User.find({ deleted_at: null }).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/users/:id/role', protect, async (req, res) => {
  try {
    const { role } = req.body;
    if (role === 'super_admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({ message: 'Only Super Admin can assign Super Admin role.' });
    }
    const updated = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/users/:id', protect, async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.id);
    if (!targetUser) return res.status(404).json({ message: 'User not found' });

    if (targetUser.role === 'super_admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({ message: 'Cannot remove Super Admin.' });
    }
    await User.findByIdAndUpdate(req.params.id, { deleted_at: new Date() });
    res.json({ message: 'User access removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- 2. SYSTEM ROLES (Super Admin Priority) ---
router.get('/roles', protect, async (req, res) => {
  try {
    const roles = await Role.find().sort({ power: -1 });
    res.json(roles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/roles', protect, superAdminOnly, async (req, res) => {
  try {
    const role = await Role.create(req.body);
    res.status(201).json(role);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/roles/:id', protect, superAdminOnly, async (req, res) => {
  try {
    const role = await Role.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(role);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/roles/:id', protect, superAdminOnly, async (req, res) => {
  try {
    const role = await Role.findById(req.params.id);
    if (role && role.power >= 100) {
      return res.status(403).json({ message: 'Super Admin role cannot be deleted!' });
    }
    await Role.findByIdAndDelete(req.params.id);
    res.json({ message: 'Role deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- 3. ARCHIVE & RESTORE (Customers, Deals, Products & Tasks) ---
router.get('/archived-items', protect, async (req, res) => {
  try {
    const [customers, deals, products, tasks] = await Promise.all([
      Customer.find({ deleted_at: { $ne: null } }).sort({ deleted_at: -1 }),
      Deal.find({ deleted_at: { $ne: null } })
        .populate('customer_id', 'company first_name last_name')
        .sort({ deleted_at: -1 }),
      Product.find({ deleted_at: { $ne: null } }).sort({ deleted_at: -1 }),
      Task.find({ deleted_at: { $ne: null } })
        .populate('assigned_to', 'full_name')
        .sort({ deleted_at: -1 }),
    ]);
    res.json({ customers, deals, products, tasks });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put('/restore/:type/:id', protect, async (req, res) => {
  try {
    const { type, id } = req.params;
    if (type === 'customers') await Customer.findByIdAndUpdate(id, { deleted_at: null });
    if (type === 'deals') await Deal.findByIdAndUpdate(id, { deleted_at: null });
    if (type === 'products') await Product.findByIdAndUpdate(id, { deleted_at: null });
    if (type === 'tasks') await Task.findByIdAndUpdate(id, { deleted_at: null });
    res.json({ message: 'Restored successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// --- 4. GLOBAL SEARCH ---
router.get('/search', protect, async (req, res) => {
  try {
    const q = req.query.q || '';
    const regex = new RegExp(q, 'i');

    const [customers, deals, tasks, products] = await Promise.all([
      Customer.find({
        deleted_at: null,
        $or: [{ first_name: regex }, { last_name: regex }, { company: regex }, { email: regex }],
      }).limit(10),
      Deal.find({ deleted_at: null, title: regex }).limit(10),
      Task.find({ deleted_at: null, title: regex }).limit(10),
      Product.find({ deleted_at: null, name: regex }).limit(10),
    ]);

    res.json({ customers, deals, tasks, products });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;