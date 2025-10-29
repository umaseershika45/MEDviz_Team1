// contact.js
import React from 'react';
import './contact.css';

const Contact = () => {
  return (
    <section className="contact-section" id="contact">
      <h2 className="contact-heading">Get in touch</h2>
      <div className="contact-container">
        <div className="contact-left">
          <h3>Still have questions?<br />Write to us below.</h3>
          <p>
            Please feel free to reach out to us using the form below. Our dedicated team is ready to provide you with the information and support you need. We value your feedback and look forward to hearing from you.
          </p>
        </div>
        <div className="contact-right">
          <h3>Ask us!</h3>
          <form className="contact-form">
            <input type="text" placeholder="Your name" required />
            <input type="email" placeholder="Your email" required />
            <textarea placeholder="Type your message" required></textarea>
            <button type="submit">Send Message</button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Contact;
