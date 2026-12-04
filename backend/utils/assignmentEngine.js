const User = require('../models/User');
const Customer = require('../models/Customer');

// Round Robin Logic: Sales Reps vachhe varafarthi lead vhechva mate
const getRoundRobinUser = async () => {
  // 1. Badha active sales_rep shodho
  const reps = await User.find({ role: 'sales_rep', status: 'active', deleted_at: null }).sort({ created_at: 1 });

  // Jo koi sales_rep na hoy, to koi pan active admin/manager ne aapi do
  if (reps.length === 0) {
    const fallbackAdmin = await User.findOne({ role: { $in: ['admin', 'manager'] }, deleted_at: null });
    return fallbackAdmin ? fallbackAdmin._id : null;
  }

  // 2. Last customer kone assign thayo hato te check karo
  const lastCustomer = await Customer.findOne({ deleted_at: null, assigned_to: { $ne: null } })
    .sort({ created_at: -1 });

  if (!lastCustomer || !lastCustomer.assigned_to) {
    return reps[0]._id;
  }

  // 3. Last owner no index shodho ane aagal na rep no number aapo
  const lastOwnerId = lastCustomer.assigned_to.toString();
  const currentIndex = reps.findIndex((rep) => rep._id.toString() === lastOwnerId);

  if (currentIndex === -1 || currentIndex === reps.length - 1) {
    return reps[0]._id; // List puri thay to pehla rep par pacha aavo
  } else {
    return reps[currentIndex + 1]._id; // Next rep ne aapo
  }
};

// Main Assignment Rules Engine
const getAssignedUser = async (data) => {
  const state = (data.state || '').trim().toUpperCase();
  const value = Number(data.potential_value || 0);

  // --- RULE 1: GEOGRAPHIC ASSIGNMENT (NY State) ---
  if (state === 'NY') {
    const nySpecialist = await User.findOne({ role: 'sales_rep', status: 'active', deleted_at: null }).sort({ created_at: 1 });
    if (nySpecialist) return nySpecialist._id;
  }

  // --- RULE 2: HIGH VALUE / ENTERPRISE (> 50,000) ---
  if (value > 50000) {
    const managerOrAdmin = await User.findOne({ role: { $in: ['manager', 'admin'] }, status: 'active', deleted_at: null });
    if (managerOrAdmin) return managerOrAdmin._id;
  }

  // --- RULE 3: ROUND ROBIN (FALLBACK) ---
  return await getRoundRobinUser();
};

module.exports = { getAssignedUser };