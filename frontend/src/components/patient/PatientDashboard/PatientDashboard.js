import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../../api/axiosConfig';
import Calendar from '../Calendar/Calendar';
import './PatientDashboard.css';

const PatientDashboard = () => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patientProfile, setPatientProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const userData = JSON.parse(localStorage.getItem('user') || '{}');
        const patientId = userData.id || userData._id;

        console.log('User Data from localStorage:', userData);
        console.log('Patient ID:', patientId);

        if (!patientId) {
          console.error('No patient ID found in localStorage');
          setLoading(false);
          return;
        }

        // Fetch patient profile, appointments, and doctors
        console.log('Fetching data...');

        try {
          const profileRes = await API.get(`/patient/${patientId}/profile`);
          console.log('Profile Response:', profileRes.data);
          console.log('Profile Response success:', profileRes.data.success);
          console.log('Profile Response profile:', profileRes.data.profile);
          if (profileRes.data && profileRes.data.success) {
            console.log('Setting patient profile:', profileRes.data.profile);
            setPatientProfile(profileRes.data.profile);
          } else {
            console.log('Profile response structure not as expected');
          }
        } catch (profileError) {
          console.error('Profile fetch error:', profileError);
          console.error('Profile error response:', profileError.response?.data);
        }

        try {
          const appointmentsRes = await API.get(`/patient/${patientId}/appointments`);
          console.log('Appointments Response:', appointmentsRes.data);
          console.log('Appointments success:', appointmentsRes.data.success);
          if (appointmentsRes.data && appointmentsRes.data.success) {
            const allAppointments = appointmentsRes.data.appointments || [];
            console.log('All appointments:', allAppointments);
            console.log('First appointment:', allAppointments[0]);
            // Filter upcoming appointments
            const upcoming = allAppointments.filter(apt =>
              new Date(apt.appointment_date) >= new Date()
            ).slice(0, 3);
            console.log('Upcoming appointments:', upcoming);
            console.log('Setting appointments state with:', upcoming);
            setAppointments(upcoming);
          } else {
            console.log('Appointments response structure not as expected');
          }
        } catch (appointmentError) {
          console.error('Appointments fetch error:', appointmentError);
          console.error('Appointments error response:', appointmentError.response?.data);
        }

        try {
          const doctorsRes = await API.get('/doctors/available');
          console.log('Doctors Response:', doctorsRes.data);
          console.log('Doctors Response is Array?', Array.isArray(doctorsRes.data));
          console.log('Doctors length:', doctorsRes.data?.length);
          // Set doctors (first 3)
          if (Array.isArray(doctorsRes.data)) {
            console.log('Setting doctors from array:', doctorsRes.data.slice(0, 3));
            setDoctors(doctorsRes.data.slice(0, 3));
          } else if (doctorsRes.data && doctorsRes.data.doctors) {
            console.log('Setting doctors from doctors property:', doctorsRes.data.doctors.slice(0, 3));
            setDoctors(doctorsRes.data.doctors.slice(0, 3));
          } else {
            console.log('Doctors response structure not recognized');
          }
        } catch (doctorError) {
          console.error('Doctors fetch error:', doctorError);
          console.error('Doctors error response:', doctorError.response?.data);
        }

        setLoading(false);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Debug: Log state values before rendering
  console.log('===== RENDER DEBUG =====');
  console.log('Loading:', loading);
  console.log('Patient Profile:', patientProfile);
  console.log('Appointments:', appointments);
  console.log('Doctors:', doctors);
  console.log('========================');

  return (
    <div className="dashboard-bg">
      <div className="dashboard-container">
        <div className="dashboard-main">
          <div className="dashboard-card appointments-card">
            <h2 className="dashboard-card-title">Upcoming Appointments</h2>
            <div>
              {loading ? (
                <p style={{ textAlign: 'center', color: '#666' }}>Loading...</p>
              ) : appointments.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '20px' }}>
                  <p style={{ color: '#666', marginBottom: '10px' }}>No upcoming appointments</p>
                  <button
                    style={{
                      background: 'linear-gradient(135deg, #2C5F9F 0%, #0B264C 100%)',
                      color: 'white',
                      border: 'none',
                      padding: '10px 20px',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      fontWeight: '600'
                    }}
                    onClick={() => navigate('/patient/finddoctors')}
                  >
                    Book an Appointment
                  </button>
                </div>
              ) : (
                appointments.map((apt, index) => (
                  <div key={apt._id || index} className="appointment-row">
                    <div className="appointment-avatar"></div>
                    <div className="appointment-info">
                      <div className="appointment-details">
                        <span className="appointment-name">
                          Dr. {apt.doctor_id?.full_name} {apt.doctor_id?.last_name}
                        </span>
                        <span className="appointment-email">
                          ✉ {apt.doctor_id?.specialization || 'General'}
                        </span>
                        <span className="appointment-date">
                          📅 {formatDate(apt.appointment_date)}
                        </span>
                      </div>
                      <div className="appointment-time">
                        Time: {apt.appointment_time} | Status: <strong>{apt.status}</strong>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="dashboard-right">
            <div className="dashboard-stats">
              <div className="stat-card blood">
                <div className="stat-row">
                  <div className="blood-dot"></div>
                  <span className="stat-label">Blood</span>
                </div>
                <div className="stat-value">
                  {patientProfile?.blood_group || 'N/A'}
                </div>
              </div>
              <div className="stat-card">
                <span className="stat-label">Weight</span>
                <div className="stat-value">
                  {patientProfile?.weight || 'N/A'}
                </div>
              </div>
              <div className="stat-card">
                <span className="stat-label">Height</span>
                <div className="stat-value">
                  {patientProfile?.height || 'N/A'}
                </div>
              </div>
              <div className="stat-card">
                <span className="stat-label">Bpm</span>
                <div className="stat-value">
                  {patientProfile?.bpm || 'N/A'}
                </div>
              </div>
            </div>

            <Calendar appointments={appointments} />
          </div>
        </div>

        <div className="dashboard-bottom">
          <div className="dashboard-card doctors-card">
            <h2 className="dashboard-card-title">Available Doctors</h2>
            <div className="doctors-list">
              {loading ? (
                <p style={{ textAlign: 'center', color: '#666' }}>Loading doctors...</p>
              ) : doctors.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#666' }}>No doctors available</p>
              ) : (
                doctors.map((doctor, index) => (
                  <div key={doctor.id || index} className="doctor-card">
                    {doctor.available && <div className="doctor-available-dot"></div>}
                    <div className="doctor-row">
                      <div className="doctor-avatar"></div>
                      <div>
                        <div className="doctor-name">{doctor.name}</div>
                        <div className="doctor-age">
                          {doctor.specialization || 'General'}
                        </div>
                      </div>
                    </div>
                    <div className="doctor-info">
                      <div className="doctor-email">
                        <span>✉</span> {doctor.email}
                      </div>
                      <div className="doctor-date">
                        <span>📅</span> {doctor.date || 'Available'}
                      </div>
                    </div>
                    <button
                      className="doctor-profile-btn"
                      onClick={() => navigate('/patient/finddoctors')}
                    >
                      View Profile
                    </button>
                  </div>
                ))
              )}
            </div>
            <div className="doctors-view-more">
              <button
                className="view-more-btn"
                onClick={() => navigate('/patient/finddoctors')}
              >
                View More
              </button>
            </div>
          </div>

          <div className="dashboard-chat">
            <div>
              <p className="chat-text">
                Hey! There here I am, wanna talk about your condition
              </p>
              <div className="chat-avatar-bg">
                <div className="chat-avatar">
                  <span className="chat-avatar-icon">👨‍⚕️</span>
                </div>
              </div>
            </div>
            <button
              className="chat-btn"
              onClick={() => navigate('/patient/chatbot')}
            >
              CHAT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
