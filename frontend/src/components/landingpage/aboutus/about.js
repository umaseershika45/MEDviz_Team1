import React from 'react';
import './about.css';

const About = () => {
  const cards = [
    {
      title: "How we Help?",
      content:
        "Our platform makes your healthcare journey simple and stress-free. Easily book doctor appointments with instant confirmations and reminders. Keep all your health records securely in one place, ready to access or share anytime. And whenever you need help – whether it’s scheduling, questions about your visits, or general medical advice – our 24/7 support team is always here for you.",
    },
    {
      title: "Why to Use?",
      content:
        "We bring patients and healthcare providers together on one seamless digital platform. Say goodbye to waiting rooms—consult with trusted, certified doctors online, anytime. Stay on top of your health with personalized reminders for medications, checkups, and vaccinations. From booking appointments to getting helpful health tips, everything you need is right here in one easy-to-use place.",
    },
    {
      title: "How Worthy?",
      content:
        "Choosing us means choosing reliable, tech-enabled healthcare that puts your time and well-being first. Enjoy affordable and transparent services with no hidden fees. Your medical data stays safe, encrypted, and shared only with your consent. Every feature is designed around your comfort and care, making it easier to stay on top of your health. That’s why thousands trust us to manage their daily healthcare needs.",
    },
  ];

  return (
    <div className="about-section" id="about"> {/* <-- ID added here */}
      <h2>About us</h2>
      <div className="about-cards">
        {cards.map((card, index) => (
          <div className="about-card" key={index}>
            <h3>{card.title}</h3>
            <p>{card.content}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default About;
