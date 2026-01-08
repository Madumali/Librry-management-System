const express = require('express');
const { Op } = require('sequelize');
const { sequelize, User, Book, BorrowRequest } = require('../models');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Admin dashboard stats
router.get('/admin', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // Get total counts
    const totalUsers = await User.count({ where: { isActive: true } });
    const totalBooks = await Book.count({ where: { isActive: true } });
    const totalMembers = await User.count({ 
      where: { role: 'member', isActive: true } 
    });

    // Get borrow statistics
    const totalBorrowRequests = await BorrowRequest.count();
    const pendingRequests = await BorrowRequest.count({ 
      where: { status: 'pending' } 
    });
    const currentlyBorrowed = await BorrowRequest.count({ 
      where: { status: 'approved' } 
    });
    const overdueBooks = await BorrowRequest.count({
      where: {
        status: 'approved',
        dueDate: { [Op.lt]: new Date() }
      }
    });

    // Get recent activities
    const recentRequests = await BorrowRequest.findAll({
      limit: 5,
      order: [['createdAt', 'DESC']],
      include: [
        { model: Book, as: 'book' },
        { model: User, as: 'user', attributes: ['firstName', 'lastName', 'username'] }
      ]
    });

    // Get popular books (most borrowed)
    const popularBooks = await Book.findAll({
      attributes: ['id', 'title', 'author'],
      include: [{
        model: BorrowRequest,
        as: 'borrowRequests',
        attributes: []
      }],
      group: ['Book.id'],
      order: [[sequelize.fn('COUNT', sequelize.col('borrowRequests.id')), 'DESC']],
      limit: 5,
      subQuery: false
    });

    // Get books running low on stock
    const lowStockBooks = await Book.findAll({
      where: {
        stock: { [Op.lte]: 2 },
        isActive: true
      },
      order: [['stock', 'ASC']],
      limit: 5
    });

    res.json({
      stats: {
        totalUsers,
        totalBooks,
        totalMembers,
        totalBorrowRequests,
        pendingRequests,
        currentlyBorrowed,
        overdueBooks
      },
      recentRequests,
      popularBooks,
      lowStockBooks
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({ message: 'Server error fetching dashboard data' });
  }
});

// Member dashboard
router.get('/member', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.id;

    // Get user's current borrows
    const currentBorrows = await BorrowRequest.findAll({
      where: { userId, status: 'approved' },
      include: [{ model: Book, as: 'book' }],
      order: [['dueDate', 'ASC']]
    });

    // Get user's borrow history
    const borrowHistory = await BorrowRequest.findAll({
      where: { userId },
      include: [{ model: Book, as: 'book' }],
      order: [['createdAt', 'DESC']],
      limit: 10
    });

    // Get overdue books
    const overdueBooks = await BorrowRequest.findAll({
      where: {
        userId,
        status: 'approved',
        dueDate: { [Op.lt]: new Date() }
      },
      include: [{ model: Book, as: 'book' }]
    });

    // Get suggested books (popular books in genres user has borrowed)
    const userGenres = await BorrowRequest.findAll({
      where: { userId },
      include: [{
        model: Book,
        as: 'book',
        attributes: ['genre']
      }],
      attributes: [],
      group: ['book.genre'],
      raw: true
    });

    const genres = userGenres.map(item => item['book.genre']).filter(Boolean);
    
    let suggestedBooks = [];
    if (genres.length > 0) {
      suggestedBooks = await Book.findAll({
        where: {
          genre: { [Op.in]: genres },
          stock: { [Op.gt]: 0 },
          isActive: true
        },
        limit: 5,
        order: [['createdAt', 'DESC']]
      });
    }

    // If no suggestions based on history, get popular books
    if (suggestedBooks.length === 0) {
      suggestedBooks = await Book.findAll({
        where: {
          stock: { [Op.gt]: 0 },
          isActive: true
        },
        limit: 5,
        order: [['createdAt', 'DESC']]
      });
    }

    res.json({
      currentBorrows,
      borrowHistory,
      overdueBooks,
      suggestedBooks,
      stats: {
        totalBorrowed: borrowHistory.length,
        currentlyBorrowed: currentBorrows.length,
        overdue: overdueBooks.length
      }
    });
  } catch (error) {
    console.error('Member dashboard error:', error);
    res.status(500).json({ message: 'Server error fetching dashboard data' });
  }
});

module.exports = router;