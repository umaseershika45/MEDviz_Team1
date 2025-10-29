import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  FaHome,
  FaUsers,
  FaCalendarCheck,
  FaTasks,
  FaBell,
  FaUser,
  FaCog,
  FaBars,
  FaTimes,
  FaSignOutAlt
} from 'react-icons/fa';
import './DoctorNavbar.css';
import doctorService from '../../../services/doctorService';

const DoctorNavbar = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);
  const [doctorData, setDoctorData] = useState({
    name: 'Dr. Doctor',
    specialty: 'Medical Specialist',
    profilePic: '',
    id: null
  });
  const location = useLocation();
  const navigate = useNavigate();

  // Default avatar as data URI (simple user icon)
  const DEFAULT_AVATAR = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIyMCIgY3k9IjIwIiByPSIyMCIgZmlsbD0iIzY2N2VlYSIvPjxwYXRoIGQ9Ik0yMCAxOGM0IDAgNi0yIDYtNXMtMi02LTYtNi02IDMtNiA2IDIgNSA2IDV6bS04IDEyYzAtNCA0LTggOC04czggNCA4IDh6IiBmaWxsPSIjZmZmIi8+PC9zdmc+';

  useEffect(() => {
    // Get doctor data from localStorage
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    if (userData) {
      setDoctorData({
        name: `Dr. ${userData.full_name || 'Doctor'}`,
        specialty: userData.specialization || 'Medical Specialist',
        profilePic: userData.profile_picture || DEFAULT_AVATAR,
        id: userData._id || userData.id
      });

      // Fetch notification count
      if (userData._id || userData.id) {
        fetchNotificationCount(userData._id || userData.id);
      }
    }
  }, []);

  // Refresh notification count every minute
  useEffect(() => {
    const interval = setInterval(() => {
      if (doctorData.id) {
        fetchNotificationCount(doctorData.id);
      }
    }, 60000); // 60 seconds

    return () => clearInterval(interval);
  }, [doctorData.id]);

  const fetchNotificationCount = async (doctorId) => {
    try {
      const response = await doctorService.getUnreadNotificationCount(doctorId);
      setNotificationCount(response.count || 0);
    } catch (error) {
      console.error('Error fetching notifications:', error.message);
      // Set to 0 on error instead of leaving it undefined
      setNotificationCount(0);
    }
  };

  const handleLogout = () => {
    // Clear auth tokens/session
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userData');
    navigate('/login');
  };

  const navItems = [
    { path: '/doctor/home', label: 'Home', icon: FaHome },
    { path: '/doctor/patients', label: 'Patients', icon: FaUsers },
    { path: '/doctor/appointments', label: 'Appointments', icon: FaCalendarCheck },
    { path: '/doctor/pending-tasks', label: 'Pending Tasks', icon: FaTasks },
    { path: '/doctor/notifications', label: 'Notifications', icon: FaBell },
    { path: '/doctor/profile', label: 'Profile', icon: FaUser },
    { path: '/doctor/settings', label: 'Settings', icon: FaCog }
  ];

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <>
      {/* Top Navigation Bar */}
      <nav className="doctor-navbar">
        <div className="navbar-container">
          <div className="navbar-left">
            <button className="menu-toggle" onClick={toggleSidebar}>
              <FaBars />
            </button>
            <div className="brand">
              <h2>MedViz Doctor Portal</h2>
            </div>
          </div>

          <div className="navbar-right">
            <div className="notification-wrapper">
              <Link to="/doctor/notifications" className="notification-btn">
                <FaBell />
                {notificationCount > 0 && (
                  <span className="notification-badge">{notificationCount}</span>
                )}
              </Link>
            </div>

            <div className="profile-dropdown">
              <div className="profile-trigger">
                {doctorData.profilePic ? (
                  <img
                    src={doctorData.profilePic}
                    alt="Profile"
                    className="profile-pic"
                    onError={(e) => {
                      // Prevent infinite loop by setting to null
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                ) : (
                  <div className="profile-pic-fallback" style={{
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontWeight: 'bold',
                    fontSize: '16px'
                  }}>
                    {doctorData.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                  </div>
                )}
                <div className="profile-info">
                  <span className="doctor-name">{doctorData.name}</span>
                  <span className="doctor-specialty">{doctorData.specialty}</span>
                </div>
              </div>
            </div>

            <button className="logout-btn" onClick={handleLogout} title="Logout">
              <FaSignOutAlt />
            </button>
          </div>
        </div>
      </nav>

      {/* Sidebar Navigation */}
      <aside className={`doctor-sidebar ${isSidebarOpen ? 'active' : ''}`}>
        <div className="sidebar-header">
          <button className="close-sidebar" onClick={toggleSidebar}>
            <FaTimes />
          </button>
        </div>

        <div className="sidebar-content">
          <ul className="sidebar-nav">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`sidebar-link ${isActive ? 'active' : ''}`}
                    onClick={() => setIsSidebarOpen(false)}
                  >
                    <Icon className="nav-icon" />
                    <span className="nav-label">{item.label}</span>
                    {item.label === 'Notifications' && notificationCount > 0 && (
                      <span className="nav-badge">{notificationCount}</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="sidebar-footer">
          <div className="doctor-card">
            {doctorData.profilePic ? (
              <img
                src={doctorData.profilePic}
                alt="Doctor"
                className="doctor-avatar"
                onError={(e) => {
                  // Prevent infinite loop by replacing with initials
                  e.target.style.display = 'none';
                }}
              />
            ) : (
              <div className="doctor-avatar" style={{
                width: '50px',
                height: '50px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 'bold',
                fontSize: '20px'
              }}>
                {doctorData.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
              </div>
            )}
            <div className="doctor-details">
              <h4>{doctorData.name}</h4>
              <p>{doctorData.specialty}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {isSidebarOpen && (
        <div className="sidebar-overlay" onClick={toggleSidebar}></div>
      )}
    </>
  );
};

export default DoctorNavbar;