const express = require('express');
const router = express.Router();
const Customer = require('../models/Customer');
const Deal = require('../models/Deal');
const Task = require('../models/Task');
const AuditLog = require('../models/AuditLog');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, async (req, res) => {
  try {
    // 1. Counts
    const totalCustomers = await Customer.countDocuments({ deleted_at: null });
    const activeLeads = await Customer.countDocuments({ deleted_at: null, status: 'Lead' });
    const pendingTasks = await Task.countDocuments({ deleted_at: null, status: 'Pending' });

    // 2. Revenue & Profit (Fakt 'Closed' deals mathi)
    const closedDeals = await Deal.find({ deleted_at: null, stage: 'Closed' });
    const totalRevenue = closedDeals.reduce((sum, deal) => sum + (deal.value || 0), 0);
    const totalProfit = closedDeals.reduce((sum, deal) => sum + (deal.profit || 0), 0);

    // 3. Pipeline Stage-wise Summary (Charts mate)
    const dealsByStage = await Deal.aggregate([
      { $match: { deleted_at: null } },
      { $group: { _id: '$stage', count: { $sum: 1 }, totalValue: { $sum: '$value' } } }
    ]);

    // 4. Recent Activity (Audit Logs)
    const recentLogs = await AuditLog.find()
      .populate('user_id', 'full_name')
      .sort({ created_at: -1 })
      .limit(10);

    res.status(200).json({
      stats: {
        totalCustomers,
        activeLeads,
        pendingTasks,
        totalRevenue,
        totalProfit,
        closedDealsCount: closedDeals.length
      },
      dealsByStage,
      recentLogs
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;