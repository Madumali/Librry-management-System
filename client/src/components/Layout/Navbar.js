import React from 'react';
import { Navbar as BootstrapNavbar, Nav, NavDropdown, Container } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';
import { useAuth } from '../../contexts/AuthContext';
import { FaBook, FaUser, FaSignOutAlt, FaTachometerAlt, FaBookOpen, FaClipboardList } from 'react-icons/fa';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <BootstrapNavbar bg="white" expand="lg" className="shadow-sm">
      <Container fluid>
        <LinkContainer to="/dashboard">
          <BootstrapNavbar.Brand>
            <FaBook className="me-2" />
            Library Management
          </BootstrapNavbar.Brand>
        </LinkContainer>
        
        <BootstrapNavbar.Toggle aria-controls="basic-navbar-nav" />
        <BootstrapNavbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <LinkContainer to="/dashboard">
              <Nav.Link>
                <FaTachometerAlt className="me-1" />
                Dashboard
              </Nav.Link>
            </LinkContainer>
            
            <LinkContainer to="/books">
              <Nav.Link>
                <FaBookOpen className="me-1" />
                Books
              </Nav.Link>
            </LinkContainer>

            {isAdmin && (
              <>
                <LinkContainer to="/books/add">
                  <Nav.Link>Add Book</Nav.Link>
                </LinkContainer>
                <LinkContainer to="/borrow-requests">
                  <Nav.Link>
                    <FaClipboardList className="me-1" />
                    Borrow Requests
                  </Nav.Link>
                </LinkContainer>
              </>
            )}

            {!isAdmin && (
              <LinkContainer to="/my-requests">
                <Nav.Link>
                  <FaClipboardList className="me-1" />
                  My Requests
                </Nav.Link>
              </LinkContainer>
            )}
          </Nav>

          <Nav>
            <NavDropdown 
              title={
                <>
                  <FaUser className="me-1" />
                  {user?.firstName} {user?.lastName}
                  <span className="badge bg-primary ms-2">{user?.role}</span>
                </>
              } 
              id="user-dropdown"
            >
              <NavDropdown.Item onClick={handleLogout}>
                <FaSignOutAlt className="me-2" />
                Logout
              </NavDropdown.Item>
            </NavDropdown>
          </Nav>
        </BootstrapNavbar.Collapse>
      </Container>
    </BootstrapNavbar>
  );
};

export default Navbar;