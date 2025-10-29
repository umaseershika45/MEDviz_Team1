import React, { useState, useEffect } from 'react';
import {
  FiUsers,
  FiUserCheck,
  FiUserPlus,
  FiFileText,
  FiCheck,
  FiTrendingUp
} from 'react-icons/fi';
import API from '../../../api/axiosConfig';
import './AdminHome.css';

const AdminHome = () => {
  const [metrics, setMetrics] = useState({
    patients: { total: 0, todayCases: 0 },
    doctors: { total: 0, scheduled: 0 },
    nurses: { total: 0, absentees: 0 },
    prescriptions: { total: 0, addedToday: 0 },
    pharmacist: { percentage: 0, approved: 0 },
    reports: { total: 0, updated: 0 }
  });

  const [weeklyData, setWeeklyData] = useState([
    { day: 'Mon', cases: 0 },
    { day: 'Tue', cases: 0 },
    { day: 'Wed', cases: 0 },
    { day: 'Thu', cases: 0 },
    { day: 'Fri', cases: 0 },
    { day: 'Sat', cases: 0 },
    { day: 'Sun', cases: 0 }
  ]);

  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMetrics();
  }, []);

  const fetchMetrics = async () => {
    try {
      setLoading(true);
      const response = await API.get('/admin/metrics');

      if (response.data.success) {
        setMetrics({
          patients: response.data.metrics.patients || { total: 0, todayCases: 0 },
          doctors: response.data.metrics.doctors || { total: 0, scheduled: 0 },
          prescriptions: response.data.metrics.prescriptions || { total: 0, addedToday: 0 },
          reports: response.data.metrics.reports || { total: 0, updated: 0 }
        });

        if (response.data.weeklyData) {
          setWeeklyData(response.data.weeklyData);
        }

        if (response.data.recentActivity && Array.isArray(response.data.recentActivity)) {
          // Filter out activities that don't have required fields
          const validActivities = response.data.recentActivity.filter(
            activity => activity && activity.title && activity.time && activity.type
          );
          setRecentActivity(validActivities);
        } else {
          setRecentActivity([]);
        }
      }
    } catch (error) {
      console.error('Error fetching metrics:', error);
      setRecentActivity([]);
    } finally {
      setLoading(false);
    }
  };

  const maxCases = Math.max(...weeklyData.map(d => d.cases), 1);

  return (
    <div className="admin-home">
      <div className="page-header">
        <h1>Admin Dashboard Overview</h1>
        <p className="page-subtitle">Welcome back! Here's what's happening today</p>
      </div>

      {/* Metrics Grid */}
      <div className="metrics-grid">
        {/* Patients Card */}
        <div className="metric-card">
          <div className="metric-icon patients">
            <FiUsers />
          </div>
          <div className="metric-content">
            <h3>Patients</h3>
            <div className="metric-value">{metrics.patients.total}</div>
            <div className="metric-detail">
              <span className="highlight">{metrics.patients.todayCases}</span> cases solved today
            </div>
          </div>
        </div>

        {/* Doctors Card */}
        <div className="metric-card">
          <div className="metric-icon doctors">
            <FiUserCheck />
          </div>
          <div className="metric-content">
            <h3>Doctors</h3>
            <div className="metric-value">{metrics.doctors.total}</div>
            <div className="metric-detail">
              <span className="highlight">{metrics.doctors.scheduled}</span> scheduled today
            </div>
          </div>
        </div>

        {/* Prescriptions Card */}
        <div className="metric-card">
          <div className="metric-icon prescriptions">
            <FiFileText />
          </div>
          <div className="metric-content">
            <h3>Prescriptions</h3>
            <div className="metric-value">{metrics.prescriptions.total}</div>
            <div className="metric-detail">
              <span className="highlight">{metrics.prescriptions.addedToday}</span> added today
            </div>
          </div>
        </div>


        {/* Reports Card */}
        <div className="metric-card">
          <div className="metric-icon reports">
            <FiTrendingUp />
          </div>
          <div className="metric-content">
            <h3>Reports</h3>
            <div className="metric-value">{metrics.reports.total}</div>
            <div className="metric-detail">
              <span className="highlight">{metrics.reports.updated}</span> updated consultations
            </div>
          </div>
        </div>
      </div>

      {/* Patient Cases Chart */}
      <div className="chart-section">
        <div className="chart-header">
          <h2>Patient Cases - Weekly Trend</h2>
          <div className="chart-legend">
            <div className="legend-item">
              <span className="legend-dot"></span>
              <span>Cases</span>
            </div>
          </div>
        </div>
        <div className="chart-container">
          <div className="chart-y-axis">
            <span>{maxCases}</span>
            <span>{Math.floor(maxCases / 2)}</span>
            <span>0</span>
          </div>
          <div className="chart-area">
            {weeklyData.map((data, index) => (
              <div key={data.day} className="chart-bar-wrapper">
                <div className="chart-bar-container">
                  <div
                    className="chart-bar"
                    style={{ height: `${(data.cases / maxCases) * 100}%` }}
                  >
                    <span className="bar-value">{data.cases}</span>
                  </div>
                </div>
                <div className="chart-label">{data.day}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="recent-activity">
        <h2>Recent Activity</h2>
        <div className="activity-list">
          {loading ? (
            <div className="activity-loading">
              <div className="loader"></div>
              <p>Loading recent activities...</p>
            </div>
          ) : recentActivity.length > 0 ? (
            recentActivity.map((activity, index) => (
              <div key={index} className="activity-item">
                <div className={`activity-icon ${activity.type}`}>
                  {activity.type === 'doctor_approved' && <FiUserCheck />}
                  {activity.type === 'doctor_registered' && <FiUserPlus />}
                  {activity.type === 'patient_registered' && <FiUsers />}
                  {activity.type === 'appointment_booked' && <FiCheck />}
                  {activity.type === 'appointment_completed' && <FiCheck />}
                  {activity.type === 'prescription_added' && <FiFileText />}
                  {activity.type === 'report_generated' && <FiTrendingUp />}
                  {!['doctor_approved', 'doctor_registered', 'patient_registered', 'appointment_booked', 'appointment_completed', 'prescription_added', 'report_generated'].includes(activity.type) && <FiCheck />}
                </div>
                <div className="activity-content">
                  <p className="activity-title">{activity.title}</p>
                  <p className="activity-time">{activity.time}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="no-activity">
              <div className="no-activity-icon">📋</div>
              <p>No recent activity found</p>
              <span className="no-activity-subtitle">Activities will appear here as users interact with the system</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminHome;
