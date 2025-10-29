import React, { useState, useEffect } from 'react';
import { FaShieldAlt, FaBell, FaClock, FaLock, FaSave } from 'react-icons/fa';
import './DoctorSettings.css';
import doctorService from '../../../services/doctorService';

const DoctorSettings = () => {
  const [settings, setSettings] = useState({
    twoFactorAuth: false,
    forcePasswordReset: true,
    blockSuspiciousLogin: true,
    sessionTimeout: '30',
    allowNotifications: true,
    emailNotifications: true,
    smsNotifications: false
  });
  const [loading, setLoading] = useState(true);
  const [doctorId, setDoctorId] = useState(null);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user'));
    if (userData) {
      const id = userData._id || userData.id;
      setDoctorId(id);
      fetchSettings(id);
    }
  }, []);

  const fetchSettings = async (docId) => {
    try {
      setLoading(true);
      const response = await doctorService.getDoctorSettings(docId);
      const settingsData = response.settings || response;

      setSettings({
        twoFactorAuth: settingsData.two_factor_enabled || false,
        forcePasswordReset: settingsData.password_reset_frequency === '90' || false,
        blockSuspiciousLogin: true, // Not in backend, keep default
        sessionTimeout: settingsData.session_timeout || '30',
        allowNotifications: settingsData.email_notifications || settingsData.sms_notifications || true,
        emailNotifications: settingsData.email_notifications || true,
        smsNotifications: settingsData.sms_notifications || false
      });
    } catch (error) {
      console.error('Error fetching settings:', error.message);
      // Keep default values if fetch fails
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    try {
      if (!doctorId) return;

      const settingsData = {
        two_factor_enabled: settings.twoFactorAuth,
        password_reset_frequency: settings.forcePasswordReset ? '90' : '0',
        session_timeout: settings.sessionTimeout,
        email_notifications: settings.emailNotifications,
        sms_notifications: settings.smsNotifications
      };

      await doctorService.updateDoctorSettings(doctorId, settingsData);
      alert('Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error.message);
      alert('Failed to save settings');
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading settings...</p>
      </div>
    );
  }

  return (
    <div className="doctor-settings">
      <div className="settings-header">
        <h1>Settings</h1>
      </div>

      <div className="settings-section">
        <h3><FaShieldAlt /> Security Settings</h3>
        <div className="setting-item">
          <div className="setting-info">
            <label>Enable Two-Factor Authentication</label>
            <p>Add an extra layer of security to your account</p>
          </div>
          <input
            type="checkbox"
            checked={settings.twoFactorAuth}
            onChange={(e) => setSettings({...settings, twoFactorAuth: e.target.checked})}
            className="toggle-switch"
          />
        </div>

        <div className="setting-item">
          <div className="setting-info">
            <label>Force Password Reset Every 90 Days</label>
            <p>Require password changes for enhanced security</p>
          </div>
          <input
            type="checkbox"
            checked={settings.forcePasswordReset}
            onChange={(e) => setSettings({...settings, forcePasswordReset: e.target.checked})}
            className="toggle-switch"
          />
        </div>

        <div className="setting-item">
          <div className="setting-info">
            <label>Block Suspicious Login Attempts</label>
            <p>Automatically block unusual login activity</p>
          </div>
          <input
            type="checkbox"
            checked={settings.blockSuspiciousLogin}
            onChange={(e) => setSettings({...settings, blockSuspiciousLogin: e.target.checked})}
            className="toggle-switch"
          />
        </div>
      </div>

      <div className="settings-section">
        <h3><FaClock /> Session Settings</h3>
        <div className="setting-item">
          <div className="setting-info">
            <label>Session Timeout</label>
            <p>Automatically log out after period of inactivity</p>
          </div>
          <select
            value={settings.sessionTimeout}
            onChange={(e) => setSettings({...settings, sessionTimeout: e.target.value})}
            className="setting-select"
          >
            <option value="15">15 minutes</option>
            <option value="30">30 minutes</option>
            <option value="60">1 hour</option>
            <option value="120">2 hours</option>
          </select>
        </div>
      </div>

      <div className="settings-section">
        <h3><FaBell /> Notification Settings</h3>
        <div className="setting-item">
          <div className="setting-info">
            <label>Allow Notifications</label>
            <p>Receive alerts for appointments and messages</p>
          </div>
          <input
            type="checkbox"
            checked={settings.allowNotifications}
            onChange={(e) => setSettings({...settings, allowNotifications: e.target.checked})}
            className="toggle-switch"
          />
        </div>
      </div>

      <button className="save-settings-btn" onClick={handleSaveSettings}>
        <FaSave /> Save Settings
      </button>
    </div>
  );
};

export default DoctorSettings;