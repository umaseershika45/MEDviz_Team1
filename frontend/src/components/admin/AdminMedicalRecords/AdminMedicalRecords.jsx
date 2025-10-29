import React, { useState, useEffect } from 'react';
import { FiSearch, FiEye, FiTrash2, FiFilter } from 'react-icons/fi';
import API from '../../../api/axiosConfig';
import './AdminMedicalRecords.css';

const AdminMedicalRecords = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPrescriptions();
  }, []);

  const fetchPrescriptions = async () => {
    try {
      setLoading(true);
      const response = await API.get('/admin/prescriptions');

      if (response.data.success) {
        setRecords(response.data.prescriptions);
      }
    } catch (error) {
      console.error('Error fetching prescriptions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (recordId) => {
    if (!window.confirm('Are you sure you want to delete this prescription?')) {
      return;
    }

    try {
      const response = await API.delete(`/admin/prescriptions/${recordId}`);

      if (response.data.success) {
        setRecords(records.filter(r => r.id !== recordId));
        alert('Prescription deleted successfully!');
      }
    } catch (error) {
      console.error('Error deleting prescription:', error);
      alert('Failed to delete prescription. Please try again.');
    }
  };

  const filteredRecords = records.filter(record =>
    record.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.doctorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.patientName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="admin-medical-records">
      <div className="page-header">
        <h1>Medical Records</h1>
        <p className="page-subtitle">Manage and verify all prescription records</p>
      </div>

      <div className="controls-section">
        <div className="search-box">
          <FiSearch />
          <input
            type="text"
            placeholder="Search by ID, doctor, or patient name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="filter-btn">
          <FiFilter />
          Filter
        </button>
      </div>

      <div className="table-container">
        <table className="records-table">
          <thead>
            <tr>
              <th>Prescription ID</th>
              <th>Doctor Name</th>
              <th>Patient Name</th>
              <th>Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredRecords.map((record) => (
              <tr key={record.id}>
                <td className="record-id">{record.id}</td>
                <td>{record.doctorName}</td>
                <td>{record.patientName}</td>
                <td>{new Date(record.date).toLocaleDateString()}</td>
                <td>
                  <span className={`status-badge ${record.status.toLowerCase()}`}>
                    {record.status}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    <button className="action-btn view" title="View">
                      <FiEye />
                    </button>
                    <button className="action-btn delete" title="Delete" onClick={() => handleDelete(record.id)}>
                      <FiTrash2 />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminMedicalRecords;
