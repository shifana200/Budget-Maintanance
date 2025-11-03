import express from 'express';
import Transaction from '../models/Transaction.js';

const router = express.Router();

// Get all transactions with filters
router.get('/', async (req, res) => {
  try {
    const { type, startDate, endDate, page = 1, limit = 10 } = req.query;
    const query = {};

    if (type && type !== 'all') {
      query.type = type;
    }

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const transactions = await Transaction.find(query)
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Transaction.countDocuments(query);

    res.json({
      transactions,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get transaction by ID
router.get('/:id', async (req, res) => {
  try {
    const transaction = await Transaction.findById(req.params.id);
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }
    res.json(transaction);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create transaction
router.post('/', async (req, res) => {
  try {
    const transaction = new Transaction(req.body);
    await transaction.save();
    res.status(201).json(transaction);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update transaction
router.put('/:id', async (req, res) => {
  try {
    const transaction = await Transaction.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }
    res.json(transaction);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete transaction
router.delete('/:id', async (req, res) => {
  try {
    const transaction = await Transaction.findByIdAndDelete(req.params.id);
    if (!transaction) {
      return res.status(404).json({ error: 'Transaction not found' });
    }
    res.json({ message: 'Transaction deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get statistics
router.get('/stats/overview', async (req, res) => {
  try {
    const transactions = await Transaction.find();
    
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const totalExpense = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const totalSavings = totalIncome - totalExpense;

    res.json({
      totalIncome,
      totalExpense,
      totalSavings
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get recent transactions
router.get('/recent/list', async (req, res) => {
  try {
    const transactions = await Transaction.find()
      .sort({ date: -1 })
      .limit(5);
    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get monthly report data
router.get('/stats/monthly', async (req, res) => {
  try {
    const { year, month } = req.query;
    const currentDate = new Date();
    const selectedYear = parseInt(year) || currentDate.getFullYear();
    const selectedMonth = parseInt(month) || (currentDate.getMonth() + 1);
    
    // Month is 0-indexed in JavaScript Date
    const startDate = new Date(selectedYear, selectedMonth - 1, 1);
    const endDate = new Date(selectedYear, selectedMonth, 0, 23, 59, 59);

    const transactions = await Transaction.find({
      date: { $gte: startDate, $lte: endDate }
    });

    // Weekly breakdown
    const weeks = [];
    for (let i = 0; i < 4; i++) {
      const weekStart = new Date(startDate);
      weekStart.setDate(weekStart.getDate() + i * 7);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);
      
      const weekTransactions = transactions.filter(t => 
        t.date >= weekStart && t.date <= weekEnd
      );
      
      weeks.push({
        week: i + 1,
        income: weekTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0),
        expense: weekTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
      });
    }

    // Category wise spending
    const categorySpending = {};
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        categorySpending[t.category] = (categorySpending[t.category] || 0) + t.amount;
      });

    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const highestExpenseCategory = Object.entries(categorySpending)
      .sort(([, a], [, b]) => b - a)[0]?.[0] || 'N/A';

    res.json({
      weeks,
      categorySpending,
      totalIncome,
      totalExpense,
      monthlySavings: totalIncome - totalExpense,
      highestExpenseCategory
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
