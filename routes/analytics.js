const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transaction');
const auth = require('../middleware/auth');

// Get dashboard analytics
router.get('/dashboard', auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Real-time aggregation
    const stats = await Transaction.aggregate([
      {
        $facet: {
          totalInward: [
            { $match: { type: 'inward' } },
            { $group: { _id: null, total: { $sum: '$quantity' }, amount: { $sum: '$amount' } } }
          ],
          totalOutward: [
            { $match: { type: 'outward' } },
            { $group: { _id: null, total: { $sum: '$quantity' }, amount: { $sum: '$amount' } } }
          ],
          todayInward: [
            { $match: { type: 'inward', createdAt: { $gte: today } } },
            { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: '$amount' } } }
          ],
          todayOutward: [
            { $match: { type: 'outward', createdAt: { $gte: today } } },
            { $group: { _id: null, count: { $sum: 1 }, amount: { $sum: '$amount' } } }
          ],
          statusBreakdown: [
            { $group: { _id: '$status', count: { $sum: 1 } } }
          ],
          channelBreakdown: [
            { $group: { _id: '$channel', count: { $sum: 1 }, revenue: { $sum: '$amount' } } }
          ]
        }
      }
    ]);

    res.json({
      totalInward: stats[0].totalInward[0] || { total: 0, amount: 0 },
      totalOutward: stats[0].totalOutward[0] || { total: 0, amount: 0 },
      todayInward: stats[0].todayInward[0] || { count: 0, amount: 0 },
      todayOutward: stats[0].todayOutward[0] || { count: 0, amount: 0 },
      statusBreakdown: stats[0].statusBreakdown,
      channelBreakdown: stats[0].channelBreakdown
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get time-series data for charts
router.get('/timeseries', auth, async (req, res) => {
  try {
    const { type, period = '30' } = req.query;
    const days = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const timeSeries = await Transaction.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          ...(type && { type })
        }
      },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            type: '$type'
          },
          count: { $sum: 1 },
          totalAmount: { $sum: '$amount' },
          totalQuantity: { $sum: '$quantity' }
        }
      },
      { $sort: { '_id.date': 1 } }
    ]);

    res.json(timeSeries);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get product-wise report
router.get('/products', auth, async (req, res) => {
  try {
    const productStats = await Transaction.aggregate([
      {
        $group: {
          _id: '$productName',
          totalInward: {
            $sum: { $cond: [{ $eq: ['$type', 'inward'] }, '$quantity', 0] }
          },
          totalOutward: {
            $sum: { $cond: [{ $eq: ['$type', 'outward'] }, '$quantity', 0] }
          },
          revenue: { $sum: '$amount' },
          transactions: { $sum: 1 }
        }
      },
      {
        $project: {
          productName: '$_id',
          totalInward: 1,
          totalOutward: 1,
          currentStock: { $subtract: ['$totalInward', '$totalOutward'] },
          revenue: 1,
          transactions: 1
        }
      },
      { $sort: { revenue: -1 } }
    ]);

    res.json(productStats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
