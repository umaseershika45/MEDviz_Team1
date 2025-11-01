import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../../../api/axiosConfig";
import AvailabilityGrid from "../../shared/AvailabilityGrid/AvailabilityGrid";
import "./register.css";

function Register() {
  const navigate = useNavigate();
  const [role, setRole] = useState("patient");
  const [currentStep, setCurrentStep] = useState(1);
  const [form, setForm] = useState({
    full_name: "", last_name: "", email: "", phone: "", password: "", confirm_password: "",
    dob: "", gender: "", address: "",
    emergency_contact: "", blood_group: "", medical_history: "", current_medications: "",
    height: "", weight: "", bpm: "",
    specialization: "", experience: "", available_day: "",
    start_time: "", end_time: "", clinic_name: "", clinic_address: ""
  });
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [validationErrors, setValidationErrors] = useState({
    full_name: "", last_name: "", email: "", phone: "", emergency_contact: ""
  });

  // Initialize availability schedule for doctors
  const initializeAvailability = () => {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const timeSlots = ['8AM', '9AM', '10AM', '11AM', '12PM', '1PM', '2PM', '3PM', '4PM', '5PM', '6PM', '7PM', '8PM', '9PM', '10PM', '11PM'];
    const availability = {};
    days.forEach(day => {
      availability[day] = {};
      timeSlots.forEach(time => {
        availability[day][time] = false;
      });
    });
    return availability;
  };

  const [availability, setAvailability] = useState(initializeAvailability());

  // Track completion of each step
  const isStep1Complete = form.full_name && form.last_name && form.email && form.phone && form.dob && form.gender && form.address;
  const isStep1Partial = (form.full_name || form.last_name || form.email || form.phone || form.dob || form.gender || form.address) && !isStep1Complete;

  const isStep2Complete = form.password && form.confirm_password && form.password === form.confirm_password;
  const isStep2Partial = (form.password || form.confirm_password) && !isStep2Complete;

  const isStep3Complete = role === "patient"
    ? (form.emergency_contact && form.blood_group)
    : (form.specialization && form.experience);
  const isStep3Partial = role === "patient"
    ? ((form.emergency_contact || form.blood_group) && !isStep3Complete)
    : ((form.specialization || form.experience) && !isStep3Complete);

  const nextStep = () => {
    if (currentStep < 4) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  // Validation functions
  const validateName = (name, value) => {
    const nameRegex = /^[A-Za-z\s]+$/;
    if (!value) return "";
    if (!nameRegex.test(value)) {
      return "Only letters and spaces are allowed";
    }
    return "";
  };

  const validateEmail = (value) => {
    if (!value) return "";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      return "Enter a valid email address (example@domain.com)";
    }
    return "";
  };

  const validatePhone = (value) => {
    if (!value) return "";
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(value)) {
      return "Enter a valid 10-digit phone number";
    }
    return "";
  };

  const handleChange = e => {
    const { name, value } = e.target;

    // For phone and emergency contact - allow only digits and limit to 10
    if (name === "phone" || name === "emergency_contact") {
      const digitsOnly = value.replace(/\D/g, '').slice(0, 10);
      setForm({ ...form, [name]: digitsOnly });
      setValidationErrors({ ...validationErrors, [name]: validatePhone(digitsOnly) });
      return;
    }

    // For name fields - validate letters and spaces only
    if (name === "full_name" || name === "last_name") {
      setForm({ ...form, [name]: value });
      setValidationErrors({ ...validationErrors, [name]: validateName(name, value) });
      return;
    }

    // For email - validate email format
    if (name === "email") {
      setForm({ ...form, [name]: value });
      setValidationErrors({ ...validationErrors, [name]: validateEmail(value) });
      return;
    }

    // For all other fields - no validation
    setForm({ ...form, [name]: value });
  };

  const handleFileChange = e => setFile(e.target.files[0]);

  const toggleAvailability = (day, time) => {
    setAvailability(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        [time]: !prev[day][time]
      }
    }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    if (form.password !== form.confirm_password) {
      setMessage("Passwords do not match");
      return;
    }
    try {
      const formData = new FormData();
      Object.keys(form).forEach(key => formData.append(key, form[key]));
      if (file) formData.append(role === "patient" ? "medical_reports" : "cert_docs", file);

      // Add availability schedule for doctors
      if (role === "doctor") {
        const availabilityArray = [];
        Object.keys(availability).forEach(day => {
          Object.keys(availability[day]).forEach(timeSlot => {
            availabilityArray.push({
              day,
              time_slot: timeSlot,
              is_available: availability[day][timeSlot]
            });
          });
        });
        formData.append('availability_schedule', JSON.stringify(availabilityArray));
      }

      const url = `/auth/${role === "patient" ? "patients" : "doctors"}/register`;
      const res = await API.post(url, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setMessage(res.data.message);

      // Handle different navigation based on role and approval requirement
      if (role === "doctor" && res.data.requiresApproval) {
        // Show success message and redirect to login after a delay
        setTimeout(() => {
          navigate("/login");
        }, 3000);
      } else {
        // Patient registration - navigate to dashboard
        navigate(role === "patient" ? "/patient/dashboard" : "/login");
      }
    } catch (err) {
      setMessage(err.response?.data?.message || "Error");
    }
  };

  return (
    <div className="register-container">
      <div className="register-left">
        <div className="register-header">
          <h1 className="register-title">Join MEDviz</h1>
          <p className="register-subtitle">Start your healthcare journey with us</p>
        </div>
        <div className="register-decorative">
          <div className="step-indicator">
            <div className="step">
              <div className={`step-number ${isStep1Complete ? 'completed' : isStep1Partial ? 'partial' : ''}`}>
                {!isStep1Complete && '1'}
              </div>
              <div className="step-text">Personal Information</div>
            </div>
            <div className="step">
              <div className={`step-number ${isStep2Complete ? 'completed' : isStep2Partial ? 'partial' : ''}`}>
                {!isStep2Complete && '2'}
              </div>
              <div className="step-text">Account Security</div>
            </div>
            <div className="step">
              <div className={`step-number ${isStep3Complete ? 'completed' : isStep3Partial ? 'partial' : ''}`}>
                {!isStep3Complete && '3'}
              </div>
              <div className="step-text">{role === "patient" ? "Medical Information" : "Professional Information"}</div>
            </div>
            <div className="step">
              <div className="step-number">4</div>
              <div className="step-text">Terms & Completion</div>
            </div>
          </div>
        </div>
      </div>

      <div className="register-box">
        <div className="role-toggle">
          <button
            className={role === "patient" ? "active" : ""}
            onClick={() => setRole("patient")}
          >
            Patient
          </button>
          <button
            className={role === "doctor" ? "active" : ""}
            onClick={() => setRole("doctor")}
          >
            Doctor
          </button>
        </div>

        <form className="register-form" onSubmit={handleSubmit}>
          {currentStep === 1 && (
            <div className="form-section">
              <h3 className="section-title">Personal Information</h3>
              <div className="form-row">
                <div className="input-group">
                  <label>First Name</label>
                  <input name="full_name" value={form.full_name} placeholder="Enter first name" onChange={handleChange} required />
                  {validationErrors.full_name && <span className="validation-error">{validationErrors.full_name}</span>}
                </div>
                <div className="input-group">
                  <label>Last Name</label>
                  <input name="last_name" value={form.last_name} placeholder="Enter last name" onChange={handleChange} required />
                  {validationErrors.last_name && <span className="validation-error">{validationErrors.last_name}</span>}
                </div>
              </div>

              <div className="form-row">
                <div className="input-group">
                  <label>Email Address</label>
                  <input type="email" name="email" value={form.email} placeholder="Enter email" onChange={handleChange} required />
                  {validationErrors.email && <span className="validation-error">{validationErrors.email}</span>}
                </div>
                <div className="input-group">
                  <label>Phone Number</label>
                  <input name="phone" value={form.phone} placeholder="Enter 10-digit phone number" onChange={handleChange} required maxLength="10" />
                  {validationErrors.phone && <span className="validation-error">{validationErrors.phone}</span>}
                </div>
              </div>

              <div className="form-row">
                <div className="input-group">
                  <label>Date of Birth</label>
                  <input type="date" name="dob" value={form.dob} onChange={handleChange} required />
                </div>
                <div className="input-group">
                  <label>Gender</label>
                  <select name="gender" value={form.gender} onChange={handleChange} required>
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="input-group">
                <label>Address</label>
                <input name="address" value={form.address} placeholder="Enter full address" onChange={handleChange} required />
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="form-section">
              <h3 className="section-title">Account Security</h3>
              <div className="form-row">
                <div className="input-group">
                  <label>Password</label>
                  <input type="password" name="password" value={form.password} placeholder="Create password" onChange={handleChange} required />
                </div>
                <div className="input-group">
                  <label>Confirm Password</label>
                  <input type="password" name="confirm_password" value={form.confirm_password} placeholder="Confirm password" onChange={handleChange} required />
                </div>
              </div>
            </div>
          )}

          {currentStep === 3 && role === "patient" && (
            <div className="form-section">
              <h3 className="section-title">Medical Information</h3>
              <div className="form-row">
                <div className="input-group">
                  <label>Emergency Contact</label>
                  <input name="emergency_contact" value={form.emergency_contact} placeholder="Enter 10-digit emergency contact" onChange={handleChange} required maxLength="10" />
                  {validationErrors.emergency_contact && <span className="validation-error">{validationErrors.emergency_contact}</span>}
                </div>
                <div className="input-group">
                  <label>Blood Group</label>
                  <input name="blood_group" value={form.blood_group} placeholder="e.g., O+, A-, B+" onChange={handleChange} required />
                </div>
              </div>

              <div className="form-row">
                <div className="input-group">
                  <label>Height (Optional)</label>
                  <input name="height" value={form.height} placeholder="e.g., 5.8 ft or 175 cm" onChange={handleChange} />
                </div>
                <div className="input-group">
                  <label>Weight (Optional)</label>
                  <input name="weight" value={form.weight} placeholder="e.g., 67 kg or 150 lbs" onChange={handleChange} />
                </div>
              </div>

              <div className="form-row">
                <div className="input-group">
                  <label>BPM / Heart Rate (Optional)</label>
                  <input name="bpm" value={form.bpm} type="number" placeholder="e.g., 72" onChange={handleChange} />
                </div>
                <div className="input-group"></div>
              </div>

              <div className="input-group">
                <label>Medical History (Optional)</label>
                <textarea name="medical_history" value={form.medical_history} placeholder="Any existing conditions or allergies" onChange={handleChange} rows="3"></textarea>
              </div>

              <div className="input-group">
                <label>Current Medications (Optional)</label>
                <textarea name="current_medications" value={form.current_medications} placeholder="List any current medications" onChange={handleChange} rows="2"></textarea>
              </div>

              <div className="input-group">
                <label>Upload Medical Reports (Optional)</label>
                <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleFileChange} className="file-input" />
              </div>
            </div>
          )}

          {currentStep === 3 && role === "doctor" && (
            <div className="form-section">
              <h3 className="section-title">Professional Information</h3>
              <div className="form-row">
                <div className="input-group">
                  <label>Specialization</label>
                  <input name="specialization" value={form.specialization} placeholder="e.g., Cardiology, Dermatology" onChange={handleChange} />
                </div>
                <div className="input-group">
                  <label>Years of Experience</label>
                  <input name="experience" value={form.experience} type="number" placeholder="Years" onChange={handleChange} />
                </div>
              </div>

              <div className="form-row">
                <div className="input-group">
                  <label>Clinic/Hospital Name</label>
                  <input name="clinic_name" value={form.clinic_name} placeholder="Enter clinic name" onChange={handleChange} />
                </div>
                <div className="input-group">
                  <label>Clinic Address</label>
                  <input name="clinic_address" value={form.clinic_address} placeholder="Enter clinic address" onChange={handleChange} />
                </div>
              </div>

              <AvailabilityGrid
                availability={availability}
                onToggle={toggleAvailability}
              />

              <div className="input-group">
                <label>Upload License/Certificate</label>
                <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleFileChange} className="file-input" />
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="form-section">
              <h3 className="section-title">Review & Submit</h3>
              <div className="terms">
                <input type="checkbox" required id="terms" />
                <label htmlFor="terms">I agree to the Terms and Conditions and Privacy Policy</label>
              </div>
              {message && <p className="message">{message}</p>}
            </div>
          )}

          <div className="form-navigation">
            {currentStep > 1 && (
              <button type="button" className="nav-btn prev-btn" onClick={prevStep}>
                Previous
              </button>
            )}
            {currentStep < 4 ? (
              <button type="button" className="nav-btn next-btn" onClick={nextStep}>
                Next
              </button>
            ) : (
              <button type="submit" className="register-btn">Create Account</button>
            )}
          </div>
        </form>

        <p className="signin-text">
          Already have an account? <Link to="/login">Sign In</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;
