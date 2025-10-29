import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaCalendarAlt,
  FaUserMd,
  FaClipboardCheck,
  FaBell,
  FaChartLine,
  FaClock,
  FaCheckCircle,
  FaExclamationCircle
} from 'react-icons/fa';
import './DoctorHome.css';
import doctorService from '../../../services/doctorService';

const DoctorHome = () => {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState({
    upcomingAppointments: [],
    pendingApprovals: [],
    consultationMetrics: {
      total: 0,
      thisMonth: 0,
      today: 0,
      pendingApprovals: 0
    },
    notifications: []
  });
  const [loading, setLoading] = useState(true);
  const [doctorInfo, setDoctorInfo] = useState(null);

  useEffect(() => {
    // Get doctor info from localStorage
    const userData = JSON.parse(localStorage.getItem('user'));
    if (userData) {
      setDoctorInfo(userData);
      fetchDashboardData(userData._id || userData.id);
    }
  }, []);

  const fetchDashboardData = async (doctorId) => {
    try {
      setLoading(true);

      // Fetch all dashboard data from backend with individual error handling
      let metricsRes = { metrics: { totalConsultations: 0, monthConsultations: 0, todayAppointments: 0, pendingApprovals: 0 } };
      let upcomingRes = { appointments: [] };
      let pendingRes = { appointments: [] };
      let notificationsRes = { notifications: [] };

      try {
        metricsRes = await doctorService.getDashboardData(doctorId);
      } catch (err) {
        console.error('Error fetching metrics:', err.message);
      }

      try {
        upcomingRes = await doctorService.getUpcomingAppointments(doctorId);
      } catch (err) {
        console.error('Error fetching upcoming appointments:', err.message);
      }

      try {
        pendingRes = await doctorService.getAppointmentsByStatus(doctorId, 'pending');
      } catch (err) {
        console.error('Error fetching pending appointments:', err.message);
      }

      try {
        notificationsRes = await doctorService.getNotifications(doctorId);
      } catch (err) {
        console.error('Error fetching notifications:', err.message);
      }

      // Format upcoming appointments
      const formattedUpcoming = upcomingRes.appointments?.slice(0, 3).map(apt => ({
        id: apt._id,
        patientName: apt.patient_name,
        time: apt.appointment_time,
        date: new Date(apt.appointment_date).toLocaleDateString(),
        type: apt.service_type,
        status: apt.status
      })) || [];

      // Format pending approvals
      const formattedPending = pendingRes.appointments?.map(apt => ({
        id: apt._id,
        patientName: apt.patient_name,
        requestedDate: new Date(apt.appointment_date).toLocaleDateString(),
        requestedTime: apt.appointment_time,
        reason: apt.reason || 'No reason provided'
      })) || [];

      // Format notifications
      const formattedNotifications = notificationsRes.notifications?.slice(0, 3).map(notif => ({
        id: notif._id,
        message: notif.message,
        time: formatTimeAgo(new Date(notif.created_at)),
        type: notif.type,
        unread: !notif.is_read
      })) || [];

      setDashboardData({
        upcomingAppointments: formattedUpcoming,
        pendingApprovals: formattedPending,
        consultationMetrics: metricsRes.metrics || {
          totalConsultations: 0,
          monthConsultations: 0,
          todayAppointments: 0,
          pendingApprovals: 0
        },
        notifications: formattedNotifications
      });

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      // Always set loading to false
      setLoading(false);
    }
  };

  const formatTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - date) / 1000);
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

  const handleApproveAppointment = (appointmentId) => {
    // Navigate to appointments page where approval modal will open
    navigate('/doctor/appointments');
  };

  const handleRejectAppointment = (appointmentId) => {
    // Navigate to appointments page where rejection can be handled
    navigate('/doctor/appointments');
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="doctor-home">
      <div className="home-header">
        <h1>Welcome Back, Dr. {doctorInfo?.full_name || 'Doctor'}</h1>
        <p className="date-display">{new Date().toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        })}</p>
      </div>

      {/* Metrics Cards */}
      <div className="metrics-row">
        <div className="metric-card">
          <div className="metric-icon" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <FaChartLine />
          </div>
          <div className="metric-content">
            <h3>Total Consultations</h3>
            <p className="metric-value">{dashboardData.consultationMetrics.totalConsultations || 0}</p>
            <span className="metric-label">All time</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
            <FaCalendarAlt />
          </div>
          <div className="metric-content">
            <h3>This Month</h3>
            <p className="metric-value">{dashboardData.consultationMetrics.monthConsultations || 0}</p>
            <span className="metric-label">Consultations</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon" style={{ background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
            <FaUserMd />
          </div>
          <div className="metric-content">
            <h3>Today's Appointments</h3>
            <p className="metric-value">{dashboardData.consultationMetrics.todayAppointments || 0}</p>
            <span className="metric-label">Scheduled</span>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon" style={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' }}>
            <FaClipboardCheck />
          </div>
          <div className="metric-content">
            <h3>Pending Approvals</h3>
            <p className="metric-value">{dashboardData.consultationMetrics.pendingApprovals || dashboardData.pendingApprovals.length}</p>
            <span className="metric-label">Requests</span>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="home-grid">
        {/* Upcoming Appointments */}
        <div className="home-card appointments-card">
          <div className="card-header">
            <h2><FaCalendarAlt /> Upcoming Appointments</h2>
            <button
              className="view-more-btn"
              onClick={() => navigate('/doctor/appointments')}
            >
              View More
            </button>
          </div>
          <div className="card-body">
            {dashboardData.upcomingAppointments.length > 0 ? (
              <div className="appointments-list">
                {dashboardData.upcomingAppointments.map(appointment => (
                  <div key={appointment.id} className="appointment-item">
                    <div className="appointment-time">
                      <FaClock />
                      <span>{appointment.time}</span>
                    </div>
                    <div className="appointment-details">
                      <h4>{appointment.patientName}</h4>
                      <p>{appointment.type}</p>
                    </div>
                    <div className="appointment-status">
                      <span className={`status-badge ${appointment.status}`}>
                        {appointment.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <FaCalendarAlt />
                <p>No upcoming appointments</p>
              </div>
            )}
          </div>
        </div>

        {/* Pending Approvals */}
        <div className="home-card pending-card">
          <div className="card-header">
            <h2><FaExclamationCircle /> Pending Approvals</h2>
          </div>
          <div className="card-body">
            {dashboardData.pendingApprovals.length > 0 ? (
              <div className="pending-list">
                {dashboardData.pendingApprovals.map(request => (
                  <div key={request.id} className="pending-item">
                    <div className="pending-info">
                      <h4>{request.patientName}</h4>
                      <p className="request-reason">{request.reason}</p>
                      <p className="request-time">
                        {request.requestedDate} at {request.requestedTime}
                      </p>
                    </div>
                    <div className="pending-actions">
                      <button
                        className="approve-btn"
                        onClick={() => handleApproveAppointment(request.id)}
                      >
                        <FaCheckCircle /> Approve
                      </button>
                      <button
                        className="reject-btn"
                        onClick={() => handleRejectAppointment(request.id)}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <FaClipboardCheck />
                <p>No pending approvals</p>
              </div>
            )}
          </div>
        </div>

        {/* Notifications */}
        <div className="home-card notifications-card">
          <div className="card-header">
            <h2><FaBell /> Latest Notifications</h2>
            <button
              className="view-more-btn"
              onClick={() => navigate('/doctor/notifications')}
            >
              View All
            </button>
          </div>
          <div className="card-body">
            {dashboardData.notifications.length > 0 ? (
              <div className="notifications-list">
                {dashboardData.notifications.map(notification => (
                  <div
                    key={notification.id}
                    className={`notification-item ${notification.unread ? 'unread' : ''}`}
                  >
                    <div className="notification-icon">
                      {notification.type === 'appointment' && <FaCalendarAlt />}
                      {notification.type === 'report' && <FaClipboardCheck />}
                      {notification.type === 'reminder' && <FaBell />}
                    </div>
                    <div className="notification-content">
                      <p>{notification.message}</p>
                      <span className="notification-time">{notification.time}</span>
                    </div>
                    {notification.unread && <div className="unread-dot"></div>}
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <FaBell />
                <p>No new notifications</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="home-card quick-actions-card">
          <div className="card-header">
            <h2>Quick Actions</h2>
          </div>
          <div className="card-body">
            <div className="quick-actions">
              <button
                className="quick-action-btn"
                onClick={() => navigate('/doctor/appointments')}
              >
                <FaCalendarAlt />
                <span>Schedule Appointment</span>
              </button>
              <button
                className="quick-action-btn"
                onClick={() => navigate('/doctor/patients')}
              >
                <FaUserMd />
                <span>View Patients</span>
              </button>
              <button
                className="quick-action-btn"
                onClick={() => navigate('/doctor/profile')}
              >
                <FaClock />
                <span>Update Schedule</span>
              </button>
              <button
                className="quick-action-btn"
                onClick={() => navigate('/doctor/pending-tasks')}
              >
                <FaClipboardCheck />
                <span>Pending Tasks</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorHome;