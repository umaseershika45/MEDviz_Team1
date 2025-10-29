const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const Notification = require('../models/Notification');
const Task = require('../models/Task');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');

// Helper function to parse appointment time string
const parseAppointmentTime = (timeString) => {
  const timeMatch = timeString.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!timeMatch) return null;

  let hours = parseInt(timeMatch[1]);
  const minutes = parseInt(timeMatch[2]);
  const meridiem = timeMatch[3];

  if (meridiem) {
    if (meridiem.toUpperCase() === 'PM' && hours !== 12) {
      hours += 12;
    } else if (meridiem.toUpperCase() === 'AM' && hours === 12) {
      hours = 0;
    }
  }

  return { hours, minutes };
};

// Helper function to auto-complete appointments that are 6+ hours past scheduled time
const autoCompleteOldAppointments = async (doctorId) => {
  try {
    const now = new Date();
    const sixHoursAgo = new Date(now.getTime() - (6 * 60 * 60 * 1000));

    // Find all scheduled appointments for this doctor
    const scheduledAppointments = await Appointment.find({
      doctor_id: doctorId,
      status: 'scheduled'
    });

    // Filter appointments that are more than 6 hours old
    const oldAppointments = scheduledAppointments.filter(appointment => {
      const appointmentDate = new Date(appointment.appointment_date);
      const timeParts = parseAppointmentTime(appointment.appointment_time);

      if (!timeParts) return false;

      appointmentDate.setHours(timeParts.hours, timeParts.minutes, 0, 0);
      return appointmentDate <= sixHoursAgo;
    });

    // Mark each old appointment as completed
    for (const appointment of oldAppointments) {
      appointment.status = 'completed';
      await appointment.save();

      // Also mark related tasks as completed
      await Task.updateMany(
        {
          related_appointment_id: appointment._id,
          status: 'pending'
        },
        { status: 'completed' }
      );

      console.log(`Auto-completed appointment ${appointment._id} for being 6+ hours past scheduled time`);
    }

    return oldAppointments.length;
  } catch (error) {
    console.error('Error auto-completing old appointments:', error);
    return 0;
  }
};

// Create a new appointment
router.post('/', async (req, res) => {
  try {
    const {
      patient_id,
      doctor_id,
      patient_name,
      service_type,
      appointment_date,
      appointment_time,
      reason
    } = req.body;

    const appointment = new Appointment({
      patient_id,
      doctor_id,
      patient_name,
      service_type,
      appointment_date,
      appointment_time,
      reason,
      status: 'pending'
    });

    await appointment.save();

    // Create notification for doctor
    const notification = new Notification({
      doctor_id,
      patient_id,
      patient_name,
      appointment_id: appointment._id,
      message: `New appointment request from ${patient_name}`,
      type: 'appointment',
      status: 'pending'
    });
    await notification.save();

    // Create task for doctor to approve appointment
    const task = new Task({
      doctor_id,
      patient_id,
      patient_name,
      assigned_to: 'doctor',
      task_type: 'appointment_approval',
      title: 'Appointment Approval',
      description: `Review and approve appointment request from ${patient_name}`,
      priority: 'high',
      related_appointment_id: appointment._id
    });
    await task.save();

    res.status(201).json({
      success: true,
      message: 'Appointment created successfully',
      appointment
    });
  } catch (error) {
    console.error('Error creating appointment:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating appointment',
      error: error.message
    });
  }
});

// Book appointment endpoint (for patient appointment booking)
router.post('/book', async (req, res) => {
  try {
    const {
      patientId,
      doctorId,
      doctorName,
      patientName,
      date,
      time,
      consultationType,
      reason,
      symptoms,
      notes,
      status
    } = req.body;

    // Create appointment with the provided data
    const appointment = new Appointment({
      patient_id: patientId,
      doctor_id: doctorId,
      patient_name: patientName || 'Patient',
      service_type: consultationType || 'In-Person Consultation',
      appointment_date: date,
      appointment_time: time,
      reason: reason || symptoms || 'General Consultation',
      status: status || 'pending',
      meeting_notes: notes || ''
    });

    await appointment.save();

    // Create notification for doctor
    const notification = new Notification({
      doctor_id: doctorId,
      patient_id: patientId,
      patient_name: patientName || 'Patient',
      appointment_id: appointment._id,
      message: `New appointment request from ${patientName || 'a patient'}`,
      type: 'appointment',
      status: 'pending'
    });
    await notification.save();

    // Create task for doctor to approve appointment
    const task = new Task({
      doctor_id: doctorId,
      patient_id: patientId,
      patient_name: patientName || 'Patient',
      assigned_to: 'doctor',
      task_type: 'appointment_approval',
      title: 'Appointment Approval',
      description: `Review and approve appointment request from ${patientName || 'a patient'}`,
      priority: 'high',
      related_appointment_id: appointment._id
    });
    await task.save();

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      appointmentId: appointment._id,
      data: appointment
    });
  } catch (error) {
    console.error('Error booking appointment:', error);
    res.status(500).json({
      success: false,
      message: 'Error booking appointment',
      error: error.message
    });
  }
});

// Get upcoming appointments for a doctor
router.get('/upcoming/:doctorId', async (req, res) => {
  try {
    const { doctorId } = req.params;
    const currentDate = new Date();

    // Auto-complete appointments that are 6+ hours past scheduled time
    await autoCompleteOldAppointments(doctorId);

    const appointments = await Appointment.find({
      doctor_id: doctorId,
      appointment_date: { $gte: currentDate },
      status: 'scheduled'
    })
    .populate('patient_id', 'full_name last_name email phone')
    .sort({ appointment_date: 1, appointment_time: 1 })
    .limit(10);

    res.json({
      success: true,
      appointments
    });
  } catch (error) {
    console.error('Error fetching upcoming appointments:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching upcoming appointments',
      error: error.message
    });
  }
});

// Get all appointments for a doctor
router.get('/doctor/:doctorId', async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { status } = req.query; // Optional filter by status

    // Auto-complete appointments that are 6+ hours past scheduled time
    await autoCompleteOldAppointments(doctorId);

    const query = { doctor_id: doctorId };
    if (status) {
      query.status = status;
    }

    const appointments = await Appointment.find(query)
      .populate('patient_id', 'full_name last_name email phone')
      .sort({ appointment_date: -1, appointment_time: -1 });

    res.json({
      success: true,
      appointments
    });
  } catch (error) {
    console.error('Error fetching appointments:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching appointments',
      error: error.message
    });
  }
});

// Approve an appointment
router.post('/:id/approve', async (req, res) => {
  try {
    const { id } = req.params;
    const { meeting_link, meeting_notes } = req.body;

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    appointment.status = 'scheduled';
    appointment.meeting_link = meeting_link;
    appointment.meeting_notes = meeting_notes;
    await appointment.save();

    // Get doctor information for the patient task
    const doctor = await Doctor.findById(appointment.doctor_id);
    const doctorName = doctor ? `Dr. ${doctor.full_name} ${doctor.last_name}` : 'Doctor';

    // Mark the original notification as processed
    await Notification.findOneAndUpdate(
      { appointment_id: id, type: 'appointment' },
      { status: 'processed' }
    );

    // Create notification for patient (approval) - only to patient
    const patientNotification = new Notification({
      doctor_id: appointment.doctor_id,
      patient_id: appointment.patient_id,
      patient_name: appointment.patient_name,
      appointment_id: appointment._id,
      message: `✅ Your appointment has been approved by ${doctorName} for ${new Date(appointment.appointment_date).toLocaleDateString()} at ${appointment.appointment_time}. Meeting link: ${meeting_link}`,
      type: 'appointment',
      status: 'pending'
    });
    await patientNotification.save();

    // Create alert notification for patient only
    const patientAlert = new Notification({
      doctor_id: appointment.doctor_id,
      patient_id: appointment.patient_id,
      patient_name: appointment.patient_name,
      appointment_id: appointment._id,
      message: `🔔 Appointment Confirmed! You have an appointment with ${doctorName} on ${new Date(appointment.appointment_date).toLocaleDateString()} at ${appointment.appointment_time}`,
      type: 'alert',
      status: 'pending'
    });
    await patientAlert.save();

    // Mark the doctor's approval task as completed
    await Task.findOneAndUpdate(
      { related_appointment_id: id, task_type: 'appointment_approval', assigned_to: 'doctor' },
      { status: 'completed' }
    );

    // Create a new pending task for doctor to track the scheduled appointment
    const doctorScheduledTask = new Task({
      doctor_id: appointment.doctor_id,
      patient_id: appointment.patient_id,
      patient_name: appointment.patient_name,
      assigned_to: 'doctor',
      task_type: 'upcoming_appointment',
      title: 'Scheduled Appointment',
      description: `Scheduled appointment with ${appointment.patient_name} on ${new Date(appointment.appointment_date).toLocaleDateString()} at ${appointment.appointment_time}. Meeting link: ${meeting_link}`,
      priority: 'medium',
      related_appointment_id: appointment._id
    });
    await doctorScheduledTask.save();

    // Create task for patient for the upcoming appointment
    const patientTask = new Task({
      doctor_id: appointment.doctor_id,
      patient_id: appointment.patient_id,
      patient_name: appointment.patient_name,
      doctor_name: doctorName,
      assigned_to: 'patient',
      task_type: 'upcoming_appointment',
      title: 'Upcoming Appointment',
      description: `You have an appointment with ${doctorName} on ${new Date(appointment.appointment_date).toLocaleDateString()} at ${appointment.appointment_time}. Please prepare necessary documents and join on time. Meeting link: ${meeting_link}`,
      priority: 'high',
      related_appointment_id: appointment._id
    });
    await patientTask.save();

    res.json({
      success: true,
      message: 'Appointment approved successfully',
      appointment
    });
  } catch (error) {
    console.error('Error approving appointment:', error);
    res.status(500).json({
      success: false,
      message: 'Error approving appointment',
      error: error.message
    });
  }
});

// Reject an appointment
router.post('/:id/reject', async (req, res) => {
  try {
    const { id } = req.params;
    const { rejection_reason } = req.body;

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    appointment.status = 'cancelled';
    appointment.cancellation_reason = rejection_reason || 'Rejected by doctor';
    await appointment.save();

    // Mark the original notification as processed
    await Notification.findOneAndUpdate(
      { appointment_id: id, type: 'appointment' },
      { status: 'processed' }
    );

    // Create notification for patient
    const notification = new Notification({
      doctor_id: appointment.doctor_id,
      patient_id: appointment.patient_id,
      patient_name: appointment.patient_name,
      appointment_id: appointment._id,
      message: `Your appointment request has been declined. Reason: ${appointment.cancellation_reason}`,
      type: 'appointment',
      status: 'processed'
    });
    await notification.save();

    // Update related task to completed
    await Task.findOneAndUpdate(
      { related_appointment_id: id, task_type: 'appointment_approval' },
      { status: 'completed' }
    );

    res.json({
      success: true,
      message: 'Appointment rejected successfully',
      appointment
    });
  } catch (error) {
    console.error('Error rejecting appointment:', error);
    res.status(500).json({
      success: false,
      message: 'Error rejecting appointment',
      error: error.message
    });
  }
});

// Reschedule an appointment
router.put('/:id/reschedule', async (req, res) => {
  try {
    const { id } = req.params;
    const { new_date, new_time, reschedule_reason } = req.body;

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    // Save original date and time
    appointment.original_date = appointment.appointment_date;
    appointment.original_time = appointment.appointment_time;

    // Update with new date and time
    appointment.appointment_date = new_date;
    appointment.appointment_time = new_time;
    appointment.status = 'rescheduled';
    appointment.meeting_notes = reschedule_reason || 'Rescheduled by doctor';
    await appointment.save();

    // Get doctor information
    const doctor = await Doctor.findById(appointment.doctor_id);
    const doctorName = doctor ? `Dr. ${doctor.full_name} ${doctor.last_name}` : 'Doctor';

    // Create notification for patient only
    const patientNotification = new Notification({
      doctor_id: appointment.doctor_id,
      patient_id: appointment.patient_id,
      patient_name: appointment.patient_name,
      appointment_id: appointment._id,
      message: `Your appointment has been rescheduled to ${new Date(new_date).toLocaleDateString()} at ${new_time}. Reason: ${reschedule_reason || 'Rescheduled by doctor'}`,
      type: 'appointment',
      status: 'pending'
    });
    await patientNotification.save();

    // Create alert notification for patient only
    const patientAlert = new Notification({
      doctor_id: appointment.doctor_id,
      patient_id: appointment.patient_id,
      patient_name: appointment.patient_name,
      appointment_id: appointment._id,
      message: `⚠️ Appointment Rescheduled! Your appointment with ${doctorName} has been moved to ${new Date(new_date).toLocaleDateString()} at ${new_time}`,
      type: 'alert',
      status: 'pending'
    });
    await patientAlert.save();

    res.json({
      success: true,
      message: 'Appointment rescheduled successfully',
      appointment
    });
  } catch (error) {
    console.error('Error rescheduling appointment:', error);
    res.status(500).json({
      success: false,
      message: 'Error rescheduling appointment',
      error: error.message
    });
  }
});

// Cancel an appointment
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { cancellation_reason } = req.body;

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    appointment.status = 'cancelled';
    appointment.cancellation_reason = cancellation_reason || 'Cancelled by doctor';
    await appointment.save();

    // Get doctor information
    const doctor = await Doctor.findById(appointment.doctor_id);
    const doctorName = doctor ? `Dr. ${doctor.full_name} ${doctor.last_name}` : 'Doctor';

    // Create notification for patient only
    const patientNotification = new Notification({
      doctor_id: appointment.doctor_id,
      patient_id: appointment.patient_id,
      patient_name: appointment.patient_name,
      appointment_id: appointment._id,
      message: `Your appointment has been cancelled. Reason: ${appointment.cancellation_reason}`,
      type: 'appointment',
      status: 'pending'
    });
    await patientNotification.save();

    // Create alert notification for patient only
    const patientAlert = new Notification({
      doctor_id: appointment.doctor_id,
      patient_id: appointment.patient_id,
      patient_name: appointment.patient_name,
      appointment_id: appointment._id,
      message: `❌ Appointment Cancelled! Your appointment with ${doctorName} on ${new Date(appointment.appointment_date).toLocaleDateString()} at ${appointment.appointment_time} has been cancelled. Reason: ${appointment.cancellation_reason}`,
      type: 'alert',
      status: 'pending'
    });
    await patientAlert.save();

    res.json({
      success: true,
      message: 'Appointment cancelled successfully',
      appointment
    });
  } catch (error) {
    console.error('Error cancelling appointment:', error);
    res.status(500).json({
      success: false,
      message: 'Error cancelling appointment',
      error: error.message
    });
  }
});

// Get appointment by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const appointment = await Appointment.findById(id)
      .populate('patient_id', 'full_name last_name email phone')
      .populate('doctor_id', 'full_name last_name specialization');

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found'
      });
    }

    res.json({
      success: true,
      appointment
    });
  } catch (error) {
    console.error('Error fetching appointment:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching appointment',
      error: error.message
    });
  }
});

module.exports = router;
