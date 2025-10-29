const express = require('express');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');

const router = express.Router();

// Get available doctors
router.get('/available', async (req, res) => {
  try {
    const doctors = await Doctor.find({}, '-password'); // Exclude password field

    // Map doctors to expected format with all details
    const availableDoctors = doctors.map(doctor => ({
      id: doctor._id.toString(),
      name: `Dr. ${doctor.full_name} ${doctor.last_name}`,
      age: doctor.dob ? new Date().getFullYear() - new Date(doctor.dob).getFullYear() : 'N/A',
      email: doctor.email,
      phone: doctor.phone,
      specialization: doctor.specialization || 'General Medicine',
      experience: doctor.experience || 'N/A',
      available_day: doctor.available_day || 'Monday-Friday',
      start_time: doctor.start_time || '9:00 AM',
      end_time: doctor.end_time || '5:00 PM',
      clinic_name: doctor.clinic_name || 'N/A',
      clinic_address: doctor.clinic_address || 'N/A',
      gender: doctor.gender,
      address: doctor.address,
      date: doctor.available_day ? `Available on ${doctor.available_day}` : 'Availability not specified',
      available: true, // Assuming all registered doctors are available for now
      cert_docs: doctor.cert_docs ? `/uploads/${doctor.cert_docs}` : null
    }));

    res.json(availableDoctors);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get available slots for a doctor
router.get('/:id/slots', async (req, res) => {
  try {
    const { id } = req.params;
    const { date, consultationType } = req.query;

    const doctor = await Doctor.findById(id);

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }

    // Get all appointments for the doctor on the specified date
    const existingAppointments = await Appointment.find({
      doctor_id: id,
      appointment_date: date,
      status: { $in: ['scheduled', 'pending', 'rescheduled'] }
    }).select('appointment_time');

    // Extract booked times
    const bookedTimes = existingAppointments.map(apt => apt.appointment_time);

    // Generate default time slots (9 AM to 5 PM)
    const allSlots = [
      '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
      '12:00 PM', '12:30 PM', '1:00 PM', '1:30 PM', '2:00 PM', '2:30 PM',
      '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM', '5:00 PM'
    ];

    // Filter out booked slots
    const availableSlots = allSlots.filter(slot => !bookedTimes.includes(slot));

    res.json({
      success: true,
      slots: availableSlots,
      date,
      consultationType
    });
  } catch (error) {
    console.error('Error fetching available slots:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching available slots',
      error: error.message
    });
  }
});

// Get doctor profile
router.get('/:id/profile', async (req, res) => {
  try {
    const { id } = req.params;

    const doctor = await Doctor.findById(id).select('-password');

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }

    // Calculate age
    const age = doctor.dob ?
      Math.floor((new Date() - new Date(doctor.dob)) / (365.25 * 24 * 60 * 60 * 1000)) :
      null;

    res.json({
      success: true,
      profile: {
        _id: doctor._id,
        name: `Dr. ${doctor.full_name} ${doctor.last_name}`,
        full_name: doctor.full_name,
        last_name: doctor.last_name,
        email: doctor.email,
        phone: doctor.phone,
        age,
        dob: doctor.dob,
        gender: doctor.gender,
        address: doctor.address,
        specialization: doctor.specialization,
        experience: doctor.experience,
        clinic_name: doctor.clinic_name,
        clinic_address: doctor.clinic_address,
        profile_picture: doctor.profile_picture,
        availability_schedule: doctor.availability_schedule || [],
        total_consultations: doctor.total_consultations || 0
      }
    });
  } catch (error) {
    console.error('Error fetching doctor profile:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching doctor profile',
      error: error.message
    });
  }
});

// Update doctor profile
router.put('/:id/profile', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      full_name,
      last_name,
      email,
      phone,
      address,
      specialization,
      experience,
      clinic_name,
      clinic_address
    } = req.body;

    const doctor = await Doctor.findByIdAndUpdate(
      id,
      {
        full_name,
        last_name,
        email,
        phone,
        address,
        specialization,
        experience,
        clinic_name,
        clinic_address
      },
      { new: true }
    ).select('-password');

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }

    res.json({
      success: true,
      message: 'Profile updated successfully',
      profile: doctor
    });
  } catch (error) {
    console.error('Error updating doctor profile:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating doctor profile',
      error: error.message
    });
  }
});

// Update availability schedule
router.put('/:id/availability', async (req, res) => {
  try {
    const { id } = req.params;
    const { availability_schedule } = req.body;

    const doctor = await Doctor.findByIdAndUpdate(
      id,
      { availability_schedule },
      { new: true }
    ).select('-password');

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }

    res.json({
      success: true,
      message: 'Availability updated successfully',
      availability_schedule: doctor.availability_schedule
    });
  } catch (error) {
    console.error('Error updating availability:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating availability',
      error: error.message
    });
  }
});

// Upload profile picture
router.post('/:id/profile-picture', async (req, res) => {
  try {
    const { id } = req.params;
    const { profile_picture } = req.body; // File path after upload

    const doctor = await Doctor.findByIdAndUpdate(
      id,
      { profile_picture },
      { new: true }
    ).select('-password');

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found'
      });
    }

    res.json({
      success: true,
      message: 'Profile picture updated successfully',
      profile_picture: doctor.profile_picture
    });
  } catch (error) {
    console.error('Error uploading profile picture:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading profile picture',
      error: error.message
    });
  }
});

// Get dashboard data/metrics
router.get('/:doctorId/dashboard', async (req, res) => {
  try {
    const { doctorId } = req.params;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    // Get metrics
    const totalConsultations = await Appointment.countDocuments({
      doctor_id: doctorId,
      status: 'completed'
    });

    const monthConsultations = await Appointment.countDocuments({
      doctor_id: doctorId,
      status: 'completed',
      appointment_date: { $gte: firstDayOfMonth }
    });

    const todayAppointments = await Appointment.countDocuments({
      doctor_id: doctorId,
      appointment_date: { $gte: today, $lt: tomorrow },
      status: { $in: ['scheduled', 'rescheduled'] }
    });

    const pendingApprovals = await Appointment.countDocuments({
      doctor_id: doctorId,
      status: 'pending'
    });

    // Update total_consultations in doctor profile
    await Doctor.findByIdAndUpdate(doctorId, {
      total_consultations: totalConsultations
    });

    res.json({
      success: true,
      metrics: {
        totalConsultations,
        monthConsultations,
        todayAppointments,
        pendingApprovals
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard metrics:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching dashboard metrics',
      error: error.message
    });
  }
});

module.exports = router;
