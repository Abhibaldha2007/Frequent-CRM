const express = require('express');
const router = express.Router();
const Customer = require('../models/Customer');
const { protect } = require('../middleware/authMiddleware');
const { getAssignedUser } = require('../utils/assignmentEngine');

// 1. GET ALL CUSTOMERS (Fakt active/non-deleted customers + Assigned User nu naam)
router.get('/', protect, async (req, res) => {
  try {
    const query = { deleted_at: null };
    if (req.user.role === 'sales_rep') query.assigned_to = req.user.id;
    const customers = await Customer.find(query)
      .populate('assigned_to', 'full_name')
      .sort({ createdAt: -1 });
    res.json(customers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 2. GET SINGLE CUSTOMER BY ID
router.get('/:id', protect, async (req, res) => {
  try {
    const customer = await Customer.findOne({ _id: req.params.id, deleted_at: null })
      .populate('assigned_to', 'full_name email');
    if (!customer) return res.status(404).json({ message: 'Customer not found' });
    res.status(200).json(customer);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 3. CREATE NEW CUSTOMER (Assignment Engine sathe)
router.post('/', protect, async (req, res) => {
  try {
    // Jo frontend thi manually 'assigned_to' select na karyo hoy, to Assignment Engine chalavo
    const assignedUserId = req.body.assigned_to || (await getAssignedUser(req.body));

    const newCustomer = await Customer.create({
      ...req.body,
      assigned_to: assignedUserId
    });
    res.status(201).json(newCustomer);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 4. UPDATE CUSTOMER
router.put('/:id', protect, async (req, res) => {
  try {
    const updatedCustomer = await Customer.findOneAndUpdate(
      { _id: req.params.id, deleted_at: null },
      req.body,
      { new: true }
    );
    if (!updatedCustomer) return res.status(404).json({ message: 'Customer not found' });
    res.status(200).json(updatedCustomer);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 5. SOFT DELETE CUSTOMER (deleted_at ma current date mukse)
router.delete('/:id', protect, async (req, res) => {
  try {
    await Customer.findByIdAndUpdate(req.params.id, { deleted_at: new Date() });
    res.json({ message: 'Customer moved to Archive' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;