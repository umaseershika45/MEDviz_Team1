import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './doc.css';

import doctorImage from './doctor.webp';

const doctors = [
  { name: 'Dr. Sarah Johnson', specialty: 'Cardiologist', image: doctorImage, experience: '15+ Years', patients: '2000+' },
  { name: 'Dr. Michael Chen', specialty: 'Neurologist', image: doctorImage, experience: '12+ Years', patients: '1800+' },
  { name: 'Dr. Emily Brown', specialty: 'Pediatrician', image: doctorImage, experience: '10+ Years', patients: '2500+' },
  { name: 'Dr. James Wilson', specialty: 'Orthopedic', image: doctorImage, experience: '18+ Years', patients: '1500+' },
  { name: 'Dr. Lisa Anderson', specialty: 'Dermatologist', image: doctorImage, experience: '14+ Years', patients: '2200+' },
  { name: 'Dr. Robert Martinez', specialty: 'Psychiatrist', image: doctorImage, experience: '16+ Years', patients: '1900+' },
  { name: 'Dr. Jennifer Lee', specialty: 'Gynecologist', image: doctorImage, experience: '11+ Years', patients: '2100+' },
  { name: 'Dr. David Taylor', specialty: 'Oncologist', image: doctorImage, experience: '20+ Years', patients: '1600+' },
  { name: 'Dr. Amanda White', specialty: 'Radiologist', image: doctorImage, experience: '13+ Years', patients: '1700+' },
];

const DoctorCard = ({ name, specialty, image, experience, patients, isActive, onBookAppointment }) => (
  <div className={`doctor-carousel-card ${isActive ? 'active' : ''}`}>
    <div className="doctor-card-inner">
      <div className="doctor-avatar">
        <div className="avatar-circle">
          <img src={image} alt={name} />
        </div>
      </div>
      <div className="doctor-info">
        <div className="doctor-badge">{specialty}</div>
        <h3 className="doctor-name">{name}</h3>
        <div className="doctor-stats">
          <div className="stat">
            <span className="stat-icon">⏱️</span>
            <span className="stat-label">Experience</span>
            <span className="stat-value">{experience}</span>
          </div>
          <div className="stat">
            <span className="stat-icon">👥</span>
            <span className="stat-label">Patients</span>
            <span className="stat-value">{patients}</span>
          </div>
        </div>
        <button className="book-btn" onClick={onBookAppointment}>Book Appointment</button>
      </div>
    </div>
  </div>
);

const DoctorsSection = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % doctors.length);
    }, 3500);

    return () => clearInterval(interval);
  }, []);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % doctors.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + doctors.length) % doctors.length);
  };

  const goToSlide = (index) => {
    setCurrentIndex(index);
  };

  const handleBookAppointment = () => {
    navigate('/login');
  };

  const getVisibleDoctors = () => {
    const visible = [];
    for (let i = -1; i <= 1; i++) {
      const index = (currentIndex + i + doctors.length) % doctors.length;
      visible.push({
        ...doctors[index],
        originalIndex: index,
        isActive: i === 0,
        position: i
      });
    }
    return visible;
  };

  return (
    <section className="doctor-section" id="doctors">
      <div className="section-header">
        <h2>Meet Our Expert Doctors</h2>
        <p className="section-subtitle">World-class healthcare professionals dedicated to your wellbeing</p>
      </div>

      <div className="carousel-container">
        <button className="carousel-btn prev" onClick={prevSlide} aria-label="Previous doctor">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <div className="doctor-carousel">
          <div className="carousel-track">
            {getVisibleDoctors().map((doc) => (
              <DoctorCard
                key={`${doc.originalIndex}-${doc.position}`}
                name={doc.name}
                specialty={doc.specialty}
                image={doc.image}
                experience={doc.experience}
                patients={doc.patients}
                isActive={doc.isActive}
                onBookAppointment={handleBookAppointment}
              />
            ))}
          </div>
        </div>

        <button className="carousel-btn next" onClick={nextSlide} aria-label="Next doctor">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      <div className="carousel-indicators">
        {doctors.map((_, index) => (
          <button
            key={index}
            className={`indicator ${index === currentIndex ? 'active' : ''}`}
            onClick={() => goToSlide(index)}
            aria-label={`Go to doctor ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
};

export default DoctorsSection;
