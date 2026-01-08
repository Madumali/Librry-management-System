import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Table, Badge, Alert } from 'react-bootstrap';
import axios from 'axios';
import { FaUsers, FaBook, FaClipboardList, FaExclamationTriangle } from 'react-icons/fa';

const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get('/dashboard/admin');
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

  const { stats, recentRequests, lowStockBooks } = dashboardData;

  return (
    <div>
      <h1 className="mb-4">Admin Dashboard</h1>
      
      {/* Statistics Cards */}
      <Row className="mb-4">
        <Col md={3} className="mb-3">
          <Card className="dashboard-card h-100">
            <Card.Body className="text-center">
              <FaUsers className="stat-icon text-primary mb-2" />
              <h3 className="mb-1">{stats.totalUsers}</h3>
              <p className="text-muted mb-0">Total Users</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="dashboard-card h-100">
            <Card.Body className="text-center">
              <FaBook className="stat-icon text-success mb-2" />
              <h3 className="mb-1">{stats.totalBooks}</h3>
              <p className="text-muted mb-0">Total Books</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="dashboard-card h-100">
            <Card.Body className="text-center">
              <FaClipboardList className="stat-icon text-info mb-2" />
              <h3 className="mb-1">{stats.currentlyBorrowed}</h3>
              <p className="text-muted mb-0">Currently Borrowed</p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3} className="mb-3">
          <Card className="dashboard-card h-100">
            <Card.Body className="text-center">
              <FaExclamationTriangle className="stat-icon text-warning mb-2" />
              <h3 className="mb-1">{stats.pendingRequests}</h3>
              <p className="text-muted mb-0">Pending Requests</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        {/* Recent Requests */}
        <Col lg={8} className="mb-4">
          <Card className="dashboard-card">
            <Card.Header>
              <h5 className="mb-0">Recent Borrow Requests</h5>
            </Card.Header>
            <Card.Body>
              {recentRequests.length > 0 ? (
                <Table responsive hover>
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Book</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentRequests.map((request) => (
                      <tr key={request.id}>
                        <td>
                          {request.user.firstName} {request.user.lastName}
                        </td>
                        <td>{request.book.title}</td>
                        <td>{getStatusBadge(request.status)}</td>
                        <td>
                          {new Date(request.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <p className="text-muted text-center">No recent requests</p>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Low Stock Books */}
        <Col lg={4} className="mb-4">
          <Card className="dashboard-card">
            <Card.Header>
              <h5 className="mb-0">Low Stock Alert</h5>
            </Card.Header>
            <Card.Body>
              {lowStockBooks.length > 0 ? (
                <div>
                  {lowStockBooks.map((book) => (
                    <div key={book.id} className="d-flex justify-content-between align-items-center mb-2 p-2 bg-light rounded">
                      <div>
                        <strong>{book.title}</strong>
                        <br />
                        <small className="text-muted">{book.author}</small>
                      </div>
                      <Badge bg={book.stock === 0 ? 'danger' : 'warning'}>
                        {book.stock} left
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted text-center">All books well stocked</p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Additional Stats */}
      <Row>
        <Col md={6} className="mb-4">
          <Card className="dashboard-card">
            <Card.Body>
              <h6>System Overview</h6>
              <div className="d-flex justify-content-between mb-2">
                <span>Total Members:</span>
                <strong>{stats.totalMembers}</strong>
              </div>
              <div className="d-flex justify-content-between mb-2">
                <span>Total Requests:</span>
                <strong>{stats.totalBorrowRequests}</strong>
              </div>
              <div className="d-flex justify-content-between">
                <span>Overdue Books:</span>
                <strong className="text-danger">{stats.overdueBooks}</strong>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default AdminDashboard;