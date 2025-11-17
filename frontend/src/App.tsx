import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import RoomsPage from './pages/RoomsPage';
import BookingPage from './pages/BookingPage';
import AdminPage from './pages/AdminPage';

function Navigation() {
  const location = useLocation();

  return (
    <nav className="nav">
      <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
        Rooms
      </Link>
      <Link to="/book" className={location.pathname === '/book' ? 'active' : ''}>
        Book Room
      </Link>
      <Link to="/admin" className={location.pathname === '/admin' ? 'active' : ''}>
        Admin
      </Link>
    </nav>
  );
}

function App() {
  return (
    <Router>
      <div className="container">
        <div className="header">
          <h1>Workspace Booking System</h1>
          <Navigation />
        </div>
        <Routes>
          <Route path="/" element={<RoomsPage />} />
          <Route path="/book" element={<BookingPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
