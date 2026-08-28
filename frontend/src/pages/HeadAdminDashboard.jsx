import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import axios from "axios";
import RiskMap from "../components/RiskMap";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as ReTooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import { 
  LayoutDashboard, 
  Map as MapIcon, 
  Users, 
  UserPlus, 
  FileText, 
  ShieldAlert, 
  LogOut,
  Building,
  Activity,
  Eye,
  EyeOff,
  CheckCircle2,
  ChevronDown,
  TrendingUp,
  ShieldCheck,
  UserCircle
} from "lucide-react";
import "../styles/HeadAdmin.css";

const API_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:9099";

function HeadAdminDashboard() {
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [districtAdmins, setDistrictAdmins] = useState([]);
  const [ashaWorkers, setAshaWorkers] = useState([]);
  const [riskSummary, setRiskSummary] = useState(null);
  const [ashaFilterState, setAshaFilterState] = useState("");
  const [ashaFilterDistrict, setAshaFilterDistrict] = useState("");
  const [mapFilters, setMapFilters] = useState({ state: "", district: "", riskLevel: "all" });
  const [selectedMapState, setSelectedMapState] = useState("");
  const [statesList, setStatesList] = useState([]);
  const [screeningTrends, setScreeningTrends] = useState([]);
  const [screeningDays, setScreeningDays] = useState(7);
  const [regions, setRegions] = useState([]);

  const [loading, setLoading] = useState(true);
  
  // Provision form state
  const [provisionForm, setProvisionForm] = useState({
    type: "district_admin",
    full_name: "",
    email: "",
    phone: "",
    password: "",
    state: "",
    district: "",
    ward: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [provisionLoading, setProvisionLoading] = useState(false);
  const [provisionSuccess, setProvisionSuccess] = useState(false);
  const [provisionError, setProvisionError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const authHeaders = { Authorization: `Bearer ${token}` };

  const fetchStats = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/head-admin/stats`, { headers: authHeaders });
      setStats(res.data.stats);
    } catch (e) { console.error("Stats fetch failed:", e); }
  }, [token]);

  const fetchUsers = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/head-admin/users?limit=200`, { headers: authHeaders });
      setUsersList(res.data.users || []);
    } catch (e) { console.error("Users fetch failed:", e); }
  }, [token]);

  const fetchAuditLogs = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/head-admin/audit-logs?limit=100`, { headers: authHeaders });
      setAuditLogs(res.data.audit_logs || []);
    } catch (e) { console.error("Audit logs fetch failed:", e); }
  }, [token]);

  const fetchDistrictAdmins = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/head-admin/monitoring/district-admins`, { headers: authHeaders });
      setDistrictAdmins(res.data.district_admins || []);
    } catch (e) { console.error("District admins fetch failed:", e); }
  }, [token]);

  const fetchAshaWorkers = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/head-admin/monitoring/asha-workers`, { headers: authHeaders });
      setAshaWorkers(res.data.asha_workers || []);
    } catch (e) { console.error("ASHA workers fetch failed:", e); }
  }, [token]);

  const fetchRiskSummary = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/head-admin/monitoring/risk-summary`, { headers: authHeaders });
      setRiskSummary(res.data.stats || null);
    } catch (e) { console.error("Risk summary fetch failed:", e); }
  }, [token]);

  const fetchRiskRegions = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/head-admin/monitoring/risk-map/regions`, { headers: authHeaders });
      setRegions(res.data.regions || []);
    } catch (e) { console.error("Risk regions fetch failed:", e); }
  }, [token]);

  const fetchScreeningTrends = useCallback(async () => {
    try {
      const stateParam = selectedMapState ? `&state=${encodeURIComponent(selectedMapState)}` : "";
      const res = await axios.get(`${API_URL}/head-admin/monitoring/screening-trends?days=${screeningDays}${stateParam}`, { headers: authHeaders });
      const days = res.data.days || [];
      setScreeningTrends(days.map(d => ({
        date: new Date(d.date).toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
        screenings: d.screenings,
      })));
    } catch (e) { console.error("Screening trends fetch failed:", e); setScreeningTrends([]); }
  }, [token, screeningDays, selectedMapState]);

  const fetchStatesList = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/risk-map/states`);
      if (res.data.success && res.data.states) {
        setStatesList(res.data.states.sort());
      }
    } catch (e) { console.error("Failed to fetch states list:", e); }
  }, []);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await Promise.all([
          fetchStats(), fetchUsers(), fetchAuditLogs(),
          fetchDistrictAdmins(), fetchAshaWorkers(), fetchRiskSummary(), fetchRiskRegions(), fetchStatesList()
      ]);
      setLoading(false);
    };
    init();
  }, [fetchStats, fetchUsers, fetchAuditLogs, fetchDistrictAdmins, fetchAshaWorkers, fetchRiskSummary, fetchRiskRegions, fetchStatesList]);

  useEffect(() => {
    if (!loading) fetchScreeningTrends();
  }, [fetchScreeningTrends, loading]);

  const validateForm = () => {
    const errors = {};
    if (!provisionForm.full_name.trim()) errors.full_name = "⚠ Full Name is required";
    if (!provisionForm.email.trim() || !/^\\S+@\\S+\\.\\S+$/.test(provisionForm.email)) errors.email = "✕ Invalid email format";
    if (!provisionForm.phone.trim()) errors.phone = "⚠ Phone Number is required";
    if (!provisionForm.password || provisionForm.password.length < 8) errors.password = "✕ Password must be at least 8 characters";
    if (!provisionForm.state.trim()) errors.state = "⚠ State is required";
    if (!provisionForm.district.trim()) errors.district = "⚠ District is required";
    if (provisionForm.type === "asha_worker" && !provisionForm.ward.trim()) errors.ward = "⚠ Ward / Area is required";
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleProvision = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    
    setProvisionLoading(true);
    setProvisionError(null);
    try {
      const endpoint = provisionForm.type === "district_admin"
        ? "/head-admin/district-admins"
        : "/head-admin/asha-workers";
      const body = {
        full_name: provisionForm.full_name,
        email: provisionForm.email,
        phone: provisionForm.phone,
        password: provisionForm.password,
        state: provisionForm.state,
        district: provisionForm.district,
        ...(provisionForm.type === "asha_worker" && { ward: provisionForm.ward }),
      };
      await axios.post(`${API_URL}${endpoint}`, body, { headers: authHeaders });
      setProvisionSuccess(true);
      fetchUsers(); // refresh
    } catch (err) {
      setProvisionError(err.response?.data?.detail || "An error occurred during account creation.");
    } finally {
      setProvisionLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("nutrimap_token");
    window.location.href = "/login";
  };

  const navItems = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard /> },
    { id: "district_monitoring", label: "District Monitoring", icon: <Building /> },
    { id: "asha_monitoring", label: "ASHA Monitoring", icon: <Activity /> },
    { id: "risk_map", label: "National Risk Map", icon: <MapIcon /> },
    { id: "users", label: "Users", icon: <Users /> },
    { id: "provision", label: "Provision Account", icon: <UserPlus /> },
    { id: "audit", label: "Audit Logs", icon: <FileText /> },
  ];

  if (loading) {
    return (
      <div className="ha-layout" style={{ alignItems: "center", justifyContent: "center" }}>
        <div style={{ color: "var(--ha-text-muted)" }}>Loading intelligence data...</div>
      </div>
    );
  }

  // Calculate Overview Metrics safely
  const activeDistrictAdmins = districtAdmins.filter(a => a.is_active).length;
  const inactiveDistrictAdmins = districtAdmins.length - activeDistrictAdmins;
  
  const activeAshaWorkers = ashaWorkers.filter(a => a.is_active).length;
  const inactiveAshaWorkers = ashaWorkers.length - activeAshaWorkers;

  const totalDistricts = districtAdmins.length || 1; // avoid / 0
  const districtProgress = Math.min(100, Math.round((activeDistrictAdmins / totalDistricts) * 100));

  const ashaProgress = ashaWorkers.length > 0 ? Math.min(100, Math.round((activeAshaWorkers / ashaWorkers.length) * 100)) : 0;

  return (
    <div className="ha-layout">
      <aside className="ha-sidebar">
        <div className="ha-sidebar-brand">
          <ShieldAlert color="var(--ha-accent-light)" />
          <span>NutriMap</span>
        </div>
        <nav className="ha-nav">
          {navItems.map(item => (
            <div 
              key={item.id} 
              className={`ha-nav-item ${activeTab === item.id ? "active" : ""}`}
              onClick={() => setActiveTab(item.id)}
            >
              {item.icon}
              {item.label}
            </div>
          ))}
          <div className="ha-nav-item ha-nav-signout" onClick={handleLogout}>
            <LogOut />
            Sign Out
          </div>
        </nav>
      </aside>

      <main className="ha-main">
        <header className="ha-header">
          <div className="ha-header-title-wrapper">
            <div className="ha-header-title">Head Admin Command Center</div>
            <div className="ha-header-subtitle">Monitor, manage and strengthen nutrition outcomes across India</div>
          </div>
          <div className="ha-header-user">
            <div className="ha-header-avatar">
              {user?.full_name?.charAt(0).toUpperCase() || "A"}
            </div>
            <div className="ha-header-user-info">
              <span className="ha-header-user-name">{user?.full_name || "Administrator"}</span>
              <span className="ha-header-user-role">Head Administrator</span>
            </div>
            <ChevronDown size={16} color="var(--ha-text-muted)" />
          </div>
        </header>

        <div className="ha-content">
          
          {/* OVERVIEW TAB - GRID LAYOUT */}
          {activeTab === "overview" && (
            <div>
              {/* Stats Row */}
              <div className="ha-stats-row">
                <div className="ha-stat-card teal">
                  <div className="ha-stat-icon-wrapper"><Users size={24} color="#fff" /></div>
                  <div className="ha-stat-content">
                    <span className="ha-stat-label">Total Users</span>
                    <span className="ha-stat-value">{stats?.total_users || 0}</span>
                    <span className="ha-stat-desc">Across all roles</span>
                  </div>
                </div>
                <div className="ha-stat-card blue">
                  <div className="ha-stat-icon-wrapper"><Building size={24} color="#fff" /></div>
                  <div className="ha-stat-content">
                    <span className="ha-stat-label">District Admins</span>
                    <span className="ha-stat-value">{stats?.by_role?.district_admins || 0}</span>
                    <span className="ha-stat-desc">Managing districts</span>
                  </div>
                </div>
                <div className="ha-stat-card purple">
                  <div className="ha-stat-icon-wrapper"><Activity size={24} color="#fff" /></div>
                  <div className="ha-stat-content">
                    <span className="ha-stat-label">ASHA Workers</span>
                    <span className="ha-stat-value">{stats?.by_role?.asha_workers || 0}</span>
                    <span className="ha-stat-desc">Active field workers</span>
                  </div>
                </div>
                <div className="ha-stat-card amber">
                  <div className="ha-stat-icon-wrapper"><UserCircle size={24} color="#fff" /></div>
                  <div className="ha-stat-content">
                    <span className="ha-stat-label">Parents / Guides</span>
                    <span className="ha-stat-value">{stats?.by_role?.parents || 0}</span>
                    <span className="ha-stat-desc">Registered users</span>
                  </div>
                </div>
              </div>

              {/* Grid 1: Map + Monitoring */}
              <div className="ha-overview-grid" style={{ marginBottom: 24 }}>
                
                {/* Left: Risk Map Preview */}
                <div className="ha-card" style={{ padding: "20px 24px", display: "flex", flexDirection: "column" }}>
                  <div className="ha-card-header">
                    <div>
                      <h3 className="ha-card-title">National Risk Map</h3>
                      <div className="ha-card-subtitle">Nutrition Risk Distribution Across India</div>
                    </div>
                    <select
                      className="ha-select"
                      value={selectedMapState}
                      onChange={e => setSelectedMapState(e.target.value)}
                    >
                      <option value="">All States</option>
                      {statesList.map(st => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                  <div className="ha-risk-map-layout">
                    <div className="ha-map-container">
                       <RiskMap
                          level="state"
                          selectedState={selectedMapState}
                          basemapTheme="dark"
                          activeIndicator="risk_score"
                          riskSummary={riskSummary}
                          regions={regions}
                          mapHeight={350}
                        />
                    </div>
                    <div className="ha-map-stats">
                       <div className="ha-map-stat-box">
                         <span className="ha-map-stat-title">High Risk Districts</span>
                         <div className="ha-map-stat-value">
                           {riskSummary?.high_risk ?? "N/A"}
                         </div>
                         <span className="ha-trend up">Based on current API</span>
                       </div>
                       <div className="ha-map-stat-box">
                         <span className="ha-map-stat-title">Severe Risk Districts</span>
                         <div className="ha-map-stat-value">
                           {riskSummary?.severe_risk || "N/A"}
                         </div>
                         <span style={{ fontSize: 11, color: "var(--ha-text-muted)" }}>No severe risk found</span>
                       </div>
                       <div className="ha-map-stat-box">
                         <span className="ha-map-stat-title">Children Screened</span>
                         <div className="ha-map-stat-value">
                           {riskSummary?.total_screenings ?? "N/A"}
                         </div>
                         <span className="ha-trend good">Total records</span>
                       </div>
                       <div className="ha-map-stat-box">
                         <span className="ha-map-stat-title">Total Screenings</span>
                         <div className="ha-map-stat-value">
                           {riskSummary?.total_screenings ?? "N/A"}
                         </div>
                         <span style={{ fontSize: 11, color: "var(--ha-text-muted)" }}>Based on current data</span>
                       </div>
                    </div>
                  </div>
                </div>

                {/* Right: Monitoring Stack */}
                <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
                  
                  {/* District Monitoring */}
                  <div className="ha-card">
                    <div className="ha-card-header">
                      <h3 className="ha-card-title">District Admin Monitoring</h3>
                      <span className="ha-view-all" onClick={() => setActiveTab("district_monitoring")}>View all</span>
                    </div>
                    <div className="ha-monitor-row">
                      <div className="ha-monitor-big">
                        <div className="ha-monitor-icon teal"><ShieldCheck size={24} /></div>
                        <div>
                          <div className="ha-monitor-number">{districtAdmins.length}</div>
                          <div className="ha-monitor-label">Total District Admins</div>
                        </div>
                      </div>
                      <div className="ha-monitor-stats">
                        <div className="ha-monitor-stat-item">
                          <span className="ha-monitor-stat-label"><div className="ha-dot active"></div> Active</span>
                          <span>{activeDistrictAdmins}</span>
                        </div>
                        <div className="ha-monitor-stat-item">
                          <span className="ha-monitor-stat-label"><div className="ha-dot inactive"></div> Inactive</span>
                          <span>{inactiveDistrictAdmins}</span>
                        </div>
                      </div>
                    </div>
                    <div className="ha-progress-container">
                      <div className="ha-progress-header">
                        <span>Districts Covered: {districtAdmins.length}</span>
                        <span>{districtProgress}%</span>
                      </div>
                      <div className="ha-progress-bar-bg">
                        <div className="ha-progress-bar-fill teal" style={{ width: `${districtProgress}%` }}></div>
                      </div>
                    </div>
                  </div>

                  {/* ASHA Monitoring */}
                  <div className="ha-card">
                    <div className="ha-card-header">
                      <h3 className="ha-card-title">ASHA Worker Monitoring</h3>
                      <span className="ha-view-all" onClick={() => setActiveTab("asha_monitoring")}>View all</span>
                    </div>
                    <div className="ha-monitor-row">
                      <div className="ha-monitor-big">
                        <div className="ha-monitor-icon purple"><Activity size={24} /></div>
                        <div>
                          <div className="ha-monitor-number">{ashaWorkers.length}</div>
                          <div className="ha-monitor-label">Total ASHA Workers</div>
                        </div>
                      </div>
                      <div className="ha-monitor-stats">
                        <div className="ha-monitor-stat-item">
                          <span className="ha-monitor-stat-label"><div className="ha-dot active"></div> Active</span>
                          <span>{activeAshaWorkers}</span>
                        </div>
                        <div className="ha-monitor-stat-item">
                          <span className="ha-monitor-stat-label"><div className="ha-dot inactive"></div> Inactive</span>
                          <span>{inactiveAshaWorkers}</span>
                        </div>
                      </div>
                    </div>
                    <div className="ha-progress-container">
                      <div className="ha-progress-header">
                        <span>Field Coverage</span>
                        <span>{ashaProgress}%</span>
                      </div>
                      <div className="ha-progress-bar-bg">
                        <div className="ha-progress-bar-fill purple" style={{ width: `${ashaProgress}%` }}></div>
                      </div>
                    </div>
                  </div>

                </div>
              </div>

              {/* Grid 2: Trends & Activity */}
              <div className="ha-overview-grid" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
                
                <div className="ha-card">
                  <div className="ha-card-header">
                    <h3 className="ha-card-title">Screening Trends</h3>
                    <select 
                      className="ha-select"
                      value={screeningDays}
                      onChange={(e) => setScreeningDays(Number(e.target.value))}
                    >
                      <option value={7}>Last 7 Days</option>
                      <option value={14}>Last 14 Days</option>
                      <option value={30}>Last 30 Days</option>
                      <option value={90}>Last 90 Days</option>
                    </select>
                  </div>
                  {screeningTrends.length > 0 ? (
                    <ResponsiveContainer width="100%" height={180}>
                      <AreaChart data={screeningTrends} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="screenGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#0d9488" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis dataKey="date" tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: "#64748b", fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                        <ReTooltip
                          contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8, color: "#f8fafc", fontSize: 12 }}
                          itemStyle={{ color: "#14b8a6" }}
                          labelStyle={{ color: "#94a3b8", marginBottom: 4 }}
                          formatter={(v) => [v, "Screenings"]}
                        />
                        <Area type="monotone" dataKey="screenings" stroke="#0d9488" strokeWidth={2.5} fill="url(#screenGrad)" dot={{ r: 4, fill: "#0d9488", strokeWidth: 0 }} activeDot={{ r: 6, fill: "#14b8a6" }} name="Screenings" />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="ha-empty-state" style={{ height: 180 }}>
                      <TrendingUp size={28} />
                      <span style={{ fontSize: 13 }}>No screening data available</span>
                      <span style={{ fontSize: 11, marginTop: 4, color: "var(--ha-text-muted)" }}>Records will appear as screenings are added</span>
                    </div>
                  )}
                </div>

                <div className="ha-card">
                  <div className="ha-card-header">
                    <h3 className="ha-card-title">Recent Users</h3>
                    <span className="ha-view-all" onClick={() => setActiveTab("users")}>View all</span>
                  </div>
                  <div className="ha-list">
                    {usersList.slice(0, 4).map(u => (
                      <div className="ha-list-item" key={u.id}>
                        <div className={`ha-list-avatar ${u.role === "district_admin" ? "p" : u.role === "asha_worker" ? "a" : "s"}`}>
                          {u.full_name.charAt(0).toUpperCase()}
                        </div>
                        <div className="ha-list-content">
                          <div className="ha-list-title">{u.full_name}</div>
                          <div className="ha-list-subtitle">{u.role.replace("_", " ")}</div>
                        </div>
                        <div className="ha-list-meta">
                          <span>{new Date(u.created_at).toLocaleDateString()}</span>
                          <span className={`ha-status-badge ${u.is_active !== false ? "active" : "pending"}`}>
                            {u.is_active !== false ? "Active" : "Inactive"}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="ha-card">
                  <div className="ha-card-header">
                    <h3 className="ha-card-title">Recent System Activity</h3>
                    <span className="ha-view-all" onClick={() => setActiveTab("audit")}>View all</span>
                  </div>
                  <div className="ha-list">
                    {auditLogs.slice(0, 4).map(log => (
                      <div className="ha-list-item" key={log.id}>
                        <div className="ha-list-icon blue"><FileText size={16} /></div>
                        <div className="ha-list-content">
                          <div className="ha-list-title" style={{ fontSize: 12 }}>{log.action.replace(/_/g, " ")}</div>
                          <div className="ha-list-subtitle" style={{ fontSize: 11 }}>{log.actor_email}</div>
                        </div>
                        <div className="ha-list-meta">
                          <span>{new Date(log.created_at || log.timestamp).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}


          {/* DISTRICT MONITORING TAB */}
          {activeTab === "district_monitoring" && (
            <div className="ha-card" style={{ padding: 0 }}>
              <div className="ha-card-header" style={{ padding: 24, borderBottom: "1px solid var(--ha-border)", margin: 0 }}>
                <h3 className="ha-card-title" style={{ fontSize: 20 }}>District Intelligence</h3>
              </div>
              <div className="ha-table-container">
                <table className="ha-table">
                  <thead>
                    <tr>
                      <th>Administrator</th>
                      <th>Region</th>
                      <th>ASHA Coverage</th>
                      <th>Beneficiaries</th>
                      <th>High Risk</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {districtAdmins.map((admin) => (
                      <tr key={admin.id}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{admin.full_name}</div>
                          <div style={{ fontSize: 12, color: "var(--ha-text-muted)" }}>{admin.email}</div>
                        </td>
                        <td>{admin.district}, {admin.state}</td>
                        <td style={{ fontWeight: 700, color: "var(--ha-accent-light)" }}>{admin.stats?.asha_workers || 0}</td>
                        <td style={{ fontWeight: 700 }}>{admin.stats?.beneficiaries || 0}</td>
                        <td style={{ fontWeight: 700, color: "var(--ha-risk-sev)" }}>{admin.stats?.high_risk || 0}</td>
                        <td>
                          <span className={`ha-status-badge ${admin.is_active !== false ? "active" : "pending"}`}>
                            {admin.is_active !== false ? "Active" : "Inactive"}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {districtAdmins.length === 0 && (
                      <tr><td colSpan="6" style={{ textAlign: "center", color: "var(--ha-text-muted)" }}>No District Admins found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ASHA MONITORING TAB */}
          {activeTab === "asha_monitoring" && (
            <div className="ha-card" style={{ padding: 0 }}>
              <div className="ha-card-header" style={{ padding: 24, borderBottom: "1px solid var(--ha-border)", margin: 0 }}>
                <h3 className="ha-card-title" style={{ fontSize: 20 }}>ASHA Worker Intelligence</h3>
                <div style={{ display: "flex", gap: "12px" }}>
                  <input type="text" className="ha-input" style={{ width: 200 }} placeholder="Filter by State..." value={ashaFilterState} onChange={e => setAshaFilterState(e.target.value)} />
                  <input type="text" className="ha-input" style={{ width: 200 }} placeholder="Filter by District..." value={ashaFilterDistrict} onChange={e => setAshaFilterDistrict(e.target.value)} />
                </div>
              </div>
              <div className="ha-table-container">
                <table className="ha-table">
                  <thead>
                    <tr>
                      <th>ASHA Worker</th>
                      <th>Region</th>
                      <th>Ward/Area</th>
                      <th>Beneficiaries</th>
                      <th>High Risk</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ashaWorkers.filter(w => (!ashaFilterState || w.state.toLowerCase().includes(ashaFilterState.toLowerCase())) && (!ashaFilterDistrict || w.district.toLowerCase().includes(ashaFilterDistrict.toLowerCase()))).map((worker) => (
                      <tr key={worker.id}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{worker.full_name}</div>
                          <div style={{ fontSize: 12, color: "var(--ha-text-muted)" }}>{worker.email}</div>
                        </td>
                        <td>{worker.district}, {worker.state}</td>
                        <td>{worker.ward || "—"}</td>
                        <td style={{ fontWeight: 700 }}>{worker.stats?.beneficiaries || 0}</td>
                        <td style={{ fontWeight: 700, color: "var(--ha-risk-sev)" }}>{worker.stats?.high_risk || 0}</td>
                        <td>
                          <span className={`ha-status-badge ${worker.is_active !== false ? "active" : "pending"}`}>
                            {worker.is_active !== false ? "Active" : "Inactive"}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {ashaWorkers.length === 0 && (
                      <tr><td colSpan="6" style={{ textAlign: "center", color: "var(--ha-text-muted)" }}>No ASHA Workers found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* RISK MAP TAB */}
          {activeTab === "risk_map" && (
            <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
              <div style={{ marginBottom: "16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <h2 style={{ margin: 0, color: "var(--ha-text-main)", fontSize: "24px" }}>National Malnutrition Risk Intelligence</h2>
                  <p style={{ margin: "4px 0 0 0", color: "var(--ha-text-muted)", fontSize: "14px" }}>Geographic overview of malnutrition risk across monitored regions.</p>
                </div>
                <div style={{ display: "flex", gap: "12px", background: "var(--ha-surface)", padding: "12px", borderRadius: "8px", border: "1px solid var(--ha-border)", alignItems: "center" }}>
                  <select className="ha-select" value={mapFilters.state} onChange={e => setMapFilters({...mapFilters, state: e.target.value})}>
                    <option value="">All States</option>
                    <option value="Karnataka">Karnataka</option>
                    <option value="Kerala">Kerala</option>
                    <option value="Maharashtra">Maharashtra</option>
                  </select>
                  <select className="ha-select" value={mapFilters.district} onChange={e => setMapFilters({...mapFilters, district: e.target.value})}>
                    <option value="">All Districts</option>
                    {mapFilters.state === "Karnataka" && <option value="Dakshina Kannada">Dakshina Kannada</option>}
                  </select>
                  <select className="ha-select" value={mapFilters.riskLevel} onChange={e => setMapFilters({...mapFilters, riskLevel: e.target.value})}>
                    <option value="all">All Risk Levels</option>
                    <option value="LOW">Low Risk</option>
                    <option value="MODERATE">Moderate Risk</option>
                    <option value="HIGH">High Risk</option>
                    <option value="SEVERE">Severe Risk</option>
                  </select>
                  <button className="ha-btn ha-btn-secondary" style={{ padding: "6px 12px" }} onClick={() => setMapFilters({ state: "", district: "", riskLevel: "all" })}>Reset</button>
                </div>
              </div>

              <div style={{ flexGrow: 1, minHeight: "600px", background: "var(--ha-surface)", borderRadius: "12px", border: "1px solid var(--ha-border)", overflow: "hidden" }}>
                <RiskMap 
                  level={mapFilters.state ? "district" : "state"} 
                  selectedState={mapFilters.state}
                  filterRiskLevel={mapFilters.riskLevel} 
                  basemapTheme="dark" 
                  activeIndicator="risk_score"
                  riskSummary={riskSummary}
                />
              </div>
            </div>
          )}

          {/* USERS TAB */}
          {activeTab === "users" && (
            <div className="ha-card" style={{ padding: 0 }}>
              <div className="ha-card-header" style={{ padding: 24, borderBottom: "1px solid var(--ha-border)", margin: 0 }}>
                <h3 className="ha-card-title" style={{ fontSize: 20 }}>User Directory</h3>
              </div>
              <div className="ha-table-container">
                <table className="ha-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Location</th>
                      <th>Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersList.map((u) => (
                      <tr key={u.id}>
                        <td style={{ fontWeight: 600 }}>{u.full_name}</td>
                        <td>{u.email}</td>
                        <td><span className="ha-status-badge pending">{u.role.replace("_", " ").toUpperCase()}</span></td>
                        <td>{[u.ward, u.district, u.state].filter(Boolean).join(", ") || "—"}</td>
                        <td>{new Date(u.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PROVISION ACCOUNT TAB */}
          {activeTab === "provision" && (
            <div>
              <div style={{ marginBottom: "24px" }}>
                <h2 style={{ margin: 0, color: "var(--ha-text-main)", fontSize: "24px" }}>Provision New Account</h2>
                <p style={{ margin: "4px 0 0 0", color: "var(--ha-text-muted)", fontSize: "14px" }}>Create and securely assign a NutriMap user account.</p>
              </div>

              {provisionSuccess ? (
                <div className="ha-empty-state ha-card" style={{ padding: "64px 24px" }}>
                  <CheckCircle2 size={48} color="var(--ha-risk-low)" style={{ opacity: 1 }} />
                  <h3 style={{ fontSize: 24, color: "var(--ha-text-main)", margin: "16px 0 8px 0" }}>Account Created Successfully</h3>
                  <p style={{ color: "var(--ha-text-muted)", marginBottom: 32 }}>The {provisionForm.type.replace("_", " ")} account has been provisioned.</p>
                  <button className="ha-btn" onClick={() => {
                    setProvisionSuccess(false);
                    setProvisionForm({ ...provisionForm, full_name: "", email: "", phone: "", password: "", ward: "" });
                  }}>Create Another Account</button>
                </div>
              ) : (
                <div className="ha-provision-wizard">
                  {/* Left: Role Selection */}
                  <div className="ha-role-selector">
                    <div className="ha-form-title" style={{ fontSize: 16 }}>Step 1: Select Role</div>
                    
                    <div className={`ha-role-card ${provisionForm.type === "district_admin" ? "selected" : ""}`} onClick={() => setProvisionForm({...provisionForm, type: "district_admin"})}>
                      <Building className="ha-role-icon" size={24} />
                      <div className="ha-role-info">
                        <span className="ha-role-title">District Admin</span>
                        <span className="ha-role-desc">Manage assigned district operations</span>
                      </div>
                    </div>
                    
                    <div className={`ha-role-card ${provisionForm.type === "asha_worker" ? "selected" : ""}`} onClick={() => setProvisionForm({...provisionForm, type: "asha_worker"})}>
                      <Activity className="ha-role-icon" size={24} />
                      <div className="ha-role-info">
                        <span className="ha-role-title">ASHA Worker</span>
                        <span className="ha-role-desc">Manage assigned field beneficiaries</span>
                      </div>
                    </div>

                    <div className="ha-role-card">
                      <UserCircle className="ha-role-icon" size={24} />
                      <div className="ha-role-info">
                        <span className="ha-role-title">Parent (Coming Soon)</span>
                        <span className="ha-role-desc">Manage own children</span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Form */}
                  <div className="ha-form">
                    <div className="ha-form-title" style={{ fontSize: 16 }}>Step 2: Account Details</div>
                    
                    {provisionError && (
                      <div style={{ padding: "12px 16px", background: "rgba(239, 68, 68, 0.1)", border: "1px solid var(--ha-risk-sev)", color: "var(--ha-risk-sev)", borderRadius: 8, marginBottom: 24, fontSize: 14, fontWeight: 500 }}>
                        {provisionError}
                      </div>
                    )}

                    <form onSubmit={handleProvision}>
                      <div className="ha-form-grid">
                        <div className="ha-form-group">
                          <label className="ha-label">Full Name</label>
                          <input type="text" className="ha-input" value={provisionForm.full_name} onChange={e => { setProvisionForm({...provisionForm, full_name: e.target.value}); setFormErrors({...formErrors, full_name: null}) }} placeholder="e.g. Jane Doe" />
                          {formErrors.full_name && <div className="ha-form-error">{formErrors.full_name}</div>}
                        </div>
                        <div className="ha-form-group">
                          <label className="ha-label">Email Address</label>
                          <input type="email" className="ha-input" value={provisionForm.email} onChange={e => { setProvisionForm({...provisionForm, email: e.target.value}); setFormErrors({...formErrors, email: null}) }} placeholder="e.g. jane@example.com" />
                          {formErrors.email && <div className="ha-form-error">{formErrors.email}</div>}
                        </div>
                        <div className="ha-form-group">
                          <label className="ha-label">Phone Number</label>
                          <input type="text" className="ha-input" value={provisionForm.phone} onChange={e => { setProvisionForm({...provisionForm, phone: e.target.value}); setFormErrors({...formErrors, phone: null}) }} placeholder="e.g. 9876543210" />
                          {formErrors.phone && <div className="ha-form-error">{formErrors.phone}</div>}
                        </div>
                        <div className="ha-form-group">
                          <label className="ha-label">Password</label>
                          <div style={{ position: "relative" }}>
                            <input type={showPassword ? "text" : "password"} className="ha-input" value={provisionForm.password} onChange={e => { setProvisionForm({...provisionForm, password: e.target.value}); setFormErrors({...formErrors, password: null}) }} placeholder="Min. 8 characters" style={{ paddingRight: 40 }} />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: 12, top: 12, background: "none", border: "none", cursor: "pointer", color: "var(--ha-text-muted)" }}>
                              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                          </div>
                          {formErrors.password && <div className="ha-form-error">{formErrors.password}</div>}
                        </div>
                      </div>

                      <div className="ha-form-title" style={{ fontSize: 16, marginTop: 12 }}>Step 3: Geographic Scope</div>
                      <p style={{ fontSize: 13, color: "var(--ha-text-muted)", margin: "-16px 0 24px 0" }}>This strict assignment determines the authorized geographic scope for this account.</p>
                      
                      <div className="ha-form-grid">
                        <div className="ha-form-group">
                          <label className="ha-label">State</label>
                          <input type="text" className="ha-input" value={provisionForm.state} onChange={e => { setProvisionForm({...provisionForm, state: e.target.value}); setFormErrors({...formErrors, state: null}) }} placeholder="e.g. Karnataka" />
                          {formErrors.state && <div className="ha-form-error">{formErrors.state}</div>}
                        </div>
                        <div className="ha-form-group">
                          <label className="ha-label">District</label>
                          <input type="text" className="ha-input" value={provisionForm.district} onChange={e => { setProvisionForm({...provisionForm, district: e.target.value}); setFormErrors({...formErrors, district: null}) }} placeholder="e.g. Dakshina Kannada" />
                          {formErrors.district && <div className="ha-form-error">{formErrors.district}</div>}
                        </div>
                        {provisionForm.type === "asha_worker" && (
                          <div className="ha-form-group">
                            <label className="ha-label">Ward / Area</label>
                            <input type="text" className="ha-input" value={provisionForm.ward} onChange={e => { setProvisionForm({...provisionForm, ward: e.target.value}); setFormErrors({...formErrors, ward: null}) }} placeholder="e.g. Ward 12" />
                            {formErrors.ward && <div className="ha-form-error">{formErrors.ward}</div>}
                          </div>
                        )}
                      </div>

                      <div className="ha-form-actions">
                        <button type="button" className="ha-btn ha-btn-secondary" onClick={() => setProvisionForm({ ...provisionForm, full_name: "", email: "", phone: "", password: "", ward: "" })}>Cancel</button>
                        <button type="submit" className="ha-btn" disabled={provisionLoading}>
                          {provisionLoading ? "Provisioning..." : "Create Account"}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* AUDIT LOGS TAB */}
          {activeTab === "audit" && (
            <div className="ha-card" style={{ padding: 0 }}>
              <div className="ha-card-header" style={{ padding: 24, borderBottom: "1px solid var(--ha-border)", margin: 0 }}>
                <h3 className="ha-card-title" style={{ fontSize: 20 }}>System Audit Trail</h3>
              </div>
              <div className="ha-table-container">
                <table className="ha-table">
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>User</th>
                      <th>Action</th>
                      <th>Target</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.map((log) => (
                      <tr key={log.id}>
                        <td style={{ color: "var(--ha-text-muted)" }}>{new Date(log.created_at || log.timestamp).toLocaleString()}</td>
                        <td style={{ fontWeight: 600 }}>{log.actor_email}</td>
                        <td><span className="ha-status-badge pending">{log.action}</span></td>
                        <td>{log.target_email || log.target_id || "—"}</td>
                      </tr>
                    ))}
                    {auditLogs.length === 0 && (
                      <tr><td colSpan="4" style={{ textAlign: "center", color: "var(--ha-text-muted)" }}>No audit logs found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}

export default HeadAdminDashboard;
