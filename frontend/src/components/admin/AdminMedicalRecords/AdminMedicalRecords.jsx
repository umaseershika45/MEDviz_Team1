import React, { useState, useEffect } from 'react';
import { FiSearch, FiEye, FiTrash2, FiFilter, FiX, FiPrinter } from 'react-icons/fi';
import API from '../../../api/axiosConfig';
import './AdminMedicalRecords.css';

const AdminMedicalRecords = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [selectedPrescription, setSelectedPrescription] = useState(null);
  const [loadingPrescription, setLoadingPrescription] = useState(false);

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

  const handleView = async (recordId) => {
    try {
      setLoadingPrescription(true);
      setViewModalOpen(true);

      console.log('Viewing prescription with ID:', recordId);
      const response = await API.get(`/admin/prescriptions/${recordId}`);
      console.log('Prescription response:', response.data);

      if (response.data.success) {
        setSelectedPrescription(response.data.prescription);
      } else {
        throw new Error(response.data.message || 'Failed to load prescription');
      }
    } catch (error) {
      console.error('Error fetching prescription details:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to load prescription details. Please try again.';
      alert(errorMessage);
      setViewModalOpen(false);
    } finally {
      setLoadingPrescription(false);
    }
  };

  const closeModal = () => {
    setViewModalOpen(false);
    setSelectedPrescription(null);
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

  const handlePrint = () => {
    window.print();
  };

  const formatDate = (date) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(date).toLocaleDateString(undefined, options);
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
                    <button
                      className="action-btn view"
                      title="View"
                      onClick={() => handleView(record.id)}
                    >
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

      {/* Prescription View Modal */}
      {viewModalOpen && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="prescription-view-modal" onClick={(e) => e.stopPropagation()}>
            {loadingPrescription ? (
              <div className="modal-loading">
                <div className="loader"></div>
                <p>Loading prescription details...</p>
              </div>
            ) : selectedPrescription ? (
              <>
                <div className="modal-header">
                  <h2>Prescription Details</h2>
                  <button className="close-btn" onClick={closeModal}>
                    <FiX />
                  </button>
                </div>

                <div className="modal-body">
                  {/* Prescription ID Section */}
                  <div className="prescription-id-section">
                    <span className="prescription-id-label">Prescription ID:</span>
                    <span className="prescription-id-value">{selectedPrescription.prescriptionId}</span>
                  </div>

                  {/* Doctor and Patient Info Grid */}
                  <div className="info-grid">
                    <div className="info-card doctor-info-card">
                      <h3>Doctor Information</h3>
                      <div className="info-item">
                        <strong>Name:</strong>
                        <p>{selectedPrescription.doctorName}</p>
                      </div>
                      <div className="info-item">
                        <strong>Specialization:</strong>
                        <p>{selectedPrescription.doctorSpecialization}</p>
                      </div>
                      {selectedPrescription.doctorClinic && (
                        <div className="info-item">
                          <strong>Clinic:</strong>
                          <p>{selectedPrescription.doctorClinic}</p>
                        </div>
                      )}
                      {selectedPrescription.doctorPhone && (
                        <div className="info-item">
                          <strong>Phone:</strong>
                          <p>{selectedPrescription.doctorPhone}</p>
                        </div>
                      )}
                    </div>

                    <div className="info-card patient-info-card">
                      <h3>Patient Information</h3>
                      <div className="info-item">
                        <strong>Name:</strong>
                        <p>{selectedPrescription.patientName}</p>
                      </div>
                      <div className="info-item">
                        <strong>Age:</strong>
                        <p>{selectedPrescription.patientAge} years</p>
                      </div>
                      <div className="info-item">
                        <strong>Gender:</strong>
                        <p>{selectedPrescription.patientGender}</p>
                      </div>
                      {selectedPrescription.patientBloodGroup && (
                        <div className="info-item">
                          <strong>Blood Group:</strong>
                          <p>{selectedPrescription.patientBloodGroup}</p>
                        </div>
                      )}
                      {selectedPrescription.patientPhone && (
                        <div className="info-item">
                          <strong>Phone:</strong>
                          <p>{selectedPrescription.patientPhone}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Prescription Date */}
                  <div className="prescription-meta">
                    <strong>Prescription Date:</strong>
                    <span>{formatDate(selectedPrescription.createdAt)}</span>
                  </div>

                  {/* Diagnosis Section */}
                  <div className="prescription-section">
                    <h3>Diagnosis</h3>
                    <p className="diagnosis-text">{selectedPrescription.diagnosis}</p>
                  </div>

                  {/* Medicines Section */}
                  {selectedPrescription.medicines && selectedPrescription.medicines.length > 0 && (
                    <div className="prescription-section">
                      <h3>Prescribed Medicines</h3>
                      <div className="medicines-list">
                        {selectedPrescription.medicines.map((medicine, index) => (
                          <div key={index} className="medicine-item">
                            <div className="medicine-number">{index + 1}</div>
                            <div className="medicine-details">
                              <h4>{medicine.medicine_name}</h4>
                              <div className="medicine-meta">
                                <span><strong>Dosage:</strong> {medicine.dosage}</span>
                                <span><strong>Duration:</strong> {medicine.duration}</span>
                              </div>
                              {medicine.notes && (
                                <p className="medicine-notes">{medicine.notes}</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Tests Recommended */}
                  {selectedPrescription.testsRecommended && (
                    <div className="prescription-section">
                      <h3>Recommended Tests</h3>
                      <p>{selectedPrescription.testsRecommended}</p>
                    </div>
                  )}

                  {/* Additional Advice */}
                  {selectedPrescription.additionalAdvice && (
                    <div className="prescription-section">
                      <h3>Additional Advice</h3>
                      <p>{selectedPrescription.additionalAdvice}</p>
                    </div>
                  )}
                </div>

                <div className="modal-footer">
                  <button className="print-btn" onClick={handlePrint}>
                    <FiPrinter />
                    Print Prescription
                  </button>
                  <button className="close-modal-btn" onClick={closeModal}>
                    Close
                  </button>
                </div>
              </>
            ) : (
              <div className="modal-error">
                <p>Failed to load prescription details</p>
                <button onClick={closeModal}>Close</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminMedicalRecords;
