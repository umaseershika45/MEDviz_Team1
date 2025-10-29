import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Doctor Dashboard Theme
import "./components/doctor/doctorTheme.css";
import "./components/doctor/doctorColorOverride.css";

// Landing page components
import Header from "./components/landingpage/header/header";
import Home from "./components/landingpage/herohomepage/home";
import Service from "./components/landingpage/ourservice/service";
import About from "./components/landingpage/aboutus/about";
import Doctor from "./components/landingpage/doctors/doc";
import Getintouch from "./components/landingpage/getin/contact";
import Footer from "./components/landingpage/footer/footer";
import AdminLogin from './components/pages/AdminLogin/AdminLogin';

// Auth pages
import Login from "./components/pages/login/login";
import Register from "./components/pages/Register/register";

// Patient components
import PatientLayout from "./components/layouts/PatientLayout";
import HealthcareDashboard from "./components/patient/PatientDashboard/PatientDashboard";
import PatientProfile from "./components/patient/PatientProfile/PatientProfile";
import Reports from "./components/patient/Reports/Reports";
import FindDoctors from "./components/pages/FindDoctors";
import Chatbot from "./components/patient/Chatbot/Chatbot";
import FindDoctorPage from "./components/patient/AppointmentBooking/FindDoctorPage";
import MyAppointments from "./components/patient/MyAppointments/MyAppointments";
import Notifications from "./components/patient/Notifications/Notifications";

// Doctor components
import DoctorLayout from "./components/layouts/DoctorLayout";
import DoctorHome from "./components/doctor/DoctorHome/DoctorHome";
import DoctorPatients from "./components/doctor/DoctorPatients/DoctorPatients";
import DoctorAppointments from "./components/doctor/DoctorAppointments/DoctorAppointments";
import DoctorPendingTasks from "./components/doctor/DoctorPendingTasks/DoctorPendingTasks";
import DoctorNotifications from "./components/doctor/DoctorNotifications/DoctorNotifications";
import DoctorProfile from "./components/doctor/DoctorProfile/DoctorProfile";
import DoctorSettings from "./components/doctor/DoctorSettings/DoctorSettings";

// Admin components
import AdminLayout from "./components/admin/AdminLayout/AdminLayout";
import AdminHome from "./components/admin/AdminHome/AdminHome";
import AdminPatients from "./components/admin/AdminPatients/AdminPatients";
import AdminDoctors from "./components/admin/AdminDoctors/AdminDoctors";
import AdminAnalytics from "./components/admin/AdminAnalytics/AdminAnalytics";
import AdminMedicalRecords from "./components/admin/AdminMedicalRecords/AdminMedicalRecords";

function LandingLayout() {
  return (
    <div>
      <Header />
      <Home />
      <Service />
      <About />
      <Doctor />
      <Getintouch />
      <Footer />
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        {/* Landing page route */}
        <Route path="/" element={<LandingLayout />} />

        {/* Auth routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin-login" element={<AdminLogin />} />

        {/* Patient routes with layout wrapper */}
        <Route path="/patient" element={<PatientLayout />}>
          <Route path="dashboard" element={<HealthcareDashboard />} />
          <Route path="profile" element={<PatientProfile />} />
          <Route path="reports" element={<Reports />} />
          <Route path="appointments" element={<MyAppointments />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="chatbot" element={<Chatbot />} />
          <Route path="settings" element={<div>Settings Coming Soon</div>} />
          <Route path="finddoctors" element={<FindDoctorPage />} />
        </Route>

        {/* Doctor routes with layout wrapper */}
        <Route path="/doctor" element={<DoctorLayout />}>
          <Route path="home" element={<DoctorHome />} />
          <Route path="patients" element={<DoctorPatients />} />
          <Route path="appointments" element={<DoctorAppointments />} />
          <Route path="pending-tasks" element={<DoctorPendingTasks />} />
          <Route path="notifications" element={<DoctorNotifications />} />
          <Route path="profile" element={<DoctorProfile />} />
          <Route path="settings" element={<DoctorSettings />} />
          {/* Default doctor route */}
          <Route index element={<DoctorHome />} />
        </Route>

        {/* Admin routes with layout wrapper */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="home" element={<AdminHome />} />
          <Route path="patients" element={<AdminPatients />} />
          <Route path="doctors" element={<AdminDoctors />} />
          <Route path="analytics" element={<AdminAnalytics />} />
          <Route path="medical-records" element={<AdminMedicalRecords />} />
          {/* Default admin route */}
          <Route index element={<AdminHome />} />
        </Route>

        {/* Backward compatibility routes - redirect to new structure */}
        <Route path="/profile" element={<PatientProfile />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/appointments" element={<div>Appointments Coming Soon</div>} />
        <Route path="/chatbot" element={<Chatbot />} />
        <Route path="/settings" element={<div>Settings Coming Soon</div>} />
        <Route path="/finddoctors" element={<FindDoctorPage />} />

        {/* Default/fallback route */}
        <Route path="*" element={<LandingLayout />} />
      </Routes>
    </Router>
  );
}

export default App;