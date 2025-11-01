const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const path = require('path');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Admin = require('../models/Admin');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Patient Registration
router.post('/patients/register', upload.single('medical_reports'), async (req, res) => {
  try {
    const { full_name, last_name, email, phone, password, dob, gender, address, emergency_contact, blood_group, medical_history, current_medications, height, weight, bpm, agreed_terms } = req.body;

    // Validate required fields
    if (!full_name || !last_name || !email || !phone || !password || !dob || !gender || !address || !emergency_contact || !blood_group) {
      return res.status(400).json({ message: 'All required fields must be provided' });
    }

    // Check if patient already exists
    const existingPatient = await Patient.findOne({ email });
    if (existingPatient) {
      return res.status(400).json({ message: 'Patient with this email already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create patient
    const patient = new Patient({
      full_name,
      last_name,
      email,
      phone,
      password: hashedPassword,
      dob: new Date(dob),
      gender,
      address,
      emergency_contact,
      blood_group,
      medical_history,
      current_medications,
      medical_reports: req.file ? req.file.path : null,
      height,
      weight,
      bpm,
      agreed_terms: agreed_terms === 'true' || agreed_terms === true,
    });

    await patient.save();
    res.status(201).json({ message: 'Patient registered successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Doctor Registration
router.post('/doctors/register', upload.single('cert_docs'), async (req, res) => {
  try {
    const { full_name, last_name, email, phone, password, dob, gender, address, specialization, experience, available_day, start_time, end_time, clinic_name, clinic_address, agreed_terms, availability_schedule } = req.body;

    // Validate required fields
    if (!full_name || !last_name || !email || !phone || !password || !dob || !gender || !address) {
      return res.status(400).json({ message: 'All required fields must be provided' });
    }

    // Check if doctor already exists
    const existingDoctor = await Doctor.findOne({ email });
    if (existingDoctor) {
      return res.status(400).json({ message: 'Doctor with this email already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Parse availability schedule if provided
    let parsedAvailability = [];
    if (availability_schedule) {
      try {
        parsedAvailability = JSON.parse(availability_schedule);
      } catch (error) {
        console.error('Error parsing availability_schedule:', error);
      }
    }

    // Create doctor
    const doctor = new Doctor({
      full_name,
      last_name,
      email,
      phone,
      password: hashedPassword,
      dob: new Date(dob),
      gender,
      address,
      specialization,
      experience,
      available_day,
      start_time,
      end_time,
      clinic_name,
      clinic_address,
      cert_docs: req.file ? req.file.path : null,
      availability_schedule: parsedAvailability,
      agreed_terms: agreed_terms === 'true' || agreed_terms === true,
    });

    await doctor.save();
    res.status(201).json({
      message: 'Registration successful! Your account is pending admin approval. You will be able to login once approved.',
      status: 'pending',
      requiresApproval: true
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Patient Login
router.post('/patients/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find patient
    const patient = await Patient.findOne({ email });
    if (!patient) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, patient.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Generate JWT
    const token = jwt.sign({ id: patient._id, role: 'patient' }, process.env.JWT_SECRET || 'secret', { expiresIn: '1h' });

    // Return token and patient data (excluding password)
    res.json({
      message: 'Login successful',
      token,
      user: {
        _id: patient._id,
        full_name: patient.full_name,
        last_name: patient.last_name,
        email: patient.email,
        phone: patient.phone,
        role: 'patient'
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Doctor Login
router.post('/doctors/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find doctor
    const doctor = await Doctor.findOne({ email });
    if (!doctor) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, doctor.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Check if doctor is approved
    if (doctor.status === 'pending') {
      return res.status(403).json({
        message: 'Your account is pending approval. Please wait for admin to approve your registration.',
        status: 'pending'
      });
    }

    if (doctor.status === 'rejected') {
      return res.status(403).json({
        message: 'Your account has been rejected by the admin. Please contact support for more information.',
        status: 'rejected'
      });
    }

    if (doctor.status === 'deactivated') {
      return res.status(403).json({
        message: 'Your account has been deactivated. Please contact admin for reactivation.',
        status: 'deactivated'
      });
    }

    // Only allow login if status is 'approved'
    if (doctor.status !== 'approved') {
      return res.status(403).json({
        message: 'Your account is not active. Please contact admin.',
        status: doctor.status
      });
    }

    // Generate JWT
    const token = jwt.sign({ id: doctor._id, role: 'doctor' }, process.env.JWT_SECRET || 'secret', { expiresIn: '1h' });

    // Return token and doctor data (excluding password)
    res.json({
      message: 'Login successful',
      token,
      user: {
        _id: doctor._id,
        full_name: doctor.full_name,
        last_name: doctor.last_name,
        email: doctor.email,
        phone: doctor.phone,
        specialization: doctor.specialization,
        status: doctor.status,
        role: 'doctor'
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin Login
router.post('/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Find admin
    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: admin._id, role: 'admin', email: admin.email },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '8h' }
    );

    res.json({
      message: 'Admin login successful',
      token,
      admin: {
        id: admin._id,
        email: admin.email,
        full_name: admin.full_name
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin Registration (Optional - for creating initial admin)
router.post('/admin/register', async (req, res) => {
  try {
    const { email, password, full_name } = req.body;

    // Validate required fields
    if (!email || !password || !full_name) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return res.status(400).json({ message: 'Admin with this email already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create admin
    const admin = new Admin({
      email,
      password: hashedPassword,
      full_name,
    });

    await admin.save();
    res.status(201).json({ message: 'Admin registered successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
