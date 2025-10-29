import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaClock,
  FaExclamationTriangle,
  FaUserPlus,
  FaFileAlt,
  FaCalendarCheck,
  FaBell,
  FaCheckCircle,
  FaTimesCircle,
  FaEye,
  FaFilter,
  FaSort,
  FaPrescription,
  FaPlus,
  FaTrash,
  FaSave
} from 'react-icons/fa';
import './DoctorPendingTasks.css';
import doctorService from '../../../services/doctorService';

const DoctorPendingTasks = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('priority');
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [prescriptionForm, setPrescriptionForm] = useState({
    patientName: '',
    age: '',
    gender: '',
    diagnosis: '',
    medicines: [{ name: '', dosage: '', duration: '', notes: '' }],
    tests: '',
    advice: ''
  });

  useEffect(() => {
    fetchPendingTasks();
  }, []);

  const fetchPendingTasks = async () => {
    try {
      setLoading(true);
      const userData = JSON.parse(localStorage.getItem('user'));
      if (userData) {
        const doctorId = userData._id || userData.id;
        const response = await doctorService.getPendingTasks(doctorId);
        setTasks(response.tasks || []);
      }
    } catch (error) {
      console.error('Error fetching pending tasks:', error.message);
      setTasks([]);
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

  const handleCompleteTask = async (taskId) => {
    try {
      await doctorService.updateTaskStatus(taskId, 'complete');
      fetchPendingTasks();
    } catch (error) {
      console.error('Error completing task:', error.message);
    }
  };

  const handleGivePrescription = (task) => {
    setSelectedTask(task);
    setPrescriptionForm({
      patientName: task.patient_name || '',
      age: '',
      gender: '',
      diagnosis: '',
      medicines: [{ name: '', dosage: '', duration: '', notes: '' }],
      tests: '',
      advice: ''
    });
    setShowPrescriptionModal(true);
  };

  const addMedicine = () => {
    setPrescriptionForm({
      ...prescriptionForm,
      medicines: [...prescriptionForm.medicines, { name: '', dosage: '', duration: '', notes: '' }]
    });
  };

  const removeMedicine = (index) => {
    const updatedMedicines = prescriptionForm.medicines.filter((_, i) => i !== index);
    setPrescriptionForm({ ...prescriptionForm, medicines: updatedMedicines });
  };

  const updateMedicine = (index, field, value) => {
    const updatedMedicines = [...prescriptionForm.medicines];
    updatedMedicines[index][field] = value;
    setPrescriptionForm({ ...prescriptionForm, medicines: updatedMedicines });
  };

  const handleSubmitPrescription = async (e) => {
    e.preventDefault();
    try {
      if (!selectedTask || !selectedTask.related_appointment_id) {
        alert('No appointment found for this task');
        return;
      }

      const userData = JSON.parse(localStorage.getItem('user'));
      const prescriptionData = {
        appointment_id: selectedTask.related_appointment_id,
        patient_id: selectedTask.patient_id,
        doctor_id: userData._id || userData.id,
        patient_name: prescriptionForm.patientName,
        patient_age: prescriptionForm.age,
        patient_gender: prescriptionForm.gender,
        diagnosis: prescriptionForm.diagnosis,
        medicines: prescriptionForm.medicines.map(med => ({
          medicine_name: med.name,
          dosage: med.dosage,
          duration: med.duration,
          notes: med.notes
        })),
        tests_recommended: prescriptionForm.tests,
        additional_advice: prescriptionForm.advice
      };

      await doctorService.createPrescription(prescriptionData);

      // Mark the task as completed
      await doctorService.updateTaskStatus(selectedTask._id, 'complete');

      alert('Prescription created and task marked as completed');
      setShowPrescriptionModal(false);

      // Reset form
      setPrescriptionForm({
        patientName: '',
        age: '',
        gender: '',
        diagnosis: '',
        medicines: [{ name: '', dosage: '', duration: '', notes: '' }],
        tests: '',
        advice: ''
      });

      fetchPendingTasks();
    } catch (error) {
      console.error('Error saving prescription:', error.message);
      alert('Failed to save prescription: ' + error.message);
    }
  };

  const handleTaskAction = async (taskId, action) => {
    try {
      console.log(`Performing ${action} on task ${taskId}`);
      // API call to update task
      // await fetch(`/api/tasks/${taskId}/${action}`, { method: 'POST' });

      // Refresh tasks
      fetchPendingTasks();
      setShowDetailsModal(false);
    } catch (error) {
      console.error(`Error performing ${action}:`, error);
    }
  };

  const handleViewDetails = (task) => {
    setSelectedTask(task);
    setShowDetailsModal(true);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'urgent': return '#ff0000';
      case 'high': return '#ff6b6b';
      case 'medium': return '#ffd93d';
      case 'low': return '#6bcf7f';
      default: return '#999';
    }
  };

  const getTaskIcon = (type) => {
    switch (type) {
      case 'appointment_approval': return <FaCalendarCheck />;
      case 'upcoming_appointment': return <FaCalendarCheck />;
      case 'report_review': return <FaFileAlt />;
      case 'prescription_renewal': return <FaFileAlt />;
      case 'patient_request': return <FaUserPlus />;
      case 'follow_up': return <FaClock />;
      case 'test_authorization': return <FaFileAlt />;
      case 'emergency_consult': return <FaExclamationTriangle />;
      default: return <FaBell />;
    }
  };

  const filteredTasks = tasks.filter(task => {
    if (filterType === 'all') return true;
    if (filterType === 'urgent') return task.priority === 'urgent' || task.priority === 'high';
    return task.task_type === filterType;
  });

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === 'priority') {
      const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    }
    if (sortBy === 'time') {
      return new Date(b.created_at) - new Date(a.created_at);
    }
    return 0;
  });

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading pending tasks...</p>
      </div>
    );
  }

  return (
    <div className="doctor-pending-tasks">
      <div className="tasks-header">
        <div className="header-content">
          <h1>Pending Tasks</h1>
          <div className="task-stats">
            <div className="stat-item urgent">
              <span className="stat-value">{tasks.filter(t => t.priority === 'urgent').length}</span>
              <span className="stat-label">Urgent</span>
            </div>
            <div className="stat-item high">
              <span className="stat-value">{tasks.filter(t => t.priority === 'high').length}</span>
              <span className="stat-label">High Priority</span>
            </div>
            <div className="stat-item total">
              <span className="stat-value">{tasks.length}</span>
              <span className="stat-label">Total Tasks</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Sort */}
      <div className="tasks-controls">
        <div className="filter-section">
          <label><FaFilter /> Filter by:</label>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Tasks</option>
            <option value="urgent">Urgent Only</option>
            <option value="appointment_approval">Appointment Approvals</option>
            <option value="upcoming_appointment">Scheduled Appointments</option>
            <option value="report_review">Reports</option>
            <option value="prescription_renewal">Prescriptions</option>
            <option value="patient_request">Patient Requests</option>
          </select>
        </div>

        <div className="sort-section">
          <label><FaSort /> Sort by:</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="sort-select"
          >
            <option value="priority">Priority</option>
            <option value="time">Time</option>
          </select>
        </div>
      </div>

      {/* Tasks Grid */}
      <div className="tasks-grid">
        {sortedTasks.length > 0 ? sortedTasks.map(task => (
          <div
            key={task._id}
            className={`task-card priority-${task.priority}`}
            style={{ borderLeftColor: getPriorityColor(task.priority) }}
          >
            <div className="task-header">
              <div className="task-icon">
                {getTaskIcon(task.task_type)}
              </div>
              <div className="task-info">
                <h3>{task.title}</h3>
                <p className="patient-name">{task.patient_name || 'N/A'}</p>
              </div>
              <div className={`priority-badge ${task.priority}`}>
                {task.priority}
              </div>
            </div>

            <div className="task-body">
              <p className="task-description">{task.description}</p>
              <div className="task-meta">
                <span className="time-elapsed">
                  <FaClock /> {formatTimeAgo(task.created_at)}
                </span>
              </div>
            </div>

            <div className="task-actions">
              {task.task_type === 'appointment_approval' && (
                <>
                  <button
                    className="action-btn approve"
                    onClick={() => handleTaskAction(task._id, 'approve')}
                  >
                    <FaCheckCircle /> Accept
                  </button>
                  <button
                    className="action-btn decline"
                    onClick={() => handleTaskAction(task._id, 'reject')}
                  >
                    <FaTimesCircle /> Decline
                  </button>
                </>
              )}
              {task.task_type === 'report_review' && (
                <button
                  className="action-btn review"
                  onClick={() => navigate(`/doctor/reports/${task._id}`)}
                >
                  <FaEye /> Review
                </button>
              )}
              {task.task_type === 'prescription_renewal' && (
                <>
                  <button
                    className="action-btn renew"
                    onClick={() => handleTaskAction(task._id, 'renew')}
                  >
                    Renew
                  </button>
                  <button
                    className="action-btn decline"
                    onClick={() => handleTaskAction(task._id, 'decline')}
                  >
                    Decline
                  </button>
                </>
              )}
              {task.task_type === 'upcoming_appointment' && (
                <>
                  <button
                    className="action-btn prescription"
                    onClick={() => handleGivePrescription(task)}
                  >
                    <FaPrescription /> Complete & Give Prescription
                  </button>
                  <button
                    className="action-btn view"
                    onClick={() => navigate('/doctor/appointments')}
                  >
                    <FaCalendarCheck /> View Appointment
                  </button>
                </>
              )}
              {task.task_type === 'emergency_consult' && (
                <button
                  className="action-btn urgent-action"
                  onClick={() => navigate(`/doctor/emergency/${task._id}`)}
                >
                  <FaExclamationTriangle /> Respond Now
                </button>
              )}
              {task.task_type !== 'upcoming_appointment' && (
                <button
                  className="action-btn view"
                  onClick={() => handleViewDetails(task)}
                >
                  <FaEye /> View
                </button>
              )}
            </div>
          </div>
        )) : (
          <div className="empty-tasks">
            <FaCheckCircle className="empty-icon" />
            <h3>All Caught Up!</h3>
            <p>No pending tasks at the moment.</p>
          </div>
        )}
      </div>

      {/* Task Details Modal */}
      {showDetailsModal && selectedTask && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Task Details</h2>
              <button
                className="modal-close"
                onClick={() => setShowDetailsModal(false)}
              >
                ×
              </button>
            </div>

            <div className="modal-body">
              <div className="task-detail-section">
                <div className="detail-row">
                  <span className="detail-label">Task Type:</span>
                  <span className="detail-value">
                    {selectedTask.title}
                  </span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Patient:</span>
                  <span className="detail-value">{selectedTask.patient_name || 'N/A'}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Priority:</span>
                  <span className={`priority-badge ${selectedTask.priority}`}>
                    {selectedTask.priority}
                  </span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Requested:</span>
                  <span className="detail-value">{formatTimeAgo(selectedTask.created_at)}</span>
                </div>
                <div className="detail-row full-width">
                  <span className="detail-label">Description:</span>
                  <p className="detail-description">{selectedTask.description}</p>
                </div>
              </div>

              <div className="modal-actions">
                {selectedTask.task_type === 'appointment_approval' && (
                  <>
                    <button
                      className="btn-primary"
                      onClick={() => handleTaskAction(selectedTask._id, 'approve')}
                    >
                      Approve
                    </button>
                    <button
                      className="btn-secondary"
                      onClick={() => handleTaskAction(selectedTask._id, 'reject')}
                    >
                      Reject
                    </button>
                  </>
                )}
                <button
                  className="btn-secondary"
                  onClick={() => setShowDetailsModal(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Prescription Modal */}
      {showPrescriptionModal && (
        <div className="modal-overlay" onClick={() => setShowPrescriptionModal(false)}>
          <div className="modal-content prescription-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create Prescription</h2>
              <button className="modal-close" onClick={() => setShowPrescriptionModal(false)}>×</button>
            </div>
            <form onSubmit={handleSubmitPrescription} className="prescription-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Patient Name</label>
                  <input
                    type="text"
                    value={prescriptionForm.patientName}
                    disabled
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Age</label>
                  <input
                    type="number"
                    value={prescriptionForm.age}
                    onChange={(e) => setPrescriptionForm({ ...prescriptionForm, age: e.target.value })}
                    required
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Gender</label>
                  <select
                    value={prescriptionForm.gender}
                    onChange={(e) => setPrescriptionForm({ ...prescriptionForm, gender: e.target.value })}
                    required
                    className="form-input"
                  >
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Diagnosis / Problem Description</label>
                <textarea
                  value={prescriptionForm.diagnosis}
                  onChange={(e) => setPrescriptionForm({ ...prescriptionForm, diagnosis: e.target.value })}
                  required
                  className="form-textarea"
                  rows="3"
                  placeholder="Enter diagnosis and problem description..."
                ></textarea>
              </div>

              <div className="medicines-section">
                <div className="section-header">
                  <h3>Medicines</h3>
                  <button type="button" className="add-medicine-btn" onClick={addMedicine}>
                    <FaPlus /> Add Medicine
                  </button>
                </div>
                {prescriptionForm.medicines.map((medicine, index) => (
                  <div key={index} className="medicine-row">
                    <input
                      type="text"
                      placeholder="Medicine Name"
                      value={medicine.name}
                      onChange={(e) => updateMedicine(index, 'name', e.target.value)}
                      className="form-input"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Dosage"
                      value={medicine.dosage}
                      onChange={(e) => updateMedicine(index, 'dosage', e.target.value)}
                      className="form-input"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Duration"
                      value={medicine.duration}
                      onChange={(e) => updateMedicine(index, 'duration', e.target.value)}
                      className="form-input"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Notes"
                      value={medicine.notes}
                      onChange={(e) => updateMedicine(index, 'notes', e.target.value)}
                      className="form-input"
                    />
                    {prescriptionForm.medicines.length > 1 && (
                      <button
                        type="button"
                        className="remove-medicine-btn"
                        onClick={() => removeMedicine(index)}
                      >
                        <FaTrash />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="form-group">
                <label>Tests Recommended (Optional)</label>
                <textarea
                  value={prescriptionForm.tests}
                  onChange={(e) => setPrescriptionForm({ ...prescriptionForm, tests: e.target.value })}
                  className="form-textarea"
                  rows="2"
                  placeholder="Enter recommended tests..."
                ></textarea>
              </div>

              <div className="form-group">
                <label>Additional Advice (Optional)</label>
                <textarea
                  value={prescriptionForm.advice}
                  onChange={(e) => setPrescriptionForm({ ...prescriptionForm, advice: e.target.value })}
                  className="form-textarea"
                  rows="3"
                  placeholder="Enter lifestyle changes, dietary advice, follow-up instructions..."
                ></textarea>
              </div>

              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowPrescriptionModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <FaSave /> Save & Complete Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorPendingTasks;