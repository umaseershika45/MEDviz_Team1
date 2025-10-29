import React, { useState, useEffect } from 'react';
import { FiSearch, FiEye, FiMail, FiPhone, FiX, FiUser, FiCalendar, FiMapPin, FiActivity, FiDroplet, FiHeart } from 'react-icons/fi';
import API from '../../../api/axiosConfig';
import './AdminPatients.css';

const AdminPatients = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const response = await API.get('/admin/patients');

      if (response.data.success) {
        setPatients(response.data.patients);
      }
    } catch (error) {
      console.error('Error fetching patients:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPatients = patients.filter(patient =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.contact.includes(searchTerm)
  );

  const handleViewProfile = async (patient) => {
    try {
      setModalLoading(true);
      setShowModal(true);

      // Fetch full patient details
      const response = await API.get(`/admin/patients/${patient.id}`);

      if (response.data.success) {
        setSelectedPatient(response.data.patient);
      }
    } catch (error) {
      console.error('Error fetching patient details:', error);
      setSelectedPatient(patient); // Fallback to basic patient data
    } finally {
      setModalLoading(false);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedPatient(null);
  };

  return (
    <div className="admin-patients">
      <div className="page-header">
        <h1>Patient Management</h1>
        <p className="page-subtitle">Manage and view all registered patients</p>
      </div>

      {/* Search Bar */}
      <div className="search-section">
        <div className="search-box">
          <FiSearch />
          <input
            type="text"
            placeholder="Search by name, email, or contact..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="patient-count">
          <span className="count-badge">{filteredPatients.length}</span>
          <span>Total Patients</span>
        </div>
      </div>

      {/* Patients Table */}
      <div className="table-container">
        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading patients...</p>
          </div>
        ) : filteredPatients.length === 0 ? (
          <div className="empty-state">
            <p>No patients found</p>
          </div>
        ) : (
          <table className="patients-table">
            <thead>
              <tr>
                <th>Patient Name</th>
                <th>Age</th>
                <th>Email</th>
                <th>Contact</th>
                <th>Visits</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPatients.map((patient) => (
                <tr key={patient.id}>
                  <td>
                    <div className="patient-name">
                      <div className="patient-avatar">
                        {patient.name.charAt(0)}
                      </div>
                      <span>{patient.name}</span>
                    </div>
                  </td>
                  <td>{patient.age}</td>
                  <td>
                    <div className="email-cell">
                      <FiMail />
                      {patient.email}
                    </div>
                  </td>
                  <td>
                    <div className="phone-cell">
                      <FiPhone />
                      {patient.contact}
                    </div>
                  </td>
                  <td>
                    <span className="visits-badge">{patient.visits}</span>
                  </td>
                  <td>
                    <button
                      className="view-btn"
                      onClick={() => handleViewProfile(patient)}
                    >
                      <FiEye />
                      View Profile
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Patient Profile Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={closeModal}>
              <FiX />
            </button>

            {modalLoading ? (
              <div className="modal-loading">
                <div className="loading-spinner"></div>
                <p>Loading patient details...</p>
              </div>
            ) : selectedPatient ? (
              <>
                {/* Modal Header */}
                <div className="modal-header">
                  <div className="modal-patient-avatar">
                    {selectedPatient.name.charAt(0)}
                  </div>
                  <div className="modal-patient-info">
                    <h2>{selectedPatient.name}</h2>
                    <p className="patient-id">Patient ID: #{selectedPatient.id?.slice(-8)}</p>
                  </div>
                </div>

                {/* Modal Body */}
                <div className="modal-body">
                  {/* Basic Information */}
                  <div className="info-section">
                    <h3 className="section-title">
                      <FiUser />
                      Basic Information
                    </h3>
                    <div className="info-grid">
                      <div className="info-item">
                        <label>Full Name</label>
                        <p>{selectedPatient.name}</p>
                      </div>
                      <div className="info-item">
                        <label>Age</label>
                        <p>{selectedPatient.age || 'N/A'}</p>
                      </div>
                      <div className="info-item">
                        <label>Gender</label>
                        <p>{selectedPatient.gender || 'N/A'}</p>
                      </div>
                      <div className="info-item">
                        <label>Date of Birth</label>
                        <p>{selectedPatient.dob ? new Date(selectedPatient.dob).toLocaleDateString() : 'N/A'}</p>
                      </div>
                      <div className="info-item">
                        <label>Blood Group</label>
                        <p className="blood-group-badge">
                          <FiDroplet />
                          {selectedPatient.blood_group || 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="info-section">
                    <h3 className="section-title">
                      <FiMail />
                      Contact Information
                    </h3>
                    <div className="info-grid">
                      <div className="info-item">
                        <label>Email</label>
                        <p className="contact-text">
                          <FiMail />
                          {selectedPatient.email}
                        </p>
                      </div>
                      <div className="info-item">
                        <label>Phone</label>
                        <p className="contact-text">
                          <FiPhone />
                          {selectedPatient.contact}
                        </p>
                      </div>
                      <div className="info-item full-width">
                        <label>Address</label>
                        <p className="address-text">
                          <FiMapPin />
                          {selectedPatient.address || 'Not provided'}
                        </p>
                      </div>
                      <div className="info-item">
                        <label>Emergency Contact</label>
                        <p className="contact-text">
                          <FiPhone />
                          {selectedPatient.emergency_contact || 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Medical Information */}
                  <div className="info-section">
                    <h3 className="section-title">
                      <FiActivity />
                      Medical Information
                    </h3>
                    <div className="info-grid">
                      <div className="info-item">
                        <label>Height</label>
                        <p>{selectedPatient.height || 'N/A'}</p>
                      </div>
                      <div className="info-item">
                        <label>Weight</label>
                        <p>{selectedPatient.weight || 'N/A'}</p>
                      </div>
                      <div className="info-item">
                        <label>Heart Rate (BPM)</label>
                        <p className="bpm-text">
                          <FiHeart />
                          {selectedPatient.bpm || 'N/A'}
                        </p>
                      </div>
                      <div className="info-item">
                        <label>Total Visits</label>
                        <p className="visits-count">{selectedPatient.visits || 0}</p>
                      </div>
                      <div className="info-item full-width">
                        <label>Medical History</label>
                        <p className="text-area">{selectedPatient.medical_history || 'No medical history recorded'}</p>
                      </div>
                      <div className="info-item full-width">
                        <label>Current Medications</label>
                        <p className="text-area">{selectedPatient.current_medications || 'No current medications'}</p>
                      </div>
                    </div>
                  </div>

                  {/* Registration Information */}
                  <div className="info-section">
                    <h3 className="section-title">
                      <FiCalendar />
                      Registration Information
                    </h3>
                    <div className="info-grid">
                      <div className="info-item">
                        <label>Registered On</label>
                        <p>{selectedPatient.created_at ? new Date(selectedPatient.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        }) : 'N/A'}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="modal-error">
                <p>Unable to load patient details</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPatients;
