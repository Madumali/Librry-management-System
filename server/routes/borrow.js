const express = require('express');
const { Op } = require('sequelize');
const { BorrowRequest, Book, User } = require('../models');
const { authenticateToken, requireAdmin, requireMember } = require('../middleware/auth');

const router = express.Router();

// Create borrow request (Members only)
router.post('/request', authenticateToken, requireMember, async (req, res) => {
  try {
    const { bookId } = req.body;
    const userId = req.user.id;

    // Check if book exists and is available
    const book = await Book.findByPk(bookId);
    if (!book || !book.isActive) {
      return res.status(404).json({ message: 'Book not found' });
    }

    if (book.stock <= 0) {
      return res.status(400).json({ message: 'Book is not available' });
    }

    // Check if user already has a pending/approved request for this book
    const existingRequest = await BorrowRequest.findOne({
      where: {
        userId,
        bookId,
        status: { [Op.in]: ['pending', 'approved'] }
      }
    });

    if (existingRequest) {
      return res.status(400).json({
        message: 'You already have a pending or active request for this book'
      });
    }

    // Create borrow request
    const borrowRequest = await BorrowRequest.create({
      userId,
      bookId
    });

    // Fetch the complete request with book and user details
    const completeRequest = await BorrowRequest.findByPk(borrowRequest.id, {
      include: [
        { model: Book, as: 'book' },
        { model: User, as: 'user', attributes: { exclude: ['password'] } }
      ]
    });

    res.status(201).json({
      message: 'Borrow request created successfully',
      borrowRequest: completeRequest
    });
  } catch (error) {
    console.error('Create borrow request error:', error);
    res.status(500).json({ message: 'Server error creating borrow request' });
  }
});

// Get user's borrow requests
router.get('/my-requests', authenticateToken, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = { userId: req.user.id };
    if (status) {
      whereClause.status = status;
    }

    const { count, rows: requests } = await BorrowRequest.findAndCountAll({
      where: whereClause,
      include: [{ model: Book, as: 'book' }],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    res.json({
      requests,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalRequests: count
      }
    });
  } catch (error) {
    console.error('Get user requests error:', error);
    res.status(500).json({ message: 'Server error fetching requests' });
  }
});

// Get all borrow requests (Admin only)
router.get('/all-requests', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = {};
    if (status) {
      whereClause.status = status;
    }

    const { count, rows: requests } = await BorrowRequest.findAndCountAll({
      where: whereClause,
      include: [
        { model: Book, as: 'book' },
        { model: User, as: 'user', attributes: { exclude: ['password'] } }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['createdAt', 'DESC']]
    });

    res.json({
      requests,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalRequests: count
      }
    });
  } catch (error) {
    console.error('Get all requests error:', error);
    res.status(500).json({ message: 'Server error fetching requests' });
  }
});

// Approve/Reject borrow request (Admin only)
router.put('/request/:id/status', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { status, adminNotes, dueDate } = req.body;
    const requestId = req.params.id;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const borrowRequest = await BorrowRequest.findByPk(requestId, {
      include: [{ model: Book, as: 'book' }]
    });

    if (!borrowRequest) {
      return res.status(404).json({ message: 'Borrow request not found' });
    }

    if (borrowRequest.status !== 'pending') {
      return res.status(400).json({ message: 'Request has already been processed' });
    }

    // If approving, check book availability and update stock
    if (status === 'approved') {
      if (borrowRequest.book.stock <= 0) {
        return res.status(400).json({ message: 'Book is no longer available' });
      }

      // Update book stock
      await borrowRequest.book.update({
        stock: borrowRequest.book.stock - 1
      });

      // Set due date (default 14 days from now)
      const due = dueDate ? new Date(dueDate) : new Date();
      if (!dueDate) {
        due.setDate(due.getDate() + 14);
      }

      await borrowRequest.update({
        status,
        approvedDate: new Date(),
        dueDate: due,
        adminNotes
      });
    } else {
      await borrowRequest.update({
        status,
        adminNotes
      });
    }

    const updatedRequest = await BorrowRequest.findByPk(requestId, {
      include: [
        { model: Book, as: 'book' },
        { model: User, as: 'user', attributes: { exclude: ['password'] } }
      ]
    });

    res.json({
      message: `Request ${status} successfully`,
      borrowRequest: updatedRequest
    });
  } catch (error) {
    console.error('Update request status error:', error);
    res.status(500).json({ message: 'Server error updating request status' });
  }
});

// Return book (Admin only)
router.put('/request/:id/return', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { adminNotes } = req.body;
    const requestId = req.params.id;

    const borrowRequest = await BorrowRequest.findByPk(requestId, {
      include: [{ model: Book, as: 'book' }]
    });

    if (!borrowRequest) {
      return res.status(404).json({ message: 'Borrow request not found' });
    }

    if (borrowRequest.status !== 'approved') {
      return res.status(400).json({ message: 'Book is not currently borrowed' });
    }

    // Update book stock
    await borrowRequest.book.update({
      stock: borrowRequest.book.stock + 1
    });

    // Update borrow request
    await borrowRequest.update({
      status: 'returned',
      returnDate: new Date(),
      adminNotes: adminNotes || borrowRequest.adminNotes
    });

    const updatedRequest = await BorrowRequest.findByPk(requestId, {
      include: [
        { model: Book, as: 'book' },
        { model: User, as: 'user', attributes: { exclude: ['password'] } }
      ]
    });

    res.json({
      message: 'Book returned successfully',
      borrowRequest: updatedRequest
    });
  } catch (error) {
    console.error('Return book error:', error);
    res.status(500).json({ message: 'Server error returning book' });
  }
});

module.exports = router;