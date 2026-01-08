import React, { useState, useEffect } from 'react';
import { Table, Badge, Button, Modal, Form, Alert, Card, Row, Col, Pagination } from 'react-bootstrap';
import axios from 'axios';
import { FaCheck, FaTimes, FaUndo, FaEye } from 'react-icons/fa';

const BorrowRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [pagination, setPagination] = useState({});
  
  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [modalAction, setModalAction] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [dueDate, setDueDate] = useState('');
  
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

      const response = await axios.get(`/borrow/all-requests?${params}`);
      setRequests(response.data.requests);
      setPagination(response.data.pagination);
    } catch (error) {
      setError('Failed to fetch borrow requests');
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
    return <Badge bg={variants[status] || 'secondary'}>{status}</Badge>;
  };

  const handleAction = (request, action) => {
    setSelectedRequest(request);
    setModalAction(action);
    setAdminNotes('');
    
    // Set default due date (14 days from now) for approval
    if (action === 'approve') {
      const defaultDue = new Date();
      defaultDue.setDate(defaultDue.getDate() + 14);
      setDueDate(defaultDue.toISOString().split('T')[0]);
    } else {
      setDueDate('');
    }
    
    setShowModal(true);
  };

  const handleSubmitAction = async () => {
    try {
      setError('');
      setSuccess('');

      if (modalAction === 'return') {
        await axios.put(`/borrow/request/${selectedRequest.id}/return`, {
          adminNotes
        });
        setSuccess('Book returned successfully!');
      } else {
        await axios.put(`/borrow/request/${selectedRequest.id}/status`, {
          status: modalAction === 'approve' ? 'approved' : 'rejected',
          adminNotes,
          dueDate: modalAction === 'approve' ? dueDate : undefined
        });
        setSuccess(`Request ${modalAction === 'approve' ? 'approved' : 'rejected'} successfully!`);
      }

      setShowModal(false);
      fetchRequests();
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to process request');
      setTimeout(() => setError(''), 3000);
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
      <h1 className="mb-4">Borrow Requests Management</h1>

      {error && <Alert variant="danger">{error}</Alert>}
      {success && <Alert variant="success">{success}</Alert>}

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
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                  <option value="returned">Returned</option>
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={8} className="d-flex align-items-end">
              <Button 
                variant="outline-secondary"
                onClick={() => {
                  setStatusFilter('');
                  setCurrentPage(1);
                }}
              >
                Clear Filter
              </Button>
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
                    <th>User</th>
                    <th>Book</th>
                    <th>Request Date</th>
                    <th>Status</th>
                    <th>Due Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map((request) => (
                    <tr key={request.id}>
                      <td>
                        <div>
                          <strong>{request.user.firstName} {request.user.lastName}</strong>
                          <br />
                          <small className="text-muted">@{request.user.username}</small>
                        </div>
                      </td>
                      <td>
                        <div>
                          <strong>{request.book.title}</strong>
                          <br />
                          <small className="text-muted">by {request.book.author}</small>
                        </div>
                      </td>
                      <td>{new Date(request.requestDate).toLocaleDateString()}</td>
                      <td>{getStatusBadge(request.status)}</td>
                      <td>
                        {request.dueDate 
                          ? new Date(request.dueDate).toLocaleDateString()
                          : '-'
                        }
                      </td>
                      <td>
                        <div className="d-flex gap-1">
                          {request.status === 'pending' && (
                            <>
                              <Button
                                variant="success"
                                size="sm"
                                onClick={() => handleAction(request, 'approve')}
                                title="Approve"
                              >
                                <FaCheck />
                              </Button>
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => handleAction(request, 'reject')}
                                title="Reject"
                              >
                                <FaTimes />
                              </Button>
                            </>
                          )}
                          {request.status === 'approved' && (
                            <Button
                              variant="info"
                              size="sm"
                              onClick={() => handleAction(request, 'return')}
                              title="Mark as Returned"
                            >
                              <FaUndo />
                            </Button>
                          )}
                          <Button
                            variant="outline-secondary"
                            size="sm"
                            onClick={() => {
                              setSelectedRequest(request);
                              setModalAction('view');
                              setShowModal(true);
                            }}
                            title="View Details"
                          >
                            <FaEye />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>

              {requests.length === 0 && (
                <div className="text-center py-4">
                  <p className="text-muted">No borrow requests found</p>
                </div>
              )}
            </div>
          )}
        </Card.Body>
      </Card>

      {renderPagination()}

      {/* Action Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            {modalAction === 'approve' && 'Approve Request'}
            {modalAction === 'reject' && 'Reject Request'}
            {modalAction === 'return' && 'Mark as Returned'}
            {modalAction === 'view' && 'Request Details'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedRequest && (
            <div>
              <p><strong>User:</strong> {selectedRequest.user.firstName} {selectedRequest.user.lastName}</p>
              <p><strong>Book:</strong> {selectedRequest.book.title}</p>
              <p><strong>Author:</strong> {selectedRequest.book.author}</p>
              <p><strong>Request Date:</strong> {new Date(selectedRequest.requestDate).toLocaleDateString()}</p>
              <p><strong>Status:</strong> {getStatusBadge(selectedRequest.status)}</p>
              
              {selectedRequest.dueDate && (
                <p><strong>Due Date:</strong> {new Date(selectedRequest.dueDate).toLocaleDateString()}</p>
              )}
              
              {selectedRequest.returnDate && (
                <p><strong>Return Date:</strong> {new Date(selectedRequest.returnDate).toLocaleDateString()}</p>
              )}

              {selectedRequest.adminNotes && (
                <div>
                  <strong>Admin Notes:</strong>
                  <p className="bg-light p-2 rounded">{selectedRequest.adminNotes}</p>
                </div>
              )}

              {modalAction !== 'view' && (
                <>
                  {modalAction === 'approve' && (
                    <Form.Group className="mb-3">
                      <Form.Label>Due Date</Form.Label>
                      <Form.Control
                        type="date"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        required
                      />
                    </Form.Group>
                  )}
                  
                  <Form.Group>
                    <Form.Label>Admin Notes</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      placeholder="Add any notes (optional)"
                    />
                  </Form.Group>
                </>
              )}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            {modalAction === 'view' ? 'Close' : 'Cancel'}
          </Button>
          {modalAction !== 'view' && (
            <Button 
              variant={modalAction === 'approve' ? 'success' : modalAction === 'reject' ? 'danger' : 'info'}
              onClick={handleSubmitAction}
            >
              {modalAction === 'approve' && 'Approve Request'}
              {modalAction === 'reject' && 'Reject Request'}
              {modalAction === 'return' && 'Mark as Returned'}
            </Button>
          )}
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default BorrowRequests;