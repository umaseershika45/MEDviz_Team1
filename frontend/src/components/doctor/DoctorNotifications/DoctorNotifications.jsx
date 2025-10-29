import React, { useState, useEffect } from 'react';
import { FaBell, FaCalendarAlt, FaUser, FaFileAlt, FaExclamationCircle } from 'react-icons/fa';
import './DoctorNotifications.css';
import doctorService from '../../../services/doctorService';

const DoctorNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const userData = JSON.parse(localStorage.getItem('user'));
      if (userData) {
        const doctorId = userData._id || userData.id;
        const response = await doctorService.getNotifications(doctorId);
        setNotifications(response.notifications || []);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error.message);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const formatTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    const intervals = {
      year: 31536000,
      month: 2592000,
      week: 604800,
      day: 86400,
      hour: 3600,
      minute: 60
    };

    for (const [name, secondsInInterval] of Object.entries(intervals)) {
      const interval = Math.floor(seconds / secondsInInterval);
      if (interval >= 1) {
        return `${interval} ${name}${interval > 1 ? 's' : ''} ago`;
      }
    }
    return 'Just now';
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await doctorService.markNotificationAsRead(notificationId);
      // Refresh notifications
      fetchNotifications();
    } catch (error) {
      console.error('Error marking notification as read:', error.message);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading notifications...</p>
      </div>
    );
  }

  return (
    <div className="doctor-notifications">
      <h1>Notifications</h1>
      <div className="notifications-container">
        {notifications.length > 0 ? (
          notifications.map(notification => (
            <div
              key={notification._id}
              className={`notification-item ${!notification.is_read ? 'unread' : ''}`}
              onClick={() => handleMarkAsRead(notification._id)}
              style={{ cursor: 'pointer' }}
            >
              <FaBell className="notification-icon" />
              <div className="notification-content">
                <p>{notification.message}</p>
                <span className="notification-time">{formatTimeAgo(notification.created_at)}</span>
                {notification.patient_name && (
                  <span className="notification-sender"> • From: {notification.patient_name}</span>
                )}
              </div>
              {!notification.is_read && <div className="unread-dot"></div>}
            </div>
          ))
        ) : (
          <div className="empty-state">
            <FaBell style={{ fontSize: '48px', color: '#ccc' }} />
            <p>No notifications yet</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DoctorNotifications;