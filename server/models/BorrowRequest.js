const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const BorrowRequest = sequelize.define('BorrowRequest', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'user_id'
  },
  bookId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'book_id'
  },
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected', 'returned'),
    defaultValue: 'pending'
  },
  requestDate: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'request_date'
  },
  approvedDate: {
    type: DataTypes.DATE,
    field: 'approved_date'
  },
  dueDate: {
    type: DataTypes.DATE,
    field: 'due_date'
  },
  returnDate: {
    type: DataTypes.DATE,
    field: 'return_date'
  },
  adminNotes: {
    type: DataTypes.TEXT,
    field: 'admin_notes'
  }
}, {
  timestamps: true,
  tableName: 'borrow_requests'
});

module.exports = BorrowRequest;