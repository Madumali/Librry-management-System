const { sequelize, User, Book, BorrowRequest } = require('../models');

const initializeDatabase = async () => {
  try {
    console.log('🔄 Connecting to database...');
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');

    console.log('🔄 Synchronizing database...');
    await sequelize.sync({ force: true }); // This will drop and recreate tables
    console.log('✅ Database synchronized successfully.');

    console.log('🔄 Creating users...');
    
    // Create admin user
    const adminUser = await User.create({
      username: 'admin',
      email: 'admin@library.com',
      password: 'admin123',
      firstName: 'Admin',
      lastName: 'User',
      role: 'admin'
    });

    // Create multiple member users
    const memberUsers = await Promise.all([
      User.create({
        username: 'john_doe',
        email: 'john@example.com',
        password: 'password123',
        firstName: 'John',
        lastName: 'Doe',
        role: 'member'
      }),
      User.create({
        username: 'jane_smith',
        email: 'jane@example.com',
        password: 'password123',
        firstName: 'Jane',
        lastName: 'Smith',
        role: 'member'
      }),
      User.create({
        username: 'mike_wilson',
        email: 'mike@example.com',
        password: 'password123',
        firstName: 'Mike',
        lastName: 'Wilson',
        role: 'member'
      }),
      User.create({
        username: 'sarah_brown',
        email: 'sarah@example.com',
        password: 'password123',
        firstName: 'Sarah',
        lastName: 'Brown',
        role: 'member'
      })
    ]);

    console.log('✅ Users created successfully.');

    console.log('🔄 Creating comprehensive book collection...');
    const sampleBooks = [
      // Fiction
      {
        title: 'To Kill a Mockingbird',
        author: 'Harper Lee',
        genre: 'Fiction',
        isbn: '9780061120084',
        description: 'A gripping, heart-wrenching, and wholly remarkable tale of coming-of-age in a South poisoned by virulent prejudice.',
        coverImageUrl: 'https://covers.openlibrary.org/b/isbn/9780061120084-L.jpg',
        stock: 3,
        totalCopies: 5,
        publishedYear: 1960
      },
      {
        title: '1984',
        author: 'George Orwell',
        genre: 'Dystopian Fiction',
        isbn: '9780451524935',
        description: 'A dystopian social science fiction novel that follows the life of Winston Smith, a low-ranking member of the Party.',
        coverImageUrl: 'https://covers.openlibrary.org/b/isbn/9780451524935-L.jpg',
        stock: 2,
        totalCopies: 4,
        publishedYear: 1949
      },
      {
        title: 'Pride and Prejudice',
        author: 'Jane Austen',
        genre: 'Romance',
        isbn: '9780141439518',
        description: 'A romantic novel of manners written by Jane Austen in 1813.',
        coverImageUrl: 'https://covers.openlibrary.org/b/isbn/9780141439518-L.jpg',
        stock: 4,
        totalCopies: 4,
        publishedYear: 1813
      },
      {
        title: 'The Great Gatsby',
        author: 'F. Scott Fitzgerald',
        genre: 'Fiction',
        isbn: '9780743273565',
        description: 'A 1925 novel written by American author F. Scott Fitzgerald that follows a cast of characters living in the fictional towns of West Egg and East Egg.',
        coverImageUrl: 'https://covers.openlibrary.org/b/isbn/9780743273565-L.jpg',
        stock: 1,
        totalCopies: 3,
        publishedYear: 1925
      },
      {
        title: 'The Catcher in the Rye',
        author: 'J.D. Salinger',
        genre: 'Fiction',
        isbn: '9780316769174',
        description: 'A novel by J. D. Salinger, partially published in serial form in 1945–1946 and as a novel in 1951.',
        coverImageUrl: 'https://covers.openlibrary.org/b/isbn/9780316769174-L.jpg',
        stock: 2,
        totalCopies: 2,
        publishedYear: 1951
      },
      {
        title: 'Lord of the Flies',
        author: 'William Golding',
        genre: 'Fiction',
        isbn: '9780571056866',
        description: 'A 1954 novel by Nobel Prize-winning British author William Golding.',
        coverImageUrl: 'https://covers.openlibrary.org/b/isbn/9780571056866-L.jpg',
        stock: 0,
        totalCopies: 2,
        publishedYear: 1954
      },

      // Fantasy
      {
        title: 'Harry Potter and the Philosopher\'s Stone',
        author: 'J.K. Rowling',
        genre: 'Fantasy',
        isbn: '9780747532699',
        description: 'The first novel in the Harry Potter series and Rowling\'s debut novel.',
        coverImageUrl: 'https://covers.openlibrary.org/b/isbn/9780747532699-L.jpg',
        stock: 5,
        totalCopies: 6,
        publishedYear: 1997
      },
      {
        title: 'The Hobbit',
        author: 'J.R.R. Tolkien',
        genre: 'Fantasy',
        isbn: '9780547928227',
        description: 'A children\'s fantasy novel by English author J. R. R. Tolkien.',
        coverImageUrl: 'https://covers.openlibrary.org/b/isbn/9780547928227-L.jpg',
        stock: 3,
        totalCopies: 4,
        publishedYear: 1937
      },
      {
        title: 'The Lord of the Rings: The Fellowship of the Ring',
        author: 'J.R.R. Tolkien',
        genre: 'Fantasy',
        isbn: '9780544003415',
        description: 'The first volume of The Lord of the Rings, the epic fantasy adventure.',
        coverImageUrl: 'https://covers.openlibrary.org/b/isbn/9780544003415-L.jpg',
        stock: 2,
        totalCopies: 3,
        publishedYear: 1954
      },

      // Science Fiction
      {
        title: 'Dune',
        author: 'Frank Herbert',
        genre: 'Science Fiction',
        isbn: '9780441172719',
        description: 'Set in the distant future amidst a feudal interstellar society.',
        coverImageUrl: 'https://covers.openlibrary.org/b/isbn/9780441172719-L.jpg',
        stock: 2,
        totalCopies: 3,
        publishedYear: 1965
      },
      {
        title: 'Foundation',
        author: 'Isaac Asimov',
        genre: 'Science Fiction',
        isbn: '9780553293357',
        description: 'The first novel in Isaac Asimov\'s Foundation Trilogy.',
        coverImageUrl: 'https://covers.openlibrary.org/b/isbn/9780553293357-L.jpg',
        stock: 1,
        totalCopies: 2,
        publishedYear: 1951
      },

      // Mystery/Thriller
      {
        title: 'The Girl with the Dragon Tattoo',
        author: 'Stieg Larsson',
        genre: 'Mystery',
        isbn: '9780307454546',
        description: 'A psychological thriller that combines murder mystery, family saga, love story, and financial intrigue.',
        coverImageUrl: 'https://covers.openlibrary.org/b/isbn/9780307454546-L.jpg',
        stock: 3,
        totalCopies: 4,
        publishedYear: 2005
      },
      {
        title: 'Gone Girl',
        author: 'Gillian Flynn',
        genre: 'Thriller',
        isbn: '9780307588371',
        description: 'A psychological thriller about a marriage gone terribly wrong.',
        coverImageUrl: 'https://covers.openlibrary.org/b/isbn/9780307588371-L.jpg',
        stock: 2,
        totalCopies: 3,
        publishedYear: 2012
      },

      // Non-Fiction
      {
        title: 'Sapiens: A Brief History of Humankind',
        author: 'Yuval Noah Harari',
        genre: 'History',
        isbn: '9780062316097',
        description: 'A narrative of humanity\'s creation and evolution.',
        coverImageUrl: 'https://covers.openlibrary.org/b/isbn/9780062316097-L.jpg',
        stock: 4,
        totalCopies: 5,
        publishedYear: 2011
      },
      {
        title: 'Educated',
        author: 'Tara Westover',
        genre: 'Biography',
        isbn: '9780399590504',
        description: 'A memoir about a woman who grows up in a survivalist family and eventually earns a PhD from Cambridge.',
        coverImageUrl: 'https://covers.openlibrary.org/b/isbn/9780399590504-L.jpg',
        stock: 3,
        totalCopies: 4,
        publishedYear: 2018
      },

      // Programming/Technical
      {
        title: 'Clean Code',
        author: 'Robert C. Martin',
        genre: 'Programming',
        isbn: '9780132350884',
        description: 'A handbook of agile software craftsmanship.',
        coverImageUrl: 'https://covers.openlibrary.org/b/isbn/9780132350884-L.jpg',
        stock: 2,
        totalCopies: 3,
        publishedYear: 2008
      },
      {
        title: 'JavaScript: The Good Parts',
        author: 'Douglas Crockford',
        genre: 'Programming',
        isbn: '9780596517748',
        description: 'A guide to the elegant parts of JavaScript.',
        coverImageUrl: 'https://covers.openlibrary.org/b/isbn/9780596517748-L.jpg',
        stock: 1,
        totalCopies: 2,
        publishedYear: 2008
      },

      // Business
      {
        title: 'The Lean Startup',
        author: 'Eric Ries',
        genre: 'Business',
        isbn: '9780307887894',
        description: 'How today\'s entrepreneurs use continuous innovation to create radically successful businesses.',
        coverImageUrl: 'https://covers.openlibrary.org/b/isbn/9780307887894-L.jpg',
        stock: 2,
        totalCopies: 3,
        publishedYear: 2011
      },

      // Self-Help
      {
        title: 'Atomic Habits',
        author: 'James Clear',
        genre: 'Self-Help',
        isbn: '9780735211292',
        description: 'An easy and proven way to build good habits and break bad ones.',
        coverImageUrl: 'https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg',
        stock: 4,
        totalCopies: 5,
        publishedYear: 2018
      }
    ];

    const createdBooks = [];
    for (const bookData of sampleBooks) {
      const book = await Book.create(bookData);
      createdBooks.push(book);
    }
    console.log('✅ Books created successfully.');

    console.log('🔄 Creating sample borrow requests...');
    
    // Create various borrow requests to demonstrate different statuses
    const borrowRequests = [
      // Pending requests
      {
        userId: memberUsers[0].id, // John
        bookId: createdBooks[0].id, // To Kill a Mockingbird
        status: 'pending'
      },
      {
        userId: memberUsers[1].id, // Jane
        bookId: createdBooks[1].id, // 1984
        status: 'pending'
      },
      
      // Approved requests (currently borrowed)
      {
        userId: memberUsers[0].id, // John
        bookId: createdBooks[6].id, // Harry Potter
        status: 'approved',
        approvedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        dueDate: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000) // 9 days from now
      },
      {
        userId: memberUsers[2].id, // Mike
        bookId: createdBooks[7].id, // The Hobbit
        status: 'approved',
        approvedDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
        dueDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000) // 4 days from now
      },
      
      // Overdue request
      {
        userId: memberUsers[3].id, // Sarah
        bookId: createdBooks[3].id, // The Great Gatsby
        status: 'approved',
        approvedDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000), // 20 days ago
        dueDate: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000) // 6 days overdue
      },
      
      // Rejected request
      {
        userId: memberUsers[1].id, // Jane
        bookId: createdBooks[5].id, // Lord of the Flies (out of stock)
        status: 'rejected',
        adminNotes: 'Book is currently out of stock'
      },
      
      // Returned requests (history)
      {
        userId: memberUsers[0].id, // John
        bookId: createdBooks[2].id, // Pride and Prejudice
        status: 'returned',
        approvedDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        dueDate: new Date(Date.now() - 16 * 24 * 60 * 60 * 1000),
        returnDate: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000)
      },
      {
        userId: memberUsers[2].id, // Mike
        bookId: createdBooks[11].id, // The Girl with the Dragon Tattoo
        status: 'returned',
        approvedDate: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
        dueDate: new Date(Date.now() - 11 * 24 * 60 * 60 * 1000),
        returnDate: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000)
      }
    ];

    for (const requestData of borrowRequests) {
      await BorrowRequest.create(requestData);
    }

    // Update book stock based on approved requests
    await createdBooks[6].update({ stock: createdBooks[6].stock - 1 }); // Harry Potter
    await createdBooks[7].update({ stock: createdBooks[7].stock - 1 }); // The Hobbit
    await createdBooks[3].update({ stock: createdBooks[3].stock - 1 }); // The Great Gatsby

    console.log('✅ Sample borrow requests created successfully.');

    console.log('\n🎉 === Database Initialization Complete === 🎉');
    console.log('📊 Database Statistics:');
    console.log(`   👥 Users: ${memberUsers.length + 1} (1 admin, ${memberUsers.length} members)`);
    console.log(`   📚 Books: ${createdBooks.length} books across multiple genres`);
    console.log(`   📋 Borrow Requests: ${borrowRequests.length} requests with various statuses`);
    console.log('\n🔑 Login Credentials:');
    console.log('   👨‍💼 Admin Access:');
    console.log('      Email: admin@library.com');
    console.log('      Password: admin123');
    console.log('\n   👤 Member Access (choose any):');
    console.log('      Email: john@example.com | Password: password123');
    console.log('      Email: jane@example.com | Password: password123');
    console.log('      Email: mike@example.com | Password: password123');
    console.log('      Email: sarah@example.com | Password: password123');
    console.log('\n🌐 Application URLs:');
    console.log('   Frontend: http://localhost:3000');
    console.log('   Backend API: http://localhost:5000');
    console.log('   Health Check: http://localhost:5000/api/health');
    console.log('===============================================\n');

  } catch (error) {
    console.error('❌ Error initializing database:', error);
  } finally {
    await sequelize.close();
    process.exit(0);
  }
};

// Run if called directly
if (require.main === module) {
  initializeDatabase();
}

module.exports = initializeDatabase;