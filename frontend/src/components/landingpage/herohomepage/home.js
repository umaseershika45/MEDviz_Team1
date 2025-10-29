import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import "./home.css";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="hero-section" id="home">
      <div className="hero-container">
        {/* Left Section */}
        <div className="hero-text">
          <motion.h1
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, type: "spring" }}
          >
            Your Health, Our Priority: Connect with Care.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3 }}
          >
            MedViz is your trusted partner for health. We help you detect
            emergencies early, connect with expert doctors, find nearby
            clinics, and get valuable health tips — anytime, anywhere.
          </motion.p>

          <div className="hero-buttons">
            {/* Book Appointment Button */}
            <motion.button
              className="btn-primary"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: [0, -5, 0] }}
              transition={{
                opacity: { duration: 0.6, delay: 0.5 },
                y: { duration: 2, repeat: Infinity, ease: "easeInOut" },
              }}
              whileHover={{ scale: 1.12, backgroundColor: "#0a2a5e", color: "#fff" }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/login')}
            >
              Book Appointment
            </motion.button>

            {/* Explore Services Button */}
            <motion.button
              className="btn-secondary"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: [0, -5, 0] }}
              transition={{
                opacity: { duration: 0.6, delay: 0.7 },
                y: { duration: 2, repeat: Infinity, ease: "easeInOut", delay: 0.2 },
              }}
              whileHover={{ scale: 1.12, backgroundColor: "#ff5722", color: "#fff" }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/login')}
            >
              Explore Services
            </motion.button>
          </div>
        </div>

        {/* Right Section */}
        <motion.div
          className="hero-image"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, delay: 0.5 }}
        >
          <img src="/doctor-consultation.png" alt="Doctor Consultation" />
        </motion.div>
      </div>
    </div>
  );
}
