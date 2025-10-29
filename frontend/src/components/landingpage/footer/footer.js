import React from "react";
import "./footer.css";

const links = ["Home", "About", "Services", "Doctors", "Contact"];
const legal = ["Privacy Policy", "Terms of Service"];
const socialIcons = ["twitter", "github", "instagram"];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <h3>MEDviz</h3>
          <p>Simple, fast, and reliable web solutions. Stay connected for updates and releases.</p>
          <div className="social-icons">
            {socialIcons.map((icon) => (
              <a key={icon} href="#" className={`social-icon fab fa-${icon}`}></a>
            ))}
          </div>
        </div>

        <div>
          <h4>Quick Links</h4>
          <ul>
            {links.map((l) => (
              <li key={l}>
                <a href={"#" + l.toLowerCase()}>{l}</a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4>Address</h4>
          <p>
            Yanam, Kakinada, 52345 <br />
            medviz@gmail.com <br />
            +91 12345 67890
          </p>
        </div>

        <div>
          <h4>Legal</h4>
          <ul>
            {legal.map((item) => (
              <li key={item}>
                <a href="#">{item}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div>© 2025 MEDviz — All rights reserved</div>
        <div>© 2025 Team-1</div>
      </div>
    </footer>
  );
}
