# Library Management System

A full-stack Library Management System built with React.js, Node.js, Express.js, and MySQL. This system provides comprehensive book management, user authentication, and borrowing functionality with role-based access control.

## 🚀 Features

### Authentication & Authorization
- User registration and login with JWT tokens
- Password hashing using bcrypt
- Role-based access control (Admin/Member)
- Secure route protection

### Book Management (Admin Only)
- Add, edit, and delete books
- Book fields: title, author, genre, ISBN, cover image, stock, description
- Stock management and availability tracking
- Genre categorization

### Book Search & Discovery
- Search books by title, author, or genre
- Filter by availability (in stock/out of stock)
- Pagination for large book collections
- Responsive book grid layout

### Borrowing System
- Members can request to borrow books
- Admin approval/rejection workflow
- Due date management (default 14 days)
- Return tracking and overdue notifications
- Borrowing history for all users

### Dashboard Analytics
- **Admin Dashboard**: User stats, book inventory, pending requests, overdue books
- **Member Dashboard**: Current borrows, borrowing history, book suggestions
- Real-time statistics and insights

### User Interface
- Clean, responsive design using Bootstrap
- Intuitive navigation with role-based menus
- Mobile-friendly interface
- Status badges and visual indicators

## 🛠 Tech Stack

### Frontend
- **React.js** - UI framework
- **React Router** - Client-side routing
- **Bootstrap & React-Bootstrap** - UI components and styling
- **Axios** - HTTP client
- **React Icons** - Icon library

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Sequelize ORM** - Database management
- **MySQL** - Database
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing

## 📋 Prerequisites

- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn package manager

## 🔧 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd library-management-system
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 3. Database Setup

1. Create a MySQL database:
```sql
CREATE DATABASE library_management;
```

2. Configure environment variables:
```bash
# In the server directory, copy .env.example to .env
cd server
cp .env.example .env
```

3. Update the `.env` file with your database credentials:
```env
DB_HOST=localhost
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=library_management
JWT_SECRET=your_jwt_secret_key_here
PORT=5000
NODE_ENV=development
```

### 4. Initialize Database
```bash
# From the server directory
node scripts/initDb.js
```

This will create all necessary tables and populate them with sample data.

## 🚀 Running the Application

### Development Mode
```bash
# From the root directory - runs both client and server
npm run dev

# Or run separately:
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm run client
```

### Production Mode
```bash
# Build the client
npm run build

# Start the server
npm start
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 👥 Default Users

After running the database initialization script, you can log in with:

### Admin Account
- **Email**: admin@library.com
- **Password**: admin123

### Member Account
- **Email**: john@example.com
- **Password**: password123

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Books
- `GET /api/books` - Get all books (with search/filter)
- `GET /api/books/:id` - Get single book
- `POST /api/books` - Create book (Admin only)
- `PUT /api/books/:id` - Update book (Admin only)
- `DELETE /api/books/:id` - Delete book (Admin only)
- `GET /api/books/meta/genres` - Get all genres

### Borrow Requests
- `POST /api/borrow/request` - Create borrow request
- `GET /api/borrow/my-requests` - Get user's requests
- `GET /api/borrow/all-requests` - Get all requests (Admin only)
- `PUT /api/borrow/request/:id/status` - Approve/reject request (Admin only)
- `PUT /api/borrow/request/:id/return` - Mark as returned (Admin only)

### Dashboard
- `GET /api/dashboard/admin` - Admin dashboard data
- `GET /api/dashboard/member` - Member dashboard data

## 🎯 Usage Guide

### For Members
1. **Register/Login** - Create an account or log in
2. **Browse Books** - Search and filter available books
3. **Request Books** - Click "Request to Borrow" on available books
4. **Track Requests** - Monitor request status in "My Requests"
5. **View Dashboard** - See current borrows and suggestions

### For Admins
1. **Manage Books** - Add, edit, or delete books from the library
2. **Process Requests** - Approve or reject member borrow requests
3. **Track Returns** - Mark books as returned when members bring them back
4. **Monitor System** - Use dashboard to track library statistics
5. **User Management** - View user activity and borrowing patterns

## 🔒 Security Features

- JWT token-based authentication
- Password hashing with bcrypt
- Role-based access control
- Input validation and sanitization
- SQL injection prevention with Sequelize ORM
- CORS protection

## 📱 Responsive Design

The application is fully responsive and works seamlessly on:
- Desktop computers
- Tablets
- Mobile phones

## 🚀 Future Enhancements

- [ ] AI-powered book recommendations using OpenAI/Gemini
- [ ] Email notifications for due dates and approvals
- [ ] Fine calculation for overdue books
- [ ] Book reservation system
- [ ] Advanced reporting and analytics
- [ ] Barcode scanning integration
- [ ] Multi-library support

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Ensure MySQL is running
   - Check database credentials in `.env`
   - Verify database exists

2. **Port Already in Use**
   - Change PORT in `.env` file
   - Kill existing processes on ports 3000/5000

3. **JWT Token Issues**
   - Ensure JWT_SECRET is set in `.env`
   - Clear browser localStorage if needed

4. **Module Not Found Errors**
   - Run `npm install` in both root and server directories
   - Delete `node_modules` and reinstall if needed

### Getting Help

If you encounter any issues:
1. Check the console for error messages
2. Verify all dependencies are installed
3. Ensure database is properly configured
4. Check that all environment variables are set

## 📞 Support

For support and questions, please open an issue in the GitHub repository.

---

**Happy Reading! 📚**