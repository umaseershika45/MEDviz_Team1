import React, { useState, useEffect } from 'react';
import { FiSearch, FiCheck, FiX, FiPower, FiFileText, FiMail } from 'react-icons/fi';
import API from '../../../api/axiosConfig';
import './AdminDoctors.css';

const AdminDoctors = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSpec, setSelectedSpec] = useState(null);

  useEffect(() => {
    fetchDoctors();
  }, [statusFilter]);

  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const response = await API.get('/admin/doctors', {
        params: { status: statusFilter }
      });

      if (response.data.success) {
        setDoctors(response.data.doctors);
      }
    } catch (error) {
      console.error('Error fetching doctors:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredDoctors = doctors.filter(doctor => {
    const matchesSearch = doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doctor.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doctor.specialization.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || doctor.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Get specialization counts
  const specializationCounts = doctors.reduce((acc, doctor) => {
    if (doctor.status === 'approved') {
      acc[doctor.specialization] = (acc[doctor.specialization] || 0) + 1;
    }
    return acc;
  }, {});

  const handleApprove = async (doctor) => {
    try {
      const response = await API.put(`/admin/doctors/${doctor.id}/approve`);

      if (response.data.success) {
        // Update local state
        setDoctors(doctors.map(d => d.id === doctor.id ? { ...d, status: 'approved' } : d));
        alert('Doctor approved successfully!');
      }
    } catch (error) {
      console.error('Error approving doctor:', error);
      alert('Failed to approve doctor. Please try again.');
    }
  };

  const handleReject = async (doctor) => {
    try {
      const response = await API.put(`/admin/doctors/${doctor.id}/reject`);

      if (response.data.success) {
        // Update local state
        setDoctors(doctors.map(d => d.id === doctor.id ? { ...d, status: 'rejected' } : d));
        alert('Doctor rejected successfully!');
      }
    } catch (error) {
      console.error('Error rejecting doctor:', error);
      alert('Failed to reject doctor. Please try again.');
    }
  };

  const handleDeactivate = async (doctor) => {
    if (!window.confirm(`Are you sure you want to deactivate ${doctor.name}? An email notification will be sent.`)) {
      return;
    }

    try {
      const response = await API.put(`/admin/doctors/${doctor.id}/deactivate`);

      if (response.data.success) {
        // Update local state
        setDoctors(doctors.map(d => d.id === doctor.id ? { ...d, status: 'deactivated' } : d));
        alert('Doctor deactivated successfully! Email notification sent.');
      }
    } catch (error) {
      console.error('Error deactivating doctor:', error);
      alert('Failed to deactivate doctor. Please try again.');
    }
  };

  return (
    <div className="admin-doctors">
      <div className="page-header">
        <h1>Doctor Management</h1>
        <p className="page-subtitle">Manage doctor registrations and approvals</p>
      </div>

      {/* Search and Filter */}
      <div className="controls-section">
        <div className="search-box">
          <FiSearch />
          <input
            type="text"
            placeholder="Search by name, email, or specialization..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          className="status-filter"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Statuses</option>
          <option value="approved">Approved</option>
          <option value="pending">Pending</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {/* Specialization Overview */}
      <div className="specialization-section">
        <h2>Department Overview</h2>
        <div className="spec-cards">
          {Object.entries(specializationCounts).map(([spec, count]) => (
            <div key={spec} className="spec-card" onClick={() => setSelectedSpec(spec === selectedSpec ? null : spec)}>
              <div className="spec-icon">{spec.charAt(0)}</div>
              <div className="spec-content">
                <h3>{spec}</h3>
                <p>{count} Doctor{count !== 1 ? 's' : ''}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Doctors Table */}
      <div className="table-container">
        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading doctors...</p>
          </div>
        ) : filteredDoctors.length === 0 ? (
          <div className="empty-state">
            <p>No doctors found</p>
          </div>
        ) : (
          <div className="doctors-list-wrapper">
            <div className="table-header">
              <div className="header-item doctor-col">Doctor Information</div>
              <div className="header-item spec-col">Specialization</div>
              <div className="header-item contact-col">Contact Details</div>
              <div className="header-item experience-col">Experience</div>
              <div className="header-item status-col">Status</div>
              <div className="header-item date-col">Registered</div>
              <div className="header-item actions-col">Actions</div>
            </div>
            <div className="table-body">
              {filteredDoctors.map((doctor) => (
                <div key={doctor.id} className={`doctor-row ${doctor.status}`}>
                  <div className="cell doctor-col">
                    <div className="doctor-info">
                      <div className="doctor-avatar-large">
                        {doctor.name.split(' ').map(n => n.charAt(0)).join('')}
                      </div>
                      <div className="doctor-details">
                        <div className="doctor-name-text">{doctor.name}</div>
                        <div className="doctor-id">ID: #{doctor.id.slice(-6)}</div>
                      </div>
                    </div>
                  </div>
                  <div className="cell spec-col">
                    <div className="spec-badge-new">
                      <div className="spec-icon-small">{doctor.specialization.charAt(0)}</div>
                      <span>{doctor.specialization}</span>
                    </div>
                  </div>
                  <div className="cell contact-col">
                    <div className="contact-info">
                      <div className="contact-row">
                        <FiMail className="contact-icon"/>
                        <span>{doctor.email}</span>
                      </div>
                      {doctor.phone && (
                        <div className="contact-row phone">
                          <span>📞 {doctor.phone}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="cell experience-col">
                    <div className="experience-badge">
                      <span className="exp-number">{doctor.experience || 'N/A'}</span>
                      {doctor.experience && <span className="exp-label">years</span>}
                    </div>
                  </div>
                  <div className="cell status-col">
                    <div className={`status-badge-new ${doctor.status}`}>
                      <span className="status-dot"></span>
                      <span className="status-text">{doctor.status}</span>
                    </div>
                  </div>
                  <div className="cell date-col">
                    <div className="date-info">
                      {new Date(doctor.registration_date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </div>
                  </div>
                  <div className="cell actions-col">
                    <div className="action-buttons-new">
                      {doctor.status === 'pending' && (
                        <>
                          <button className="action-btn-new approve" onClick={() => handleApprove(doctor)}>
                            <FiCheck />
                            <span>Approve</span>
                          </button>
                          <button className="action-btn-new reject" onClick={() => handleReject(doctor)}>
                            <FiX />
                            <span>Reject</span>
                          </button>
                        </>
                      )}
                      {doctor.status === 'approved' && (
                        <button className="action-btn-new deactivate" onClick={() => handleDeactivate(doctor)}>
                          <FiPower />
                          <span>Deactivate</span>
                        </button>
                      )}
                      {doctor.cert_docs && (
                        <button className="action-btn-new view">
                          <FiFileText />
                          <span>View Docs</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDoctors;
