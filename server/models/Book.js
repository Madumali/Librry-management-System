const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Book = sequelize.define('Book', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  title: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  author: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  genre: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  isbn: {
    type: DataTypes.STRING(20),
    unique: true
  },
  coverImageUrl: {
    type: DataTypes.TEXT,
    field: 'cover_image_url'
  },
  description: {
    type: DataTypes.TEXT
  },
  stock: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
    validate: {
      min: 0
    }
  },
  totalCopies: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
    field: 'total_copies'
  },
  publishedYear: {
    type: DataTypes.INTEGER,
    field: 'published_year'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  timestamps: true
});

module.exports = Book;