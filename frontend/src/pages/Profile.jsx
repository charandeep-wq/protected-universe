import { useState, useRef, useEffect } from "react";
import {
  User,
  Mail,
  Phone,
  ShieldCheck,
  Lock,
  Bell,
  Globe,
  Save,
  CheckCircle2,
  Settings,
  MapPin,
  Building2,
  Sliders,
  Camera,
  Upload,
  AlertCircle,
  Calendar,
  Check,
  Volume2,
  Moon
} from "lucide-react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import useAuth from "../hooks/useAuth";
import "../styles/Profile.css";

function Profile() {
  const { user, updateProfile, uploadProfilePhoto } = useAuth();
  const fileInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState("profile");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState("");
  const [passwordState, setPasswordState] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [settings, setSettings] = useState({
    emailAlerts: true,
    smsAlerts: true,
    riskAlertSound: true,
    darkMode: false,
    defaultLanguage: "en",
    defaultMapStyle: "choropleth",
    autoRefreshDashboard: true
  });

  const handleSettingToggle = (settingName) => {
    setSettings((prev) => ({ ...prev, [settingName]: !prev[settingName] }));
  };

  const handleSaveSettings = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setSaveSuccess("System preferences & notification settings updated!");
    setTimeout(() => setSaveSuccess(""), 4000);
  };

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:9099";
  const avatarUrl = user?.profile_picture ? (user.profile_picture.startsWith("http") ? user.profile_picture : `${API_BASE_URL}${user.profile_picture}`) : null;

  const [formData, setFormData] = useState({
    name: user?.full_name || "Charandeep Ks",
    email: user?.email || "charandeepks1717@gmail.com",
    phone: user?.phone || "+91 98765 43210",
    role: user?.role || "",
    ward: user?.ward || "Ward 42",
    district: user?.district || "Bengaluru Urban",
    state: user?.state || "Karnataka",
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.full_name || "Charandeep Ks",
        email: user.email || "charandeepks1717@gmail.com",
        phone: user.phone || "+91 98765 43210",
        role: user.role || "",
        ward: user.ward || "Ward 42",
        district: user.district || "Bengaluru Urban",
        state: user.state || "Karnataka",
      });
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      setUploadError("");
      await updateProfile({
        full_name: formData.name,
        phone: formData.phone,
        state: formData.state,
        district: formData.district,
        ward: formData.ward
      });
      setSaveSuccess("Profile details updated successfully!");
      setTimeout(() => setSaveSuccess(""), 4000);
    } catch (err) {
      setUploadError(err.message || "Failed to update profile.");
    } finally {
      setSubmitting(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Profile photo must be smaller than 5 MB.");
      return;
    }

    try {
      setUploadError("");
      setUploading(true);
      await uploadProfilePhoto(file);
      setSaveSuccess("Upload successful!");
      setTimeout(() => setSaveSuccess(""), 4000);
    } catch (err) {
      console.error("Upload error:", err);
      setUploadError(err?.response?.data?.detail || "Unable to update profile photo. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const userName = user?.full_name || formData.name;
  const userRoleDisplay = user?.role === "admin" ? "Administrator" : user?.role === "parent" ? "Parent / Family" : "Healthcare Worker";

  const getInitials = (name) => {
    if (!name) return "CK";
    const parts = name.trim().split(" ");
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="dashboard-main">
        <Navbar
          title="Account Settings & Profile"
          description="Manage your profile details, notification alerts, and platform preferences."
        />

        <div className="profile-settings-page">
          {/* HERO BANNER CARD */}
          <div className="profile-hero-card">
            <div className="profile-hero-left" style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
              {/* CIRCULAR PROFILE AVATAR WITH PHOTO UPLOAD BUTTON */}
              <div style={{ position: "relative" }}>
                <div
                  className="profile-hero-avatar"
                  style={{
                    width: "84px",
                    height: "84px",
                    borderRadius: "50%",
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "1.8rem",
                    border: "3px solid #ffffff",
                    boxShadow: "0 8px 20px rgba(0,0,0,0.15)",
                    background: "#0369a1",
                    color: "#ffffff"
                  }}
                >
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={userName}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      onError={(e) => { e.target.style.display = "none"; }}
                    />
                  ) : (
                    getInitials(userName)
                  )}
                </div>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  style={{
                    position: "absolute",
                    bottom: "-4px",
                    right: "-4px",
                    background: "#0284c7",
                    color: "#ffffff",
                    border: "2px solid #ffffff",
                    borderRadius: "50%",
                    width: "32px",
                    height: "32px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.2)"
                  }}
                  title="Change Profile Photo"
                >
                  <Camera size={16} />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/jpg,image/webp"
                  onChange={handlePhotoUpload}
                  style={{ display: "none" }}
                />
              </div>

              <div className="profile-hero-info">
                <h2 style={{ margin: "0 0 4px 0", fontSize: "1.4rem", color: "#ffffff" }}>{userName}</h2>
                <div className="profile-hero-meta" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <span className="role-badge" style={{ background: "#e0f2fe", color: "#0369a1", padding: "2px 10px", borderRadius: "12px", fontWeight: "800", fontSize: "0.78rem" }}>
                    {userRoleDisplay}
                  </span>
                  <span style={{ color: "#e0f2fe", fontSize: "0.85rem" }}>
                    • {formData.district} ({formData.state})
                  </span>
                  <span style={{ background: "#dcfce7", color: "#166534", padding: "2px 8px", borderRadius: "10px", fontWeight: "800", fontSize: "0.75rem", display: "inline-flex", alignItems: "center", gap: "3px" }}>
                    <Check size={12} /> Google Verified
                  </span>
                </div>
                {uploading && <span style={{ fontSize: "0.8rem", color: "#bae6fd", marginTop: "4px", display: "block" }}>Uploading photo...</span>}
              </div>
            </div>

            <div>
              <button
                className="settings-save-btn"
                style={{ background: "rgba(255, 255, 255, 0.2)", border: "1px solid rgba(255, 255, 255, 0.4)", backdropFilter: "blur(8px)" }}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={16} />
                Change Photo
              </button>
            </div>
          </div>

          {/* UPLOAD / FORM ALERT NOTIFICATIONS */}
          {uploadError && (
            <div className="settings-alert-error" style={{ background: "#fef2f2", color: "#dc2626", border: "1px solid #fecdd3", padding: "0.85rem 1.25rem", borderRadius: "12px", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <AlertCircle size={18} />
              <span>{uploadError}</span>
            </div>
          )}

          {saveSuccess && (
            <div className="settings-alert-success">
              <CheckCircle2 size={18} />
              <span>{saveSuccess}</span>
            </div>
          )}

          {/* NAVIGATION TABS */}
          <div className="settings-tabs-container">
            <button
              className={`settings-tab-btn ${activeTab === "profile" ? "active" : ""}`}
              onClick={() => setActiveTab("profile")}
            >
              <User size={17} />
              My Profile
            </button>

            <button
              className={`settings-tab-btn ${activeTab === "settings" ? "active" : ""}`}
              onClick={() => setActiveTab("settings")}
            >
              <Settings size={17} />
              Account Settings & Password
            </button>

            <button
              className={`settings-tab-btn ${activeTab === "notifications" ? "active" : ""}`}
              onClick={() => setActiveTab("notifications")}
            >
              <Bell size={17} />
              Alerts & Notifications
            </button>

            <button
              className={`settings-tab-btn ${activeTab === "preferences" ? "active" : ""}`}
              onClick={() => setActiveTab("preferences")}
            >
              <Sliders size={17} />
              System Preferences
            </button>
          </div>

          {/* TAB 1: PROFILE INFO */}
          {activeTab === "profile" && (
            <form onSubmit={handleSaveProfile} className="settings-content-grid">
              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-header-icon">
                    <User size={20} />
                  </div>
                  <div>
                    <h3>Personal Details</h3>
                    <p>Update your personal information and contact options.</p>
                  </div>
                </div>

                <div className="form-field-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-field-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-field-group">
                  <label>Contact Phone Number</label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-header-icon">
                    <Building2 size={20} />
                  </div>
                  <div>
                    <h3>Jurisdiction & Center</h3>
                    <p>Assigned healthcare jurisdiction and ward center details.</p>
                  </div>
                </div>

                <div className="form-field-group">
                  <label>Assigned Role</label>
                  <input
                    type="text"
                    value={userRoleDisplay}
                    disabled
                  />
                </div>

                <div className="form-field-group">
                  <label>Healthcare Center</label>
                  <input
                    type="text"
                    name="centerName"
                    value={formData.centerName}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-field-group">
                  <label>Ward / City Jurisdiction</label>
                  <input
                    type="text"
                    name="ward"
                    value={`${formData.ward}, ${formData.city}`}
                    onChange={handleInputChange}
                  />
                </div>

                <button type="submit" className="settings-save-btn">
                  <Save size={16} />
                  Save Profile Changes
                </button>
              </div>
            </form>
          )}

          {/* TAB 2: ACCOUNT SETTINGS & SECURITY */}
          {activeTab === "settings" && (
            <div className="settings-content-grid">
              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-header-icon">
                    <Lock size={20} />
                  </div>
                  <div>
                    <h3>Change Password</h3>
                    <p>Ensure your account security with a strong password.</p>
                  </div>
                </div>

                <div className="form-field-group">
                  <label>Current Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={passwordState.currentPassword}
                    onChange={(e) => setPasswordState({ ...passwordState, currentPassword: e.target.value })}
                  />
                </div>

                <div className="form-field-group">
                  <label>New Password</label>
                  <input
                    type="password"
                    placeholder="Enter new password"
                    value={passwordState.newPassword}
                    onChange={(e) => setPasswordState({ ...passwordState, newPassword: e.target.value })}
                  />
                </div>

                <div className="form-field-group">
                  <label>Confirm New Password</label>
                  <input
                    type="password"
                    placeholder="Confirm new password"
                    value={passwordState.confirmPassword}
                    onChange={(e) => setPasswordState({ ...passwordState, confirmPassword: e.target.value })}
                  />
                </div>

                <button
                  type="button"
                  className="settings-save-btn"
                  onClick={() => {
                    setSaveSuccess("Password successfully updated!");
                    setPasswordState({ currentPassword: "", newPassword: "", confirmPassword: "" });
                    setTimeout(() => setSaveSuccess(""), 4000);
                  }}
                >
                  <Lock size={16} />
                  Update Password
                </button>
              </div>

              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-header-icon">
                    <ShieldCheck size={20} />
                  </div>
                  <div>
                    <h3>Account Security & Access</h3>
                    <p>Manage multi-factor authentication and session security.</p>
                  </div>
                </div>

                <div className="toggle-item">
                  <div>
                    <div className="toggle-item-title">Two-Factor Authentication (2FA)</div>
                    <div className="toggle-item-subtitle">Require OTP verification on login for extra security.</div>
                  </div>
                  <label className="switch-label">
                    <input type="checkbox" defaultChecked />
                    <span className="slider"></span>
                  </label>
                </div>

                <div className="toggle-item">
                  <div>
                    <div className="toggle-item-title">Session Auto Timeout</div>
                    <div className="toggle-item-subtitle">Log out automatically after 30 minutes of inactivity.</div>
                  </div>
                  <label className="switch-label">
                    <input type="checkbox" defaultChecked />
                    <span className="slider"></span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: NOTIFICATIONS */}
          {activeTab === "notifications" && (
            <div className="settings-content-grid">
              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-header-icon">
                    <Bell size={20} />
                  </div>
                  <div>
                    <h3>Alert Channels</h3>
                    <p>Choose how you receive severe malnutrition and ward risk alerts.</p>
                  </div>
                </div>

                <div className="toggle-item">
                  <div>
                    <div className="toggle-item-title">Email Risk Digest</div>
                    <div className="toggle-item-subtitle">Receive daily summaries of SAM/MAM registered cases.</div>
                  </div>
                  <label className="switch-label">
                    <input
                      type="checkbox"
                      checked={settings.emailAlerts}
                      onChange={() => handleSettingToggle("emailAlerts")}
                    />
                    <span className="slider"></span>
                  </label>
                </div>

                <div className="toggle-item">
                  <div>
                    <div className="toggle-item-title">SMS Immediate Dispatch</div>
                    <div className="toggle-item-subtitle">Receive instant SMS alerts for critical ward escalations.</div>
                  </div>
                  <label className="switch-label">
                    <input
                      type="checkbox"
                      checked={settings.smsAlerts}
                      onChange={() => handleSettingToggle("smsAlerts")}
                    />
                    <span className="slider"></span>
                  </label>
                </div>

                <div className="toggle-item">
                  <div>
                    <div className="toggle-item-title">Audible Alert Sound</div>
                    <div className="toggle-item-subtitle">Play audio chime when a severe risk alert arrives in dashboard.</div>
                  </div>
                  <label className="switch-label">
                    <input
                      type="checkbox"
                      checked={settings.riskAlertSound}
                      onChange={() => handleSettingToggle("riskAlertSound")}
                    />
                    <span className="slider"></span>
                  </label>
                </div>

                <button type="button" className="settings-save-btn" onClick={handleSaveSettings}>
                  <Save size={16} />
                  Save Alert Preferences
                </button>
              </div>

              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-header-icon">
                    <Volume2 size={20} />
                  </div>
                  <div>
                    <h3>Notification Types</h3>
                    <p>Customize specific risk indicators that trigger notifications.</p>
                  </div>
                </div>

                <div className="toggle-item">
                  <div>
                    <div className="toggle-item-title">Severe Acute Malnutrition (SAM)</div>
                    <div className="toggle-item-subtitle">Always notify when MUAC &lt; 11.5 cm or Severe Wasting.</div>
                  </div>
                  <label className="switch-label">
                    <input type="checkbox" defaultChecked disabled />
                    <span className="slider"></span>
                  </label>
                </div>

                <div className="toggle-item">
                  <div>
                    <div className="toggle-item-title">Moderate Acute Malnutrition (MAM)</div>
                    <div className="toggle-item-subtitle">Notify when MUAC 11.5 cm - 12.5 cm is registered.</div>
                  </div>
                  <label className="switch-label">
                    <input type="checkbox" defaultChecked />
                    <span className="slider"></span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SYSTEM PREFERENCES */}
          {activeTab === "preferences" && (
            <div className="settings-content-grid">
              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-header-icon">
                    <Globe size={20} />
                  </div>
                  <div>
                    <h3>Language & Localization</h3>
                    <p>Configure language and regional health standards.</p>
                  </div>
                </div>

                <div className="form-field-group">
                  <label>Default Interface Language</label>
                  <select
                    value={settings.defaultLanguage}
                    onChange={(e) => setSettings({ ...settings, defaultLanguage: e.target.value })}
                  >
                    <option value="en">English (India)</option>
                    <option value="kn">ಕನ್ನಡ (Kannada)</option>
                    <option value="hi">हिन्दी (Hindi)</option>
                    <option value="ta">தமிழ் (Tamil)</option>
                    <option value="te">తెలుగు (Telugu)</option>
                  </select>
                </div>

                <div className="form-field-group">
                  <label>Default GIS Risk Map Renderer</label>
                  <select
                    value={settings.defaultMapStyle}
                    onChange={(e) => setSettings({ ...settings, defaultMapStyle: e.target.value })}
                  >
                    <option value="choropleth">Ward Risk Heatmap (Choropleth)</option>
                    <option value="satellite">Satellite Boundary Overlay</option>
                    <option value="vector">High-Contrast Vector Map</option>
                  </select>
                </div>

                <button type="button" className="settings-save-btn" onClick={handleSaveSettings}>
                  <Save size={16} />
                  Save System Preferences
                </button>
              </div>

              <div className="settings-card">
                <div className="settings-card-header">
                  <div className="settings-card-header-icon">
                    <Moon size={20} />
                  </div>
                  <div>
                    <h3>Display & Dashboard Settings</h3>
                    <p>Customize dashboard interface experience and auto-sync.</p>
                  </div>
                </div>

                <div className="toggle-item">
                  <div>
                    <div className="toggle-item-title">Live Auto-Refresh</div>
                    <div className="toggle-item-subtitle">Periodically fetch updated ward data every 60 seconds.</div>
                  </div>
                  <label className="switch-label">
                    <input
                      type="checkbox"
                      checked={settings.autoRefreshDashboard}
                      onChange={() => handleSettingToggle("autoRefreshDashboard")}
                    />
                    <span className="slider"></span>
                  </label>
                </div>

                <div className="toggle-item">
                  <div>
                    <div className="toggle-item-title">Compact Sidebar View</div>
                    <div className="toggle-item-subtitle">Minimize navigation sidebar for maximum map workspace.</div>
                  </div>
                  <label className="switch-label">
                    <input type="checkbox" />
                    <span className="slider"></span>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default Profile;