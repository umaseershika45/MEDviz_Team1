
import React from "react";
import { Link } from "react-router-dom";
import "./header.css";

const Header = () => {
  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="brand">
          <span className="brand-title">MEDVIZ</span>
        </Link>

        <div className="header-right">
          <nav className="nav">
            <a href="#home" className="nav-link">Home</a>
            <a href="#about" className="nav-link">About</a>
            <a href="#services" className="nav-link">Services</a>
            <a href="#doctors" className="nav-link">Doctors</a>
            <a href="#contact" className="nav-link">Contact</a>
          </nav>

          <Link to="/login" className="btn-ghost">
            Login
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Header;
