import React, { useState, useEffect, useRef } from 'react';
import './Header.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faBell, 
  faUser, 
  faCog, 
  faSignOutAlt, 
  faCalendarAlt,
  faTimes 
} from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [avatarDropdownOpen, setAvatarDropdownOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('Home');
  const [notificationCount, setNotificationCount] = useState(3);
  
  const avatarRef = useRef(null);
  const navigate = useNavigate();

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (avatarRef.current && !avatarRef.current.contains(event.target)) {
        setAvatarDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Prevent body scroll when menu open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : 'unset';
    return () => { document.body.style.overflow = 'unset'; };
  }, [menuOpen]);

  // Close menus with Escape key
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setAvatarDropdownOpen(false);
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  const handleHamburgerClick = () => setMenuOpen(!menuOpen);

  const handleNavClick = (navItem) => {
    setActiveNav(navItem);
    setMenuOpen(false);
    if (navItem === 'Home') navigate('/patient/dashboard');
    if (navItem === 'Chatbot') navigate('/patient/chatbot');
    if (navItem === 'Book Appointments') navigate('/patient/appointments');
  };

  const handleAvatarClick = (event) => {
    event.preventDefault();
    setAvatarDropdownOpen(!avatarDropdownOpen);
  };

  const handleNotificationClick = () => {
    console.log('Opening notifications');
    setNotificationCount(0);
  };

  const handleDropdownItemClick = (action) => {
    setAvatarDropdownOpen(false);
    switch (action) {
      case 'profile':
        navigate('/patient/profile');
        break;
      case 'reports':
        navigate('/patient/reports');
        break;
      case 'settings':
        navigate('/patient/settings');
        break;
      case 'logout':
        handleLogout();
        break;
      default:
        break;
    }
  };

  const handleLogout = () => {
    const confirmLogout = window.confirm('Are you sure you want to logout?');
    if (confirmLogout) {
      localStorage.clear();
      sessionStorage.clear();
      alert('You have been logged out successfully!');
      navigate('/login');
    }
  };

  return (
    <>
      <header className="header" role="banner">
        <div className="logo" onClick={() => handleNavClick('Home')}>
          <span className="sr-only">MEDviz - Healthcare Platform</span>
          MEDviz
        </div>

        <div className="header-right">
          {/* Desktop Navigation */}
          <nav className="nav" role="navigation" aria-label="Main navigation">
            <a 
              href="#" 
              className={`nav-link ${activeNav === 'Home' ? 'active' : ''}`}
              onClick={() => handleNavClick('Home')}
            >
              Home
            </a>
            <a 
              href="#" 
              className={`nav-link ${activeNav === 'Chatbot' ? 'active' : ''}`}
              onClick={() => handleNavClick('Chatbot')}
            >
              Chatbot
            </a>
            <a 
              href="#" 
              className={`nav-link ${activeNav === 'Book Appointments' ? 'active' : ''}`}
              onClick={() => handleNavClick('Book Appointments')}
            >
              Book Appointments
            </a>
          </nav>

          {/* Notification Bell - Between Nav and Profile */}
          <button
            className="notification-bell"
            onClick={handleNotificationClick}
          >
            <FontAwesomeIcon icon={faBell} color="#fff" size="lg" />
            {notificationCount > 0 && (
              <span className="notification-badge">
                {notificationCount > 9 ? '9+' : notificationCount}
              </span>
            )}
          </button>

          {/* Desktop Header Icons */}
          <div className="header-icons">
            <div className="avatar" ref={avatarRef} onClick={handleAvatarClick}>
              <FontAwesomeIcon icon={faUser} color="#2d5a8a" size="sm" />
              <div className={`avatar-dropdown ${avatarDropdownOpen ? 'show' : ''}`}>
                <a href="#" className="dropdown-item" onClick={() => handleDropdownItemClick('profile')}>
                  <FontAwesomeIcon icon={faUser} /> Profile
                </a>
                <a href="#" className="dropdown-item" onClick={() => handleDropdownItemClick('reports')}>
                  <FontAwesomeIcon icon={faCalendarAlt} /> Reports
                </a>
                <a href="#" className="dropdown-item" onClick={() => handleDropdownItemClick('settings')}>
                  <FontAwesomeIcon icon={faCog} /> Settings
                </a>
                <a href="#" className="dropdown-item" onClick={() => handleDropdownItemClick('logout')}>
                  <FontAwesomeIcon icon={faSignOutAlt} /> Logout
                </a>
              </div>
            </div>
          </div>

          {/* Mobile Hamburger */}
          <div className="header-actions">
            <button 
              className="hamburger" 
              onClick={handleHamburgerClick}
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
            >
              <span style={{ transform: menuOpen ? 'rotate(45deg) translate(6px, 6px)' : 'none' }}></span>
              <span style={{ opacity: menuOpen ? 0 : 1 }}></span>
              <span style={{ transform: menuOpen ? 'rotate(-45deg) translate(7px, -7px)' : 'none' }}></span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation */}
      <div className={`mobile-nav${menuOpen ? ' open' : ''}`}>
        <button className="close-button" onClick={() => setMenuOpen(false)}>
          <FontAwesomeIcon icon={faTimes} />
        </button>
        <a href="#" className={`nav-link ${activeNav === 'Home' ? 'active' : ''}`} onClick={() => handleNavClick('Home')}>Home</a>
        <a href="#" className={`nav-link ${activeNav === 'Chatbot' ? 'active' : ''}`} onClick={() => handleNavClick('Chatbot')}>Chatbot</a>
        <a href="#" className={`nav-link ${activeNav === 'Book Appointments' ? 'active' : ''}`} onClick={() => handleNavClick('Book Appointments')}>Book Appointments</a>

        <div className="mobile-header-icons">
          <button className="notification" onClick={handleNotificationClick}>
            <FontAwesomeIcon icon={faBell} color="#fff" size="lg" />
            {notificationCount > 0 && (
              <span className="notification-badge">
                {notificationCount > 9 ? '9+' : notificationCount}
              </span>
            )}
          </button>
          <div className="avatar" onClick={() => handleDropdownItemClick('profile')}>
            <FontAwesomeIcon icon={faUser} color="#10294a" size="sm" />
          </div>
        </div>
      </div>

      {menuOpen && <div className="mobile-nav-backdrop" onClick={() => setMenuOpen(false)} />}
    </>
  );
}

export default Header;
