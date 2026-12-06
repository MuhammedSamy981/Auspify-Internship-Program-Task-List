const express = require('express');
const Transaction = require('../models/Transaction');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

function dateMatch(req) {
  const match = { user: req.user._id };
  const { from, to } = req.query;
  if (from || to) {
    match.date = {};
    if (from) match.date.$gte = new Date(from);
    if (to) {
      const end = new Date(to);
      end.setHours(23, 59, 59, 999);
      match.date.$lte = end;
    }
  }
  return match;
}

// GET /api/reports/summary  -> totals + balance
router.get('/summary', async (req, res) => {
  try {
    const rows = await Transaction.aggregate([
      { $match: dateMatch(req) },
      { $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]);
    const get = (t) => rows.find((r) => r._id === t) || { total: 0, count: 0 };
    const income = get('income').total;
    const expense = get('expense').total;
    res.json({
      income,
      expense,
      balance: income - expense,
      savingsRate: income > 0 ? Math.round(((income - expense) / income) * 1000) / 10 : 0,
      transactionCount: get('income').count + get('expense').count,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/reports/by-category?type=expense
router.get('/by-category', async (req, res) => {
  try {
    const type = req.query.type === 'income' ? 'income' : 'expense';
    const data = await Transaction.aggregate([
      { $match: { ...dateMatch(req), type } },
      { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { total: -1 } },
      { $project: { _id: 0, category: '$_id', total: 1, count: 1 } },
    ]);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/reports/monthly?months=6  -> income vs expense per month
router.get('/monthly', async (req, res) => {
  try {
    const months = Math.min(Math.max(parseInt(req.query.months, 10) || 6, 1), 24);
    const start = new Date();
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    start.setMonth(start.getMonth() - (months - 1));

    const rows = await Transaction.aggregate([
      { $match: { user: req.user._id, date: { $gte: start } } },
      {
        $group: {
          _id: { y: { $year: '$date' }, m: { $month: '$date' }, type: '$type' },
          total: { $sum: '$amount' },
        },
      },
    ]);

    // Fill in months with no activity so charts have a continuous axis
    const out = [];
    for (let i = 0; i < months; i++) {
      const d = new Date(start.getFullYear(), start.getMonth() + i, 1);
      const y = d.getFullYear();
      const m = d.getMonth() + 1;
      const find = (t) =>
        rows.find((r) => r._id.y === y && r._id.m === m && r._id.type === t)?.total || 0;
      out.push({
        month: `${y}-${String(m).padStart(2, '0')}`,
        label: d.toLocaleString('en-US', { month: 'short', year: '2-digit' }),
        income: find('income'),
        expense: find('expense'),
      });
    }
    res.json(out);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/reports/recent?limit=5
router.get('/recent', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 5, 20);
    const items = await Transaction.find({ user: req.user._id })
      .sort({ date: -1, createdAt: -1 })
      .limit(limit);
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
