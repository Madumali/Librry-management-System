import React, { useState, useEffect } from 'react';
import { Table, Badge, Alert, Card, Form, Row, Col, Pagination } from 'react-bootstrap';
import axios from 'axios';
import { FaBook, FaClock, FaCheckCircle, FaTimesCircle } from 'react-icons/fa';

const UserRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({});
  
  // Filters
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetchRequests();
  }, [statusFilter, currentPage]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: currentPage,
        limit: 10
      });

      if (statusFilter) params.append('status', statusFilter);

      const response = await axios.get(`/borrow/my-requests?${params}`);
      setRequests(response.data.requests);
      setPagination(response.data.pagination);
    } catch (error) {
      setError('Failed to fetch your requests');
      console.error('Fetch requests error:', error);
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
    
    const icons = {
      pending: <FaClock className="me-1" />,
      approved: <FaCheckCircle className="me-1" />,
      rejected: <FaTimesCircle className="me-1" />,
      returned: <FaBook className="me-1" />
    };

    return (
      <Badge bg={variants[status] || 'secondary'}>
        {icons[status]}
        {status}
      </Badge>
    );
  };

  const isOverdue = (dueDate) => {
    return new Date(dueDate) < new Date();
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
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
          />
          {items}
          <Pagination.Next 
            disabled={currentPage === pagination.totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
          />
        </Pagination>
      </div>
    );
  };

  return (
    <div>
      <h1 className="mb-4">My Borrow Requests</h1>

      {error && <Alert variant="danger">{error}</Alert>}

      {/* Filters */}
      <Card className="mb-4">
        <Card.Body>
          <Row>
            <Col md={4}>
              <Form.Group>
                <Form.Label>Filter by Status</Form.Label>
                <Form.Select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                >
                  <option value="">All Requests</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved (Borrowed)</option>
                  <option value="rejected">Rejected</option>
                  <option value="returned">Returned</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={8} className="d-flex align-items-end">
              <div className="text-muted">
                <small>
                  <strong>Tip:</strong> Pending requests are awaiting admin approval. 
                  Approved requests mean you have the book and need to return it by the due date.
                </small>
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Requests Table */}
      <Card>
        <Card.Body>
          {loading ? (
            <div className="d-flex justify-content-center">
              <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
            </div>
          ) : (
            <div className="table-responsive">
              <Table hover>
                <thead>
                  <tr>
                    <th>Book</th>
                    <th>Request Date</th>
                    <th>Status</th>
                    <th>Due Date</th>
                    <th>Return Date</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((request) => (
                    <tr 
                      key={request.id}
                      className={
                        request.status === 'approved' && request.dueDate && isOverdue(request.dueDate)
                          ? 'table-danger'
                          : ''
                      }
                    >
                      <td>
                        <div>
                          <strong>{request.book.title}</strong>
                          <br />
                          <small className="text-muted">by {request.book.author}</small>
                          <br />
                          <Badge bg="info" className="mt-1">{request.book.genre}</Badge>
                        </div>
                      </td>
                      <td>{new Date(request.requestDate).toLocaleDateString()}</td>
                      <td>
                        {getStatusBadge(request.status)}
                        {request.status === 'approved' && request.dueDate && isOverdue(request.dueDate) && (
                          <div className="mt-1">
                            <Badge bg="danger">Overdue</Badge>
                          </div>
                        )}
                      </td>
                      <td>
                        {request.dueDate ? (
                          <div>
                            {new Date(request.dueDate).toLocaleDateString()}
                            {request.status === 'approved' && isOverdue(request.dueDate) && (
                              <div className="text-danger small">
                                <strong>Please return ASAP!</strong>
                              </div>
                            )}
                          </div>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td>
                        {request.returnDate 
                          ? new Date(request.returnDate).toLocaleDateString()
                          : '-'
                        }
                      </td>
                      <td>
                        {request.adminNotes ? (
                          <small className="text-muted">{request.adminNotes}</small>
                        ) : (
                          '-'
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>

              {requests.length === 0 && (
                <div className="text-center py-4">
                  <FaBook size={48} className="text-muted mb-3" />
                  <h5 className="text-muted">No borrow requests found</h5>
                  <p className="text-muted">
                    {statusFilter 
                      ? `No ${statusFilter} requests found. Try changing the filter.`
                      : "You haven't made any borrow requests yet. Browse books to get started!"
                    }
                  </p>
                </div>
              )}
            </div>
          )}
        </Card.Body>
      </Card>

      {renderPagination()}

      {/* Status Legend */}
      <Card className="mt-4">
        <Card.Header>
          <h6 className="mb-0">Status Guide</h6>
        </Card.Header>
        <Card.Body>
          <Row>
            <Col md={3} className="mb-2">
              <Badge bg="warning" className="me-2">
                <FaClock className="me-1" />
                Pending
              </Badge>
              <small className="text-muted">Awaiting admin approval</small>
            </Col>
            <Col md={3} className="mb-2">
              <Badge bg="success" className="me-2">
                <FaCheckCircle className="me-1" />
                Approved
              </Badge>
              <small className="text-muted">Book borrowed, return by due date</small>
            </Col>
            <Col md={3} className="mb-2">
              <Badge bg="danger" className="me-2">
                <FaTimesCircle className="me-1" />
                Rejected
              </Badge>
              <small className="text-muted">Request was declined</small>
            </Col>
            <Col md={3} className="mb-2">
              <Badge bg="info" className="me-2">
                <FaBook className="me-1" />
                Returned
              </Badge>
              <small className="text-muted">Book successfully returned</small>
            </Col>
          </Row>
        </Card.Body>
      </Card>
    </div>
  );
};

export default UserRequests;