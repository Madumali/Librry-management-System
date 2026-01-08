const express = require('express');
const { Op } = require('sequelize');
const { Book } = require('../models');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { validateBook } = require('../middleware/validation');

const router = express.Router();

// Get all books with search and filter
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { search, genre, availability, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = { isActive: true };

    // Search by title or author
    if (search) {
      whereClause[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { author: { [Op.like]: `%${search}%` } }
      ];
    }

    // Filter by genre
    if (genre) {
      whereClause.genre = genre;
    }

    // Filter by availability
    if (availability === 'available') {
      whereClause.stock = { [Op.gt]: 0 };
    } else if (availability === 'unavailable') {
      whereClause.stock = 0;
    }

    const { count, rows: books } = await Book.findAndCountAll({
      where: whereClause,
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['title', 'ASC']]
    });

    res.json({
      books,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(count / limit),
        totalBooks: count,
        hasNext: offset + books.length < count,
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get books error:', error);
    res.status(500).json({ message: 'Server error fetching books' });
  }
});

// Get single book
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const book = await Book.findOne({
      where: { id: req.params.id, isActive: true }
    });

    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    res.json({ book });
  } catch (error) {
    console.error('Get book error:', error);
    res.status(500).json({ message: 'Server error fetching book' });
  }
});

// Create book (Admin only)
router.post('/', authenticateToken, requireAdmin, validateBook, async (req, res) => {
  try {
    const book = await Book.create(req.body);
    res.status(201).json({
      message: 'Book created successfully',
      book
    });
  } catch (error) {
    console.error('Create book error:', error);
    res.status(500).json({ message: 'Server error creating book' });
  }
});

// Update book (Admin only)
router.put('/:id', authenticateToken, requireAdmin, validateBook, async (req, res) => {
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    await book.update(req.body);
    res.json({
      message: 'Book updated successfully',
      book
    });
  } catch (error) {
    console.error('Update book error:', error);
    res.status(500).json({ message: 'Server error updating book' });
  }
});

// Delete book (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    await book.update({ isActive: false });
    res.json({ message: 'Book deleted successfully' });
  } catch (error) {
    console.error('Delete book error:', error);
    res.status(500).json({ message: 'Server error deleting book' });
  }
});

// Get genres
router.get('/meta/genres', authenticateToken, async (req, res) => {
  try {
    const genres = await Book.findAll({
      attributes: ['genre'],
      where: { isActive: true },
      group: ['genre'],
      order: [['genre', 'ASC']]
    });

    res.json({
      genres: genres.map(g => g.genre)
    });
  } catch (error) {
    console.error('Get genres error:', error);
    res.status(500).json({ message: 'Server error fetching genres' });
  }
});

module.exports = router;