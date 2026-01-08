const sequelize = require('../config/database');
const User = require('./User');
const Book = require('./Book');
const BorrowRequest = require('./BorrowRequest');

// Define associations
User.hasMany(BorrowRequest, { foreignKey: 'userId', as: 'borrowRequests' });
BorrowRequest.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Book.hasMany(BorrowRequest, { foreignKey: 'bookId', as: 'borrowRequests' });
BorrowRequest.belongsTo(Book, { foreignKey: 'bookId', as: 'book' });

module.exports = {
  sequelize,
  User,
  Book,
  BorrowRequest
};