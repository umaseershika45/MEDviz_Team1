import React, { useState, useEffect } from 'react';
import { FaUser, FaPhone, FaEnvelope, FaMapMarkerAlt, FaBriefcase, FaClock } from 'react-icons/fa';
import './DoctorProfile.css';
import doctorService from '../../../services/doctorService';

const DoctorProfile = () => {
  const [profile, setProfile] = useState({
    name: '',
    specialty: '',
    experience: '',
    totalCases: 0,
    phone: '',
    email: '',
    clinicAddress: '',
    profilePicture: ''
  });

  const [availability, setAvailability] = useState({});
  const [loading, setLoading] = useState(true);
  const [doctorId, setDoctorId] = useState(null);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user'));
    console.log('localStorage user data:', userData);

    if (userData && (userData._id || userData.id)) {
      const id = userData._id || userData.id;
      console.log('Doctor ID found:', id);
      setDoctorId(id);
      fetchDoctorProfile(id);
    } else {
      console.error('No doctor ID found in localStorage!');
      setLoading(false);
      alert('No doctor data found. Please login again.');
      // Optionally redirect to login
      // window.location.href = '/login';
    }
  }, []);

  const fetchDoctorProfile = async (docId) => {
    try {
      setLoading(true);
      console.log('Fetching profile for doctor ID:', docId);

      // Add timeout to prevent infinite loading
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Request timeout')), 10000)
      );

      const responsePromise = doctorService.getDoctorProfile(docId);

      const response = await Promise.race([responsePromise, timeoutPromise]);

      // Backend returns { success: true, profile: {...} }
      const doctor = response.profile || response.doctor || response;

      console.log('Doctor profile fetched successfully:', doctor);

      setProfile({
        name: doctor.full_name ? `Dr. ${doctor.full_name} ${doctor.last_name || ''}` : doctor.name || 'Doctor',
        specialty: doctor.specialization || 'Not specified',
        experience: doctor.experience || 'N/A',
        totalCases: doctor.total_consultations || 0,
        phone: doctor.phone || '',
        email: doctor.email || '',
        clinicAddress: doctor.clinic_address || doctor.address || 'Not provided',
        profilePicture: doctor.profile_picture || ''
      });

      // Initialize availability schedule (optimized)
      const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
      const timeSlots = ['8AM', '9AM', '10AM', '11AM', '12PM', '1PM', '2PM', '3PM', '4PM', '5PM', '6PM', '7PM', '8PM', '9PM', '10PM', '11PM'];

      const formattedAvailability = {};

      // Create default structure
      days.forEach(day => {
        formattedAvailability[day] = {};
        timeSlots.forEach(time => {
          formattedAvailability[day][time] = false;
        });
      });

      // Update with actual availability if exists
      if (doctor.availability_schedule && Array.isArray(doctor.availability_schedule) && doctor.availability_schedule.length > 0) {
        doctor.availability_schedule.forEach(slot => {
          if (formattedAvailability[slot.day] && slot.is_available) {
            formattedAvailability[slot.day][slot.time_slot] = true;
          }
        });
      }

      setAvailability(formattedAvailability);

    } catch (error) {
      console.error('Error fetching doctor profile:', error.message);

      // Set default empty profile to stop loading
      setProfile({
        name: 'Doctor',
        specialty: 'Not specified',
        experience: 'N/A',
        totalCases: 0,
        phone: '',
        email: '',
        clinicAddress: 'Not provided',
        profilePicture: ''
      });

      // Set empty availability
      const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
      const timeSlots = ['8AM', '9AM', '10AM', '11AM', '12PM', '1PM', '2PM', '3PM', '4PM', '5PM', '6PM', '7PM', '8PM', '9PM', '10PM', '11PM'];
      const emptyAvailability = {};
      days.forEach(day => {
        emptyAvailability[day] = {};
        timeSlots.forEach(time => {
          emptyAvailability[day][time] = false;
        });
      });
      setAvailability(emptyAvailability);

      alert('Failed to load doctor profile. Please try logging in again.');
    } finally {
      setLoading(false);
    }
  };

  const timeSlots = ['8AM', '9AM', '10AM', '11AM', '12PM', '1PM', '2PM', '3PM', '4PM', '5PM', '6PM', '7PM', '8PM', '9PM', '10PM', '11PM'];
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const toggleAvailability = (day, time) => {
    setAvailability(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        [time]: !prev[day][time]
      }
    }));
  };

  const saveAvailability = async () => {
    try {
      if (!doctorId) return;

      // Convert availability object to array format for backend
      const availabilityArray = [];
      Object.keys(availability).forEach(day => {
        Object.keys(availability[day]).forEach(timeSlot => {
          availabilityArray.push({
            day,
            time_slot: timeSlot,
            is_available: availability[day][timeSlot]
          });
        });
      });

      await doctorService.updateAvailability(doctorId, { availability_schedule: availabilityArray });
      alert('Availability updated successfully!');
    } catch (error) {
      console.error('Error updating availability:', error.message);
      alert('Failed to update availability');
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="doctor-profile">
      <div className="profile-header">
        <h1>My Profile</h1>
      </div>

      {/* Doctor Summary Card */}
      <div className="profile-summary-card">
        <div className="profile-image-section">
          {profile.profilePicture ? (
            <img src={profile.profilePicture} alt="Doctor" className="profile-image" />
          ) : (
            <div className="profile-image-placeholder" style={{
              width: '150px',
              height: '150px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '48px',
              fontWeight: 'bold'
            }}>
              {profile.name ? profile.name.split(' ').map(n => n[0]).join('').substring(0, 2) : 'DR'}
            </div>
          )}
          <button className="change-photo-btn">Change Photo</button>
        </div>
        <div className="profile-info-section">
          <h2>{profile.name}</h2>
          <p className="specialty">{profile.specialty}</p>
          <div className="profile-stats">
            <div className="stat">
              <span className="stat-value">{profile.experience}</span>
              <span className="stat-label">Experience</span>
            </div>
            <div className="stat">
              <span className="stat-value">{profile.totalCases}</span>
              <span className="stat-label">Total Cases</span>
            </div>
          </div>
        </div>
      </div>

      {/* Personal & Professional Information */}
      <div className="profile-details-card">
        <h3>Personal & Professional Information</h3>
        <div className="details-grid">
          <div className="detail-item">
            <FaPhone className="detail-icon" />
            <div>
              <label>Mobile Number</label>
              <p>{profile.phone}</p>
            </div>
          </div>
          <div className="detail-item">
            <FaEnvelope className="detail-icon" />
            <div>
              <label>Email ID</label>
              <p>{profile.email}</p>
            </div>
          </div>
          <div className="detail-item">
            <FaMapMarkerAlt className="detail-icon" />
            <div>
              <label>Clinic Address</label>
              <p>{profile.clinicAddress}</p>
            </div>
          </div>
          <div className="detail-item">
            <FaBriefcase className="detail-icon" />
            <div>
              <label>Specialty</label>
              <p>{profile.specialty}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Availability Schedule */}
      <div className="availability-card">
        <h3>Availability Schedule</h3>
        <div className="availability-table">
          <div className="table-header">
            <div className="day-column">Day</div>
            {timeSlots.map(time => (
              <div key={time} className="time-column">{time}</div>
            ))}
          </div>
          {days.map(day => (
            <div key={day} className="table-row">
              <div className="day-column">{day}</div>
              {timeSlots.map(time => (
                <div key={time} className="time-column">
                  <input
                    type="checkbox"
                    checked={availability[day]?.[time] || false}
                    onChange={() => toggleAvailability(day, time)}
                    className="availability-checkbox"
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
        <div className="availability-actions">
          <button className="btn-save" onClick={saveAvailability}>Save Availability</button>
          <button className="btn-cancel" onClick={() => doctorId && fetchDoctorProfile(doctorId)}>Cancel</button>
        </div>
      </div>

      {/* Account Settings */}
      <div className="account-settings-card">
        <h3>Account Settings</h3>
        <button className="settings-btn">Change Password</button>
        <button className="settings-btn logout">Logout</button>
      </div>
    </div>
  );
};

export default DoctorProfile;