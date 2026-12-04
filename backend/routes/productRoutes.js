const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { protect } = require('../middleware/authMiddleware');

// 1. GET ALL PRODUCTS
router.get('/', protect, async (req, res) => {
  const products = await Product.find({ deleted_at: null }).sort({ createdAt: -1 });
  res.json(products);
});

// 2. CREATE PRODUCT
router.post('/', protect, async (req, res) => {
  try {
    const newProduct = await Product.create(req.body);
    res.status(201).json(newProduct);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 3. UPDATE PRODUCT
router.put('/:id', protect, async (req, res) => {
  try {
    const updated = await Product.findOneAndUpdate(
      { _id: req.params.id, deleted_at: null },
      req.body,
      { new: true }
    );
    res.status(200).json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// 4. SOFT DELETE PRODUCT
router.delete('/:id', protect, async (req, res) => {
  await Product.findByIdAndUpdate(req.params.id, { deleted_at: new Date() });
  res.json({ message: 'Product moved to Archive' });
});

module.exports = router;