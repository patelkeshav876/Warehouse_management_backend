const express = require('express');
const router = express.Router();
const Report = require('../models/Report');
const Product = require('../models/Product');
const { authenticate, authorize } = require('../middleware/auth');

// Dashboard stats
router.get('/analytics/dashboard', authenticate, async (req, res) => {
  try {
    // Return mock data for now (replace with real DB queries later)
    res.json({
      todayInward: { count: 5, amount: 1500 },
      todayOutward: { count: 4, amount: 1200 },
      totalInward: { total: 150, amount: 35000 },
      totalOutward: { total: 140, amount: 32000 },
      statusBreakdown: [
        { _id: "completed", count: 100 },
        { _id: "pending", count: 30 },
        { _id: "cancelled", count: 20 }
      ],
      channelBreakdown: [
        { _id: "online", count: 80 },
        { _id: "retail", count: 40 },
        { _id: "wholesale", count: 30 }
      ]
    });
  } catch (error) {
    console.error('Error in /analytics/dashboard:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
});

// Time series data
router.get('/analytics/timeseries', authenticate, async (req, res) => {
  try {
    const { period = 30 } = req.query;
    
    // Return mock data (replace with real DB queries later)
    res.json([
      { _id: { date: "2025-11-01", type: "inward" }, totalAmount: 1500 },
      { _id: { date: "2025-11-01", type: "outward" }, totalAmount: 1200 },
      { _id: { date: "2025-11-02", type: "inward" }, totalAmount: 900 },
      { _id: { date: "2025-11-02", type: "outward" }, totalAmount: 1100 },
      { _id: { date: "2025-11-03", type: "inward" }, totalAmount: 1800 },
      { _id: { date: "2025-11-03", type: "outward" }, totalAmount: 1400 }
    ]);
  } catch (error) {
    console.error('Error in /analytics/timeseries:', error);
    res.status(500).json({ error: 'Failed to fetch time series data' });
  }
});

// Product stats
router.get('/analytics/products', authenticate, async (req, res) => {
  try {
    // Return mock data (replace with real DB queries later)
    res.json([
      { 
        _id: "Product A", 
        totalInward: 80, 
        totalOutward: 60, 
        currentStock: 20, 
        revenue: 14000, 
        transactions: 10 
      },
      { 
        _id: "Product B", 
        totalInward: 60, 
        totalOutward: 40, 
        currentStock: 20, 
        revenue: 11000, 
        transactions: 8 
      },
      { 
        _id: "Product C", 
        totalInward: 50, 
        totalOutward: 30, 
        currentStock: 20, 
        revenue: 9000, 
        transactions: 6 
      }
    ]);
  } catch (error) {
    console.error('Error in /analytics/products:', error);
    res.status(500).json({ error: 'Failed to fetch product stats' });
  }
});

module.exports = router;
