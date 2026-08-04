import {
  Activity,
  Map,
  ShieldCheck,
  Users,
} from "lucide-react";

import {
  useNavigate,
} from "react-router-dom";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import StatCard from "../components/StatCard";

import "../styles/Dashboard.css";

function AdminDashboard() {
  const navigate =
    useNavigate();

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar
          title="Administrator Dashboard"
          description="Monitor system-wide malnutrition risk, healthcare activity, and intervention performance."
        />

        <section className="statistics-grid">
          <StatCard
            icon={
              <Users
                size={28}
              />
            }
            title="Total Children"
            value="1,482"
            description="Across all service areas"
            type="green"
          />

          <StatCard
            icon={
              <Activity
                size={28}
              />
            }
            title="High-Risk Cases"
            value="127"
            description="Require immediate attention"
            type="red"
          />

          <StatCard
            icon={
              <ShieldCheck
                size={28}
              />
            }
            title="Healthcare Workers"
            value="84"
            description="Active in the system"
            type="blue"
          />
        </section>

        <section className="admin-grid">
          <div className="dashboard-panel">
            <div className="section-heading">
              <p>
                AREA ANALYTICS
              </p>

              <h2>
                Risk Distribution
              </h2>
            </div>

            <div className="risk-bars">
              <div>
                <span>
                  Low Risk
                </span>

                <div className="progress">
                  <i
                    style={{
                      width:
                        "65%",
                    }}
                  />
                </div>

                <b>
                  65%
                </b>
              </div>

              <div>
                <span>
                  Moderate
                  Risk
                </span>

                <div className="progress">
                  <i
                    style={{
                      width:
                        "23%",
                    }}
                  />
                </div>

                <b>
                  23%
                </b>
              </div>

              <div>
                <span>
                  High Risk
                </span>

                <div className="progress">
                  <i
                    style={{
                      width:
                        "12%",
                    }}
                  />
                </div>

                <b>
                  12%
                </b>
              </div>
            </div>
          </div>

          <button
            className="map-action-card"
            onClick={() =>
              navigate(
                "/gis-map"
              )
            }
          >
            <Map
              size={48}
            />

            <h2>
              GIS Risk Map
            </h2>

            <p>
              View area-wise
              malnutrition-risk
              distribution and
              identify
              high-priority
              locations.
            </p>

            <span>
              Open GIS Map →
            </span>
          </button>
        </section>
      </main>
    </div>
  );
}

export default AdminDashboard;