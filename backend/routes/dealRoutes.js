const express = require('express');
const router = express.Router();
const Deal = require('../models/Deal');
const AuditLog = require('../models/AuditLog');
const { protect } = require('../middleware/authMiddleware');

// 1. GET ALL ACTIVE DEALS (created_by user na naam sathe)
router.get('/', protect, async (req, res) => {
  try {
    const query = { deleted_at: null };
    if (req.user.role === 'sales_rep') {
      query.assigned_to = req.user.id;
    }
    const deals = await Deal.find(query)
      .populate('customer_id', 'first_name last_name company')
      .populate('assigned_to', 'full_name')
      .populate('created_by', 'full_name')
      .sort({ createdAt: -1 });
    res.json(deals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 2. CREATE NEW DEAL (Kone add kari te req.user.id thi save thase)
router.post('/', protect, async (req, res) => {
  try {
    const newDeal = await Deal.create({
      ...req.body,
      assigned_to: req.body.assigned_to || req.user.id,
      created_by: req.user.id
    });
    res.status(201).json(newDeal);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 3. UPDATE DEAL + AUDIT LOGS RECORDING
router.put('/:id', protect, async (req, res) => {
  try {
    // Pehle juno deal data lavo (compare karva mate)
    const oldDeal = await Deal.findOne({ _id: req.params.id, deleted_at: null });
    if (!oldDeal) return res.status(404).json({ message: 'Deal not found' });

    // Jo value ke cost change thay to profit fari calculate karo
    const newValue = req.body.value !== undefined ? Number(req.body.value) : oldDeal.value;
    const newCost = req.body.cost !== undefined ? Number(req.body.cost) : oldDeal.cost;
    req.body.profit = newValue - newCost;

    // Deal update karo
    const updatedDeal = await Deal.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    // AUDIT LOGS CHECK: Stage badlayo che?
    if (req.body.stage && req.body.stage !== oldDeal.stage) {
      await AuditLog.create({
        user_id: req.user.id,
        entity_type: 'Deal',
        entity_id: oldDeal._id,
        field_name: 'Stage',
        old_value: oldDeal.stage,
        new_value: req.body.stage
      });
    }

    // AUDIT LOGS CHECK: Value badlayi che?
    if (req.body.value !== undefined && Number(req.body.value) !== oldDeal.value) {
      await AuditLog.create({
        user_id: req.user.id,
        entity_type: 'Deal',
        entity_id: oldDeal._id,
        field_name: 'Value',
        old_value: String(oldDeal.value),
        new_value: String(req.body.value)
      });
    }

    res.status(200).json(updatedDeal);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 4. SOFT DELETE DEAL
router.delete('/:id', protect, async (req, res) => {
  try {
    const deal = await Deal.findByIdAndUpdate(
      req.params.id,
      { deleted_at: new Date() },
      { new: true }
    );
    if (!deal) return res.status(404).json({ message: 'Deal not found' });
    res.json({ message: 'Deal moved to Archive', deal });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;