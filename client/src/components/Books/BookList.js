import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Form, Button, Badge, Alert, Pagination, InputGroup } from 'react-bootstrap';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import { FaSearch, FaEdit, FaTrash, FaBookOpen, FaPlus } from 'react-icons/fa';
import { Link } from 'react-router-dom';

const BookList = () => {
  const [books, setBooks] = useState([]);
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [pagination, setPagination] = useState({});
  
  // Filters
  const [search, setSearch] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('');
  const [availability, setAvailability] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const { isAdmin } = useAuth();

  useEffect(() => {
    fetchBooks();
    fetchGenres();
  }, [search, selectedGenre, availability, currentPage]);

  const fetchBooks = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage,
        limit: 12
      });

      if (search) params.append('search', search);
      if (selectedGenre) params.append('genre', selectedGenre);
      if (availability) params.append('availability', availability);

      const response = await axios.get(`/books?${params}`);
      setBooks(response.data.books);
      setPagination(response.data.pagination);
    } catch (error) {
      setError('Failed to fetch books');
      console.error('Fetch books error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchGenres = async () => {
    try {
      const response = await axios.get('/books/meta/genres');
      setGenres(response.data.genres);
    } catch (error) {
      console.error('Fetch genres error:', error);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    fetchBooks();
  };

  const handleBorrowRequest = async (bookId) => {
    try {
      await axios.post('/borrow/request', { bookId });
      setSuccess('Borrow request submitted successfully!');
      fetchBooks(); // Refresh to update stock
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to submit borrow request');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleDeleteBook = async (bookId) => {
    if (window.confirm('Are you sure you want to delete this book?')) {
      try {
        await axios.delete(`/books/${bookId}`);
        setSuccess('Book deleted successfully!');
        fetchBooks();
        setTimeout(() => setSuccess(''), 3000);
      } catch (error) {
        setError('Failed to delete book');
        setTimeout(() => setError(''), 3000);
      }
    }
  };

  const renderPagination = () => {
    if (pagination.totalPages <= 1) return null;

    const items = [];
    for (let i = 1; i <= pagination.totalPages; i++) {
      items.push(
        <Pagination.Item
          key={i}
          active={i === currentPage}
          onClick={() => setCurrentPage(i)}
        >
          {i}
        </Pagination.Item>
      );
    }

    return (
      <div className="d-flex justify-content-center mt-4">
        <Pagination>
          <Pagination.Prev 
            disabled={!pagination.hasPrev}
            onClick={() => setCurrentPage(currentPage - 1)}
          />
          {items}
          <Pagination.Next 
            disabled={!pagination.hasNext}
            onClick={() => setCurrentPage(currentPage + 1)}
          />
        </Pagination>
      </div>
    );
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Book Library</h1>
        {isAdmin && (
          <Link to="/books/add">
            <Button variant="primary">
              <FaPlus className="me-2" />
              Add New Book
            </Button>
          </Link>
        )}
      </div>

      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

      {/* Filters */}
      <Card className="filter-section">
        <Card.Body>
          <Form onSubmit={handleSearch}>
            <Row>
              <Col md={4}>
                <InputGroup>
                  <Form.Control
                    type="text"
                    placeholder="Search by title or author..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <Button variant="outline-secondary" type="submit">
                    <FaSearch />
                  </Button>
                </InputGroup>
              </Col>
              <Col md={3}>
                <Form.Select
                  value={selectedGenre}
                  onChange={(e) => {
                    setSelectedGenre(e.target.value);
                    setCurrentPage(1);
                  }}
                >
                  <option value="">All Genres</option>
                  {genres.map(genre => (
                    <option key={genre} value={genre}>{genre}</option>
                  ))}
                </Form.Select>
              </Col>
              <Col md={3}>
                <Form.Select
                  value={availability}
                  onChange={(e) => {
                    setAvailability(e.target.value);
                    setCurrentPage(1);
                  }}
                >
                  <option value="">All Books</option>
                  <option value="available">Available</option>
                  <option value="unavailable">Out of Stock</option>
                </Form.Select>
              </Col>
              <Col md={2}>
                <Button 
                  variant="outline-secondary" 
                  onClick={() => {
                    setSearch('');
                    setSelectedGenre('');
                    setAvailability('');
                    setCurrentPage(1);
                  }}
                >
                  Clear
                </Button>
              </Col>
            </Row>
          </Form>
        </Card.Body>
      </Card>

      {/* Books Grid */}
      {loading ? (
        <div className="d-flex justify-content-center mt-5">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      ) : (
        <>
          <Row>
            {books.map(book => (
              <Col key={book.id} lg={3} md={4} sm={6} className="mb-4">
                <Card className="book-card h-100">
                  {book.coverImageUrl && (
                    <Card.Img 
                      variant="top" 
                      src={book.coverImageUrl} 
                      className="book-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  )}
                  <Card.Body className="d-flex flex-column">
                    <Card.Title className="h6">{book.title}</Card.Title>
                    <Card.Text className="text-muted small mb-2">
                      by {book.author}
                    </Card.Text>
                    <div className="mb-2">
                      <Badge bg="info" className="me-2">{book.genre}</Badge>
                      <Badge bg={book.stock > 0 ? 'success' : 'danger'}>
                        {book.stock > 0 ? `${book.stock} available` : 'Out of stock'}
                      </Badge>
                    </div>
                    {book.description && (
                      <Card.Text className="small text-muted flex-grow-1">
                        {book.description.length > 100 
                          ? `${book.description.substring(0, 100)}...`
                          : book.description
                        }
                      </Card.Text>
                    )}
                    <div className="mt-auto">
                      {isAdmin ? (
                        <div className="d-flex gap-2">
                          <Link to={`/books/edit/${book.id}`} className="btn btn-outline-primary btn-sm flex-fill">
                            <FaEdit className="me-1" />
                            Edit
                          </Link>
                          <Button 
                            variant="outline-danger" 
                            size="sm"
                            onClick={() => handleDeleteBook(book.id)}
                          >
                            <FaTrash />
                          </Button>
                        </div>
                      ) : (
                        <Button 
                          variant="primary" 
                          size="sm" 
                          className="w-100"
                          disabled={book.stock === 0}
                          onClick={() => handleBorrowRequest(book.id)}
                        >
                          <FaBookOpen className="me-1" />
                          {book.stock > 0 ? 'Request to Borrow' : 'Out of Stock'}
                        </Button>
                      )}
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>

          {books.length === 0 && (
            <div className="text-center mt-5">
              <FaBookOpen size={48} className="text-muted mb-3" />
              <h4 className="text-muted">No books found</h4>
              <p className="text-muted">Try adjusting your search criteria</p>
            </div>
          )}

          {renderPagination()}
        </>
      )}
    </div>
  );
};

export default BookList;