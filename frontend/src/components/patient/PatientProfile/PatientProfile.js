import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from '../../../api/axiosConfig';
import Header from '../PatientHeader/Header';
import BackButton from '../../common/BackButton/BackButton';
import "./PatientProfile.css";

const PatientProfile = () => {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({});
  const [formData, setFormData] = useState({});
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [patientId, setPatientId] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        // Check if token exists
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/patient/login');
          return;
        }

        // Decode token to get patient ID
        const payload = JSON.parse(atob(token.split('.')[1]));
        setPatientId(payload.id);

        // Use the simpler endpoint that gets user from token
        const response = await API.get('/patients/profile');

        console.log('Full API response:', response); // Debug log
        console.log('Response data:', response.data); // Debug log

        // Check if response is successful
        if (!response.data) {
          throw new Error('No data received from server');
        }

        if (!response.data.success) {
          throw new Error(response.data.message || 'Failed to fetch profile');
        }

        const data = response.data.profile;

        if (!data) {
          throw new Error('No profile data in response');
        }

        // Handle medications as array if string
        let medications = [];
        if (data.current_medications) {
          if (typeof data.current_medications === 'string') {
            medications = data.current_medications.split(';').map(med => med.trim()).filter(Boolean);
          } else if (Array.isArray(data.current_medications)) {
            medications = data.current_medications;
          }
        }

        // Map backend fields to frontend format
        const mappedData = {
          ...data,
          name: data.name || `${data.full_name || ''} ${data.last_name || ''}`.trim(),
          contact: data.phone || data.contact || '',
          emergency: data.emergency_contact || '',
          mail: data.email || '',
          blood: data.blood_group || '',
          id: data._id || '',
          address: data.address || '',
          height: data.height || '',
          weight: data.weight || '',
          bpm: data.bpm || '',
          dob: data.dob || '',
          medications: medications
        };

        console.log('Mapped profile data:', mappedData); // Debug log

        setProfile(mappedData);
        setFormData(mappedData);
      } catch (err) {
        console.error('Error fetching profile:', err);

        // Check if token expired
        if (err.response?.status === 401) {
          const errorData = err.response?.data;
          if (errorData?.tokenExpired) {
            // Token expired, clear localStorage and redirect to login
            localStorage.removeItem('token');
            localStorage.removeItem('role');
            alert('Your session has expired. Please login again.');
            navigate('/patient/login');
            return;
          }
        }

        setError(err.response?.data?.message || err.message || 'Failed to load profile data');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);
      setSuccessMessage(null);

      // Map frontend fields to backend format
      const updateData = {
        full_name: formData.name?.split(' ')[0] || formData.full_name,
        last_name: formData.name?.split(' ').slice(1).join(' ') || formData.last_name,
        phone: formData.contact || formData.phone,
        emergency_contact: formData.emergency || formData.emergency_contact,
        address: formData.address,
        blood_group: formData.blood || formData.blood_group,
        height: formData.height,
        weight: formData.weight,
        bpm: formData.bpm,
        medical_history: formData.medical_history,
        current_medications: formData.current_medications
      };

      // Use the simpler endpoint that gets user from token
      const response = await API.put('/patients/profile', updateData);

      console.log('Update response:', response.data); // Debug log

      if (response.data.success) {
        const updatedData = response.data.profile;

        if (!updatedData) {
          throw new Error('No updated profile data received from server');
        }

        // Handle medications
        let medications = [];
        if (updatedData.current_medications) {
          if (typeof updatedData.current_medications === 'string') {
            medications = updatedData.current_medications.split(';').map(med => med.trim()).filter(Boolean);
          } else if (Array.isArray(updatedData.current_medications)) {
            medications = updatedData.current_medications;
          }
        }

        // Map backend fields to frontend format
        const mappedData = {
          ...updatedData,
          name: updatedData.name || `${updatedData.full_name || ''} ${updatedData.last_name || ''}`.trim(),
          contact: updatedData.phone || updatedData.contact || '',
          emergency: updatedData.emergency_contact || '',
          mail: updatedData.email || '',
          blood: updatedData.blood_group || '',
          id: updatedData._id || '',
          address: updatedData.address || '',
          height: updatedData.height || '',
          weight: updatedData.weight || '',
          bpm: updatedData.bpm || '',
          dob: updatedData.dob || '',
          medications: medications
        };

        console.log('Updated mapped data:', mappedData); // Debug log

        setProfile(mappedData);
        setFormData(mappedData);
        setSuccessMessage('Profile updated successfully!');
        setIsEditing(false);

        // Clear success message after 5 seconds
        setTimeout(() => {
          setSuccessMessage(null);
        }, 5000);
      } else {
        throw new Error(response.data.message || 'Update failed');
      }
    } catch (err) {
      console.error('Error updating profile:', err);

      // Check if token expired
      if (err.response?.status === 401) {
        const errorData = err.response?.data;
        if (errorData?.tokenExpired) {
          // Token expired, clear localStorage and redirect to login
          localStorage.removeItem('token');
          localStorage.removeItem('role');
          alert('Your session has expired. Please login again.');
          navigate('/patient/login');
          return;
        }
      }

      setError(err.response?.data?.message || err.message || 'Failed to update profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-container">
        <Header />
        <div>Loading profile...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="profile-container">
        <Header />
        <div>Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <Header />
      <div className="profile-content-wrapper">
        <BackButton />

        {/* Success/Error Messages */}
      {successMessage && (
        <div className="notification success-notification">
          <span className="notification-icon">✓</span>
          <span>{successMessage}</span>
        </div>
      )}
      {error && (
        <div className="notification error-notification">
          <span className="notification-icon">✕</span>
          <span>{error}</span>
          <button className="close-notification" onClick={() => setError(null)}>×</button>
        </div>
      )}

      {/* Page Header */}
      <div className="page-header">
        {/* Back button that goes to dashboard */}
        <h2
          className="page-title"
          style={{ cursor: "pointer" }}
          onClick={() => navigate("/patient/dashboard")}
        >
          ← Patient Profile
        </h2>

        <button className="edit-btn" onClick={() => setIsEditing(true)}>
          Edit Profile
        </button>
      </div>

      <div className="profile-layout">
        {/* Left Section */}
        <div className="left-section">
          <div className="card left-card">
            <div className="avatar"></div>
            <h3>{profile.name || 'N/A'}</h3>
            <p><strong>Contact :</strong> {profile.contact || 'N/A'}</p>
            <p><strong>Emergency :</strong> {profile.emergency || 'N/A'}</p>
            <p><strong>Mail :</strong> {profile.mail || 'N/A'}</p>
            <p><strong>Address :</strong> {profile.address || 'N/A'}</p>
          </div>

          <div className="card info-card">
            <h3>My Info:</h3>
            <div className="info-boxes">
              <div className="info-box"><strong>Blood</strong><br />{profile.blood || 'N/A'}</div>
              <div className="info-box"><strong>Height</strong><br />{profile.height || 'N/A'}</div>
              <div className="info-box"><strong>Weight</strong><br />{profile.weight || 'N/A'}</div>
              <div className="info-box"><strong>Bpm</strong><br />{profile.bpm || 'N/A'}</div>
            </div>
          </div>
        </div>

        {/* Right Section */}
        <div className="right-section">
          <div className="card">
            <h3>Overview:</h3>
            <p><strong>Id:</strong> {profile.id || 'N/A'}</p>
            <p><strong>Date of birth:</strong> {profile.dob || 'N/A'}</p>
            <p><strong>Blood group:</strong> {profile.blood || 'N/A'}</p>
            <p><strong>Current medications:</strong></p>
            <ul>
              {(profile.medications || []).map((med, i) => (
                <li key={i}>{med}</li>
              ))}
            </ul>
          </div>

          <div className="button-grid">
            <button>My Appointments</button>
            <button>My Consultations</button>
            <button>My Reports</button>
            <button>Profile settings</button>
            <button>My Prescriptions</button>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {isEditing && (
        <div className="modal">
          <div className="modal-content">
            <h3>Edit Profile</h3>
            <input
              type="text"
              name="name"
              value={formData.name || ''}
              onChange={handleChange}
              placeholder="Full Name"
              disabled={saving}
            />
            <input
              type="text"
              name="contact"
              value={formData.contact || ''}
              onChange={handleChange}
              placeholder="Contact Number"
              disabled={saving}
            />
            <input
              type="text"
              name="emergency"
              value={formData.emergency || ''}
              onChange={handleChange}
              placeholder="Emergency Contact"
              disabled={saving}
            />
            <input
              type="email"
              name="mail"
              value={formData.mail || ''}
              onChange={handleChange}
              placeholder="Email Address"
              disabled
              title="Email cannot be changed"
            />
            <textarea
              name="address"
              value={formData.address || ''}
              onChange={handleChange}
              placeholder="Address"
              disabled={saving}
            ></textarea>

            <input
              type="text"
              name="weight"
              value={formData.weight || ''}
              onChange={handleChange}
              placeholder="Weight (Kg)"
              disabled={saving}
            />
            <input
              type="text"
              name="height"
              value={formData.height || ''}
              onChange={handleChange}
              placeholder="Height (ft)"
              disabled={saving}
            />
            <input
              type="text"
              name="bpm"
              value={formData.bpm || ''}
              onChange={handleChange}
              placeholder="BPM"
              disabled={saving}
            />

            <div className="modal-actions">
              <button
                onClick={handleSave}
                disabled={saving}
                className={saving ? 'saving' : ''}
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
              <button
                onClick={() => setIsEditing(false)}
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default PatientProfile;
