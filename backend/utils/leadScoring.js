const Customer = require('../models/Customer');
const Deal = require('../models/Deal');
const Note = require('../models/Note');

const updateCustomerScore = async (customerId) => {
  if (!customerId) return 0;
  const cust = await Customer.findById(customerId);
  if (!cust) return 0;

  let score = 10;
  if (cust.email && !cust.email.includes('gmail') && !cust.email.includes('yahoo')) {
    score += 20;
  }

  const dealCount = await Deal.countDocuments({ customer_id: customerId, deleted_at: null });
  score += dealCount * 10;

  const wonDeals = await Deal.countDocuments({ customer_id: customerId, stage: 'Closed', deleted_at: null });
  score += wonDeals * 20;

  const notesCount = await Note.countDocuments({ related_to: 'Customer', related_id: customerId });
  score += notesCount * 5;

  await Customer.findByIdAndUpdate(customerId, { score });
  return score;
};

module.exports = { updateCustomerScore };