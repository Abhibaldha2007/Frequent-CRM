const express = require('express');
const router = express.Router();
const Customer = require('../models/Customer');
const Task = require('../models/Task');
const { getAssignedUser } = require('../utils/assignmentEngine');

// POST /api/public/lead (Public Landing Page Form mate - No Login Required)
router.post('/lead', async (req, res) => {
  try {
    const validKey = process.env.PUBLIC_API_KEY || 'crm_secret_key_123';
    if (req.body.api_key !== validKey) {
      return res.status(403).json({ status: 'error', message: 'Invalid API Key' });
    }

    const { first_name, last_name, email, state, company, potential_value } = req.body;

    // 1. Assignment Engine thi owner nakki karo
    const assignedTo = await getAssignedUser(req.body);

    // 2. Lead Scoring Calculate karo
    let score = 10;
    if (company) score += 10;
    if (email && !email.toLowerCase().includes('@gmail')) score += 20;

    // 3. Customer Create karo
    const newCustomer = await Customer.create({
      first_name,
      last_name,
      email,
      state: state || '',
      company,
      status: 'Lead',
      source: 'Web Form',
      potential_value: Number(potential_value || 0),
      score,
      assigned_to: assignedTo
    });

    // 4. Owner mate automatic Follow-up Task banavo
    await Task.create({
      title: `New Web Lead: ${first_name}`,
      description: 'Please contact immediately.',
      due_date: new Date(),
      status: 'Pending',
      assigned_to: assignedTo,
      related_to: 'Customer',
      related_id: newCustomer._id
    });

    res.status(201).json({ status: 'success', assigned_to: assignedTo });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

module.exports = router;