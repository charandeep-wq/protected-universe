import {
  Activity,
  ClipboardList,
  HeartPulse,
  UserPlus,
  Users,
} from "lucide-react";

import {
  useNavigate,
} from "react-router-dom";

import {
  useEffect,
  useState,
} from "react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import StatCard from "../components/StatCard";

import "../styles/Dashboard.css";

function HealthcareDashboard() {
  const navigate =
    useNavigate();
  const [predictions, setPredictions] = useState([]);

const [loading, setLoading] = useState(true);


useEffect(() => {

  const fetchPredictions = async () => {

    try {

      const token =
        localStorage.getItem(
          "malnutrition_token"
        );


      const response =
        await fetch(
          "http://localhost:9099/predictions",
          {
            headers: {
              Authorization:
                `Bearer ${token}`,
            },
          }
        );


      const data =
        await response.json();


      if(data.success){

        setPredictions(
          data.records
        );

      }


    } catch(error){

      console.error(
        "Prediction fetch error:",
        error
      );

    }
    finally{

      setLoading(false);

    }

  };


  fetchPredictions();


}, []);

  const actions = [
    {
      title:
        "Register a Child",

      description:
        "Add child and family health information.",

      icon:
        <UserPlus size={26} />,

      path:
        "/child-registration",
    },

    {
      title:
        "Predict Risk",

      description:
        "Use the ML model to predict malnutrition risk.",

      icon:
        <HeartPulse size={26} />,

      path:
        "/risk-prediction",
    },

    {
      title:
        "View History",

      description:
        "Review previous risk predictions.",

      icon:
        <ClipboardList size={26} />,

      path:
        "/prediction-history",
    },
  ];
  const childrenRegistered =
  predictions.length;


const childrenAtRisk =
  predictions.filter(
    item =>
      item.risk_category &&
      item.risk_category
      .toLowerCase()
      .includes("high")
  ).length;


const interventions =
  predictions.filter(
    item =>
      item.intervention
  ).length;

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar
          title="Healthcare Dashboard"
          description="Monitor children, predict nutritional risk, and provide timely interventions."
        />

        <section className="statistics-grid">
          <StatCard
            icon={
              <Users
                size={28}
              />
            }
            title="Children Registered"
            value={
 loading
 ? "..."
 : childrenRegistered
}
            description="Total child records"
            type="green"
          />

          <StatCard
            icon={
              <Activity
                size={28}
              />
            }
            title="Children at Risk"
            value={
 loading
 ? "..."
 : childrenAtRisk
}
            description="High risk cases"
            type="orange"
          />

          <StatCard
            icon={
              <ClipboardList
                size={28}
              />
            }
            title="Interventions"
            value={
 loading
 ? "..."
 : interventions
}
            description="ML recommendations"
            type="blue"
          />
        </section>

        <section className="content-grid">
          <div>
            <div className="section-heading">
              <p>
                QUICK ACTIONS
              </p>

              <h2>
                Healthcare
                Services
              </h2>
            </div>

            <div className="action-grid">
              {actions.map(
                (
                  action
                ) => (
                  <button
                    key={
                      action.path
                    }
                    className="action-card"
                    onClick={() =>
                      navigate(
                        action.path
                      )
                    }
                  >
                    <div className="action-icon">
                      {
                        action.icon
                      }
                    </div>

                    <h3>
                      {
                        action.title
                      }
                    </h3>

                    <p>
                      {
                        action.description
                      }
                    </p>

                    <span>
                      Open →
                    </span>
                  </button>
                )
              )}
            </div>
          </div>

          <div className="dashboard-panel">
            <div className="section-heading">
              <p>
                SYSTEM STATUS
              </p>

              <h2>
                Services
              </h2>
            </div>

            <div className="status-row">
              <div>
                <strong>
                  ML Prediction
                  Model
                </strong>

                <span>
                  Ready for
                  prediction
                </span>
              </div>

              <b className="status-success">
                Active
              </b>
            </div>

            <div className="status-row">
              <div>
                <strong>
                  FastAPI
                  Backend
                </strong>

                <span>
                  Connected
                </span>
              </div>

              <b className="status-success">
                Online
              </b>
            </div>

            <div className="status-row">
              <div>
                <strong>
                  Intervention
                  System
                </strong>

                <span>
                  Recommendations
                  available
                </span>
              </div>

              <b className="status-success">
                Ready
              </b>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default HealthcareDashboard;