import express from 'express';
import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import WalletTransaction from '../models/WalletTransaction.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(protect);
router.use(admin);

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard stats
// @access  Private/Admin
router.get('/dashboard', async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'user' });
    const totalOrders = await Order.countDocuments();
    const totalProducts = await Product.countDocuments();
    
    const totalSales = await Order.aggregate([
      { $match: { paymentStatus: 'completed' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);

    const pendingPayments = await WalletTransaction.countDocuments({
      status: 'pending',
      type: 'credit',
    });

    const walletStats = await WalletTransaction.aggregate([
      { $match: { status: 'approved' } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]);

    res.json({
      totalUsers,
      totalOrders,
      totalProducts,
      totalSales: totalSales[0]?.total || 0,
      pendingPayments,
      walletStats,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/admin/users
// @desc    Get all users
// @access  Private/Admin
router.get('/users', async (req, res) => {
  try {
    const users = await User.find({ role: 'user' })
      .select('-password')
      .sort({ createdAt: -1 });

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/admin/users/:id/wallet
// @desc    Manually update user wallet balance
// @access  Private/Admin
router.put('/users/:id/wallet', async (req, res) => {
  try {
    const { amount, notes } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const oldBalance = user.wallet.balance;
    user.wallet.balance = parseFloat(amount) || user.wallet.balance;
    await user.save();

    // Create transaction record
    await WalletTransaction.create({
      user: user._id,
      type: amount > oldBalance ? 'credit' : 'debit',
      amount: Math.abs(amount - oldBalance),
      paymentMethod: 'admin_adjustment',
      status: 'approved',
      approvedBy: req.user._id,
      approvedAt: new Date(),
      adminNotes: notes || 'Manual adjustment by admin',
    });

    res.json({
      message: 'Wallet balance updated',
      oldBalance,
      newBalance: user.wallet.balance,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
