import re

filepath = "frontend/src/pages/HeadAdminDashboard.jsx"
with open(filepath, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Imports
content = content.replace(
    'import axios from "axios";',
    'import axios from "axios";\nimport RiskMap from "../components/RiskMap";'
)

# 2. States
state_code = '''  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [districtAdmins, setDistrictAdmins] = useState([]);
  const [ashaWorkers, setAshaWorkers] = useState([]);
  const [riskSummary, setRiskSummary] = useState(null);
  const [ashaFilterState, setAshaFilterState] = useState("");
  const [ashaFilterDistrict, setAshaFilterDistrict] = useState("");
'''
content = content.replace(
    '  const [users, setUsers] = useState([]);\n  const [auditLogs, setAuditLogs] = useState([]);',
    state_code
)

# 3. Fetches
fetches_code = '''  const fetchAuditLogs = useCallback(async () => {
    try {
      const res = await axios.get(${API_URL}/head-admin/audit-logs?limit=100, { headers: authHeaders });
      setAuditLogs(res.data.audit_logs || []);
    } catch (e) {
      console.error("Audit logs fetch failed:", e);
    }
  }, [token]);

  const fetchDistrictAdmins = useCallback(async () => {
    try {
      const res = await axios.get(${API_URL}/head-admin/monitoring/district-admins, { headers: authHeaders });
      setDistrictAdmins(res.data.district_admins || []);
    } catch (e) {
      console.error("District admins fetch failed:", e);
    }
  }, [token]);

  const fetchAshaWorkers = useCallback(async () => {
    try {
      const res = await axios.get(${API_URL}/head-admin/monitoring/asha-workers, { headers: authHeaders });
      setAshaWorkers(res.data.asha_workers || []);
    } catch (e) {
      console.error("ASHA workers fetch failed:", e);
    }
  }, [token]);

  const fetchRiskSummary = useCallback(async () => {
    try {
      const res = await axios.get(${API_URL}/head-admin/monitoring/risk-summary, { headers: authHeaders });
      setRiskSummary(res.data.stats || null);
    } catch (e) {
      console.error("Risk summary fetch failed:", e);
    }
  }, [token]);'''

content = content.replace(
    '''  const fetchAuditLogs = useCallback(async () => {
    try {
      const res = await axios.get(${API_URL}/head-admin/audit-logs?limit=100, { headers: authHeaders });
      setAuditLogs(res.data.audit_logs || []);
    } catch (e) {
      console.error("Audit logs fetch failed:", e);
    }
  }, [token]);''',
    fetches_code
)

# 4. useEffect init
use_effect_code = '''    const init = async () => {
      setLoading(true);
      await Promise.all([
          fetchStats(), fetchUsers(), fetchAuditLogs(),
          fetchDistrictAdmins(), fetchAshaWorkers(), fetchRiskSummary()
      ]);
      setLoading(false);
    };'''
content = content.replace(
    '''    const init = async () => {
      setLoading(true);
      await Promise.all([fetchStats(), fetchUsers(), fetchAuditLogs()]);
      setLoading(false);
    };''',
    use_effect_code
)
content = content.replace(
    '''  }, [fetchStats, fetchUsers, fetchAuditLogs]);''',
    '''  }, [fetchStats, fetchUsers, fetchAuditLogs, fetchDistrictAdmins, fetchAshaWorkers, fetchRiskSummary]);'''
)


# 5. Tabs
tabs_code = '''        {[
          { id: "overview", label: "📊 Overview" },
          { id: "district_monitoring", label: "🏛️ District Monitoring" },
          { id: "asha_monitoring", label: "🏥 ASHA Monitoring" },
          { id: "risk_map", label: "🗺️ Global Risk Map" },
          { id: "users", label: "👥 Users" },
          { id: "provision", label: "➕ Provision Account" },
          { id: "audit", label: "🔍 Audit Logs" },
        ].map((tab) => ('''

content = content.replace(
    '''        {[
          { id: "overview", label: "📊 Overview" },
          { id: "users", label: "👥 Users" },
          { id: "provision", label: "➕ Provision Account" },
          { id: "audit", label: "🔍 Audit Logs" },
        ].map((tab) => (''',
    tabs_code
)

# 6. Tab contents
new_tabs_content = '''

            {/* DISTRICT MONITORING TAB */}
            {activeTab === "district_monitoring" && (
              <div>
                <h2 style={{ marginTop: 0, fontSize: 22, fontWeight: 700 }}>District Admin Monitoring</h2>
                <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, overflow: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ background: "rgba(255,255,255,0.06)" }}>
                        {["Name", "Location", "ASHA Count", "Beneficiaries", "High Risk", "Status"].map((h) => (
                          <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.5px" }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {districtAdmins.map((admin) => (
                        <tr key={admin.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                          <td style={{ padding: "12px 16px", fontSize: 13, fontWeight: 600 }}>{admin.full_name}<br/><span style={{fontSize: 11, color: "#94a3b8", fontWeight: 400}}>{admin.email}</span></td>
                          <td style={{ padding: "12px 16px", fontSize: 13 }}>{admin.district}, {admin.state}</td>
                          <td style={{ padding: "12px 16px", fontSize: 13, color: "#34d399", fontWeight: 700 }}>{admin.stats.asha_workers}</td>
                          <td style={{ padding: "12px 16px", fontSize: 13, color: "#60a5fa", fontWeight: 700 }}>{admin.stats.beneficiaries}</td>
                          <td style={{ padding: "12px 16px", fontSize: 13, color: "#f87171", fontWeight: 700 }}>{admin.stats.high_risk}</td>
                          <td style={{ padding: "12px 16px" }}>
                            <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 10, background: admin.is_active !== false ? "rgba(52,211,153,0.15)" : "rgba(239,68,68,0.15)", color: admin.is_active !== false ? "#34d399" : "#f87171", fontWeight: 600 }}>
                              {admin.is_active !== false ? "Active" : "Inactive"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {districtAdmins.length === 0 && (
                    <div style={{ padding: 32, textAlign: "center", color: "#64748b" }}>No District Admins found.</div>
                  )}
                </div>
              </div>
            )}

            {/* ASHA MONITORING TAB */}
            {activeTab === "asha_monitoring" && (
              <div>
                <h2 style={{ marginTop: 0, fontSize: 22, fontWeight: 700 }}>ASHA Worker Monitoring</h2>
                <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
                  <input type="text" placeholder="Filter by State" value={ashaFilterState} onChange={e => setAshaFilterState(e.target.value)} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.06)", color: "#f1f5f9", fontSize: 13, outline: "none" }} />
                  <input type="text" placeholder="Filter by District" value={ashaFilterDistrict} onChange={e => setAshaFilterDistrict(e.target.value)} style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.06)", color: "#f1f5f9", fontSize: 13, outline: "none" }} />
                </div>
                <div style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 12, overflow: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ background: "rgba(255,255,255,0.06)" }}>
                        {["Name", "Location", "Ward", "Beneficiaries", "High Risk", "Status"].map((h) => (
                          <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.5px" }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {ashaWorkers.filter(w => (!ashaFilterState || w.state.toLowerCase().includes(ashaFilterState.toLowerCase())) && (!ashaFilterDistrict || w.district.toLowerCase().includes(ashaFilterDistrict.toLowerCase()))).map((worker) => (
                        <tr key={worker.id} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                          <td style={{ padding: "12px 16px", fontSize: 13, fontWeight: 600 }}>{worker.full_name}<br/><span style={{fontSize: 11, color: "#94a3b8", fontWeight: 400}}>{worker.email}</span></td>
                          <td style={{ padding: "12px 16px", fontSize: 13 }}>{worker.district}, {worker.state}</td>
                          <td style={{ padding: "12px 16px", fontSize: 13 }}>{worker.ward || "—"}</td>
                          <td style={{ padding: "12px 16px", fontSize: 13, color: "#60a5fa", fontWeight: 700 }}>{worker.stats.beneficiaries}</td>
                          <td style={{ padding: "12px 16px", fontSize: 13, color: "#f87171", fontWeight: 700 }}>{worker.stats.high_risk}</td>
                          <td style={{ padding: "12px 16px" }}>
                            <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 10, background: worker.is_active !== false ? "rgba(52,211,153,0.15)" : "rgba(239,68,68,0.15)", color: worker.is_active !== false ? "#34d399" : "#f87171", fontWeight: 600 }}>
                              {worker.is_active !== false ? "Active" : "Inactive"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {ashaWorkers.length === 0 && (
                    <div style={{ padding: 32, textAlign: "center", color: "#64748b" }}>No ASHA Workers found.</div>
                  )}
                </div>
              </div>
            )}

            {/* RISK MAP TAB */}
            {activeTab === "risk_map" && (
              <div>
                <h2 style={{ marginTop: 0, fontSize: 22, fontWeight: 700, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span>Global Risk Map</span>
                  {riskSummary && (
                    <div style={{ display: "flex", gap: 12, fontSize: 12 }}>
                      <div style={{ background: "rgba(52,211,153,0.15)", color: "#34d399", padding: "4px 10px", borderRadius: 12, border: "1px solid rgba(52,211,153,0.3)" }}>Low: {riskSummary.low_risk}</div>
                      <div style={{ background: "rgba(251,191,36,0.15)", color: "#fbbf24", padding: "4px 10px", borderRadius: 12, border: "1px solid rgba(251,191,36,0.3)" }}>Mod: {riskSummary.moderate_risk}</div>
                      <div style={{ background: "rgba(239,68,68,0.15)", color: "#f87171", padding: "4px 10px", borderRadius: 12, border: "1px solid rgba(239,68,68,0.3)" }}>High: {riskSummary.high_risk}</div>
                      <div style={{ background: "rgba(153,27,27,0.3)", color: "#fca5a5", padding: "4px 10px", borderRadius: 12, border: "1px solid rgba(220,38,38,0.5)" }}>Severe: {riskSummary.severe_risk}</div>
                    </div>
                  )}
                </h2>
                <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: "16px", minHeight: 600 }}>
                  <RiskMap level="state" filterRiskLevel="all" basemapTheme="voyager" activeIndicator="risk_score" />
                </div>
              </div>
            )}

            {/* USERS TAB */}'''

content = content.replace(
    '''            {/* USERS TAB */}''',
    new_tabs_content
)

with open(filepath, "w", encoding="utf-8") as f:
    f.write(content)

print("Updated HeadAdminDashboard.jsx")
