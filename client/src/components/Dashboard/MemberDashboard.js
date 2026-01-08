import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Table, Badge, Alert, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FaBook, FaClock, FaExclamationTriangle, FaEye } from 'react-icons/fa';

const MemberDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get('/dashboard/member');
      setDashboardData(response.data);
    } catch (error) {
      setError('Failed to load dashboard data');
      console.error('Dashboard error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      pending: 'warning',
      approved: 'success',
      rejected: 'danger',
      returned: 'info'
    };
    return <Badge bg={variants[status] || 'secondary'}>{status}</Badge>;
  };

  const isOverdue = (dueDate) => {
    return new Date(dueDate) < new Date();
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center mt-5">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return <Alert variant="danger">{error}</Alert>;
  }

  const { currentBorrows, borrowHistory, overdueBooks, suggestedBooks, stats } = dashboardData;

  return (
    <div>
      <h1 className="mb-4">My Dashboard</h1>
      
      {/* Statistics Cards */}
      <Row className="mb-4">
        <Col md={4} className="mb-3">
          <Card className="dashboard-card h-100">
            <Card.Body className="text-center">
              <FaBook className="stat-icon text-primary mb-2" />
              <h3 className="mb-1">{stats.currentlyBorrowed}</h3>
              <p className="text-muted mb-0">Currently Borrowed</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4} className="mb-3">
          <Card className="dashboard-card h-100">
            <Card.Body className="text-center">
              <FaClock className="stat-icon text-info mb-2" />
              <h3 className="mb-1">{stats.totalBorrowed}</h3>
              <p className="text-muted mb-0">Total Borrowed</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4} className="mb-3">
          <Card className="dashboard-card h-100">
            <Card.Body className="text-center">
              <FaExclamationTriangle className="stat-icon text-warning mb-2" />
              <h3 className="mb-1">{stats.overdue}</h3>
              <p className="text-muted mb-0">Overdue Books</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Overdue Alert */}
      {overdueBooks.length > 0 && (
        <Alert variant="danger" className="mb-4">
          <FaExclamationTriangle className="me-2" />
          You have {overdueBooks.length} overdue book(s). Please return them as soon as possible.
        </Alert>
      )}

      <Row>
        {/* Current Borrows */}
        <Col lg={8} className="mb-4">
          <Card className="dashboard-card">
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Currently Borrowed Books</h5>
              <Link to="/my-requests">
                <Button variant="outline-primary" size="sm">
                  <FaEye className="me-1" />
                  View All
                </Button>
              </Link>
            </Card.Header>
            <Card.Body>
              {currentBorrows.length > 0 ? (
                <Table responsive hover>
                  <thead>
                    <tr>
                      <th>Book</th>
                      <th>Author</th>
                      <th>Due Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentBorrows.map((borrow) => (
                      <tr key={borrow.id} className={isOverdue(borrow.dueDate) ? 'table-danger' : ''}>
                        <td>{borrow.book.title}</td>
                        <td>{borrow.book.author}</td>
                        <td>
                          {new Date(borrow.dueDate).toLocaleDateString()}
                          {isOverdue(borrow.dueDate) && (
                            <Badge bg="danger" className="ms-2">Overdue</Badge>
                          )}
                        </td>
                        <td>{getStatusBadge(borrow.status)}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <p className="text-muted text-center">No books currently borrowed</p>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Suggested Books */}
        <Col lg={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Header className="d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Suggested Books</h5>
              <Link to="/books">
                <Button variant="outline-primary" size="sm">
                  <FaEye className="me-1" />
                  Browse All
                </Button>
              </Link>
            </Card.Header>
            <Card.Body>
              {suggestedBooks.length > 0 ? (
                <div>
                  {suggestedBooks.slice(0, 5).map((book) => (
                    <div key={book.id} className="mb-3 p-2 bg-light rounded">
                      <strong>{book.title}</strong>
                      <br />
                      <small className="text-muted">by {book.author}</small>
                      <br />
                      <Badge bg="info" className="mt-1">{book.genre}</Badge>
                      {book.stock > 0 && (
                        <Badge bg="success" className="ms-1">Available</Badge>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted text-center">No suggestions available</p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Recent History */}
      <Row>
        <Col className="mb-4">
          <Card className="dashboard-card">
            <Card.Header>
              <h5 className="mb-0">Recent Borrow History</h5>
            </Card.Header>
            <Card.Body>
              {borrowHistory.length > 0 ? (
                <Table responsive hover>
                  <thead>
                    <tr>
                      <th>Book</th>
                      <th>Author</th>
                      <th>Request Date</th>
                      <th>Status</th>
                      <th>Return Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {borrowHistory.slice(0, 5).map((history) => (
                      <tr key={history.id}>
                        <td>{history.book.title}</td>
                        <td>{history.book.author}</td>
                        <td>{new Date(history.requestDate).toLocaleDateString()}</td>
                        <td>{getStatusBadge(history.status)}</td>
                        <td>
                          {history.returnDate 
                            ? new Date(history.returnDate).toLocaleDateString()
                            : '-'
                          }
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <p className="text-muted text-center">No borrow history</p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default MemberDashboard;