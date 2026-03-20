const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transaction');
const auth = require('../middleware/auth');

// Get all transactions with filters
router.get('/', auth, async (req, res) => {
  try {
    const { type, status, startDate, endDate, channel } = req.query;
    const filter = {};

    // Apply filters
    if (type) filter.type = type;
    if (status) filter.status = status;
    if (channel) filter.channel = channel;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const transactions = await Transaction.find(filter)
      .sort({ createdAt: -1 })
      .populate('createdBy', 'fullName email');

    res.json(transactions);
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get single transaction by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id)
      .populate('createdBy', 'fullName email');
    
    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }
    
    res.json(transaction);
  } catch (error) {
    console.error('Error fetching transaction:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Create new transaction
router.post('/', auth, async (req, res) => {
  try {
    const {
      type,
      orderNumber,
      customerName,
      productName,
      quantity,
      amount,
      status,
      channel,
      warehouseCode,
      trackingNumber,
      courierService,
      invoice,
      packed,
      shipped,
      notes
    } = req.body;

    // Validation
    if (!type || !orderNumber || !productName || !quantity || !amount) {
      return res.status(400).json({ 
        message: 'Missing required fields: type, orderNumber, productName, quantity, amount' 
      });
    }

    const transaction = new Transaction({
      type,
      orderNumber,
      customerName,
      productName,
      quantity: parseInt(quantity),
      amount: parseFloat(amount),
      status: status || 'pending',
      channel: channel || 'manual',
      warehouseCode,
      trackingNumber,
      courierService,
      invoice: invoice || false,
      packed: packed || false,
      shipped: shipped || false,
      notes,
      createdBy: req.user.userId
    });

    await transaction.save();
    res.status(201).json(transaction);
  } catch (error) {
    console.error('Error creating transaction:', error);
    res.status(400).json({ message: 'Error creating transaction', error: error.message });
  }
});

// Update transaction
router.put('/:id', auth, async (req, res) => {
  try {
    const transaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      { ...req.body },
      { new: true, runValidators: true }
    );

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    res.json(transaction);
  } catch (error) {
    console.error('Error updating transaction:', error);
    res.status(400).json({ message: 'Error updating transaction', error: error.message });
  }
});

// Delete transaction
router.delete('/:id', auth, async (req, res) => {
  try {
    const transaction = await Transaction.findByIdAndDelete(req.params.id);

    if (!transaction) {
      return res.status(404).json({ message: 'Transaction not found' });
    }

    res.json({ message: 'Transaction deleted successfully', transaction });
  } catch (error) {
    console.error('Error deleting transaction:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get transaction statistics
router.get('/stats/summary', auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const stats = await Transaction.aggregate([
      {
        $facet: {
          totalInward: [
            { $match: { type: 'inward' } },
            { $group: { _id: null, total: { $sum: '$quantity' }, amount: { $sum: '$amount' }, count: { $sum: 1 } } }
          ],
          totalOutward: [
            { $match: { type: 'outward' } },
            { $group: { _id: null, total: { $sum: '$quantity' }, amount: { $sum: '$amount' }, count: { $sum: 1 } } }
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
      totalInward: stats[0].totalInward[0] || { total: 0, amount: 0, count: 0 },
      totalOutward: stats[0].totalOutward[0] || { total: 0, amount: 0, count: 0 },
      todayInward: stats[0].todayInward[0] || { count: 0, amount: 0 },
      todayOutward: stats[0].todayOutward[0] || { count: 0, amount: 0 },
      statusBreakdown: stats[0].statusBreakdown,
      channelBreakdown: stats[0].channelBreakdown
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Bulk create transactions (for Excel import)
router.post('/bulk', auth, async (req, res) => {
  try {
    const transactions = req.body.transactions;

    if (!Array.isArray(transactions) || transactions.length === 0) {
      return res.status(400).json({ message: 'Invalid data format. Expected array of transactions.' });
    }

    // Add createdBy to all transactions
    const transactionsWithUser = transactions.map(t => ({
      ...t,
      createdBy: req.user.userId
    }));

    const result = await Transaction.insertMany(transactionsWithUser, { ordered: false });

    res.status(201).json({
      message: 'Transactions imported successfully',
      imported: result.length,
      total: transactions.length
    });
  } catch (error) {
    console.error('Error bulk creating transactions:', error);
    res.status(400).json({ message: 'Error importing transactions', error: error.message });
  }
});

module.exports = router;
