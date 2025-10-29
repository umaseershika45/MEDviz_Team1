const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');

// Get all notifications for a doctor
router.get('/doctor/:doctorId', async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { limit = 50 } = req.query;

    const notifications = await Notification.find({ doctor_id: doctorId })
      .populate('patient_id', 'full_name last_name')
      .sort({ created_at: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      notifications
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching notifications',
      error: error.message
    });
  }
});

// Get unread notification count
router.get('/unread/:doctorId', async (req, res) => {
  try {
    const { doctorId } = req.params;

    const count = await Notification.countDocuments({
      doctor_id: doctorId,
      is_read: false
    });

    res.json({
      success: true,
      count
    });
  } catch (error) {
    console.error('Error fetching unread count:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching unread count',
      error: error.message
    });
  }
});

// Mark notification as read
router.put('/:id/read', async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await Notification.findByIdAndUpdate(
      id,
      { is_read: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    res.json({
      success: true,
      message: 'Notification marked as read',
      notification
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({
      success: false,
      message: 'Error marking notification as read',
      error: error.message
    });
  }
});

// Mark all notifications as read for a doctor
router.put('/mark-all-read/:doctorId', async (req, res) => {
  try {
    const { doctorId } = req.params;

    await Notification.updateMany(
      { doctor_id: doctorId, is_read: false },
      { is_read: true }
    );

    res.json({
      success: true,
      message: 'All notifications marked as read'
    });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({
      success: false,
      message: 'Error marking all notifications as read',
      error: error.message
    });
  }
});

// Create a notification (for testing or manual creation)
router.post('/', async (req, res) => {
  try {
    const {
      doctor_id,
      patient_id,
      patient_name,
      message,
      type
    } = req.body;

    const notification = new Notification({
      doctor_id,
      patient_id,
      patient_name,
      message,
      type
    });

    await notification.save();

    res.status(201).json({
      success: true,
      message: 'Notification created successfully',
      notification
    });
  } catch (error) {
    console.error('Error creating notification:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating notification',
      error: error.message
    });
  }
});

// Get all notifications for a patient
router.get('/patient/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    const { limit = 50 } = req.query;

    const notifications = await Notification.find({ patient_id: patientId })
      .populate('doctor_id', 'full_name last_name specialization')
      .sort({ created_at: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      notifications
    });
  } catch (error) {
    console.error('Error fetching patient notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching patient notifications',
      error: error.message
    });
  }
});

// Get unread notification count for patient
router.get('/patient/unread/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;

    const count = await Notification.countDocuments({
      patient_id: patientId,
      is_read: false
    });

    res.json({
      success: true,
      count
    });
  } catch (error) {
    console.error('Error fetching unread count for patient:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching unread count',
      error: error.message
    });
  }
});

// Mark all notifications as read for a patient
router.put('/patient/:patientId/read-all', async (req, res) => {
  try {
    const { patientId } = req.params;

    await Notification.updateMany(
      { patient_id: patientId, is_read: false },
      { is_read: true }
    );

    res.json({
      success: true,
      message: 'All notifications marked as read'
    });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({
      success: false,
      message: 'Error marking all notifications as read',
      error: error.message
    });
  }
});

// Delete a notification
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await Notification.findByIdAndDelete(id);

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    res.json({
      success: true,
      message: 'Notification deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting notification',
      error: error.message
    });
  }
});

module.exports = router;
