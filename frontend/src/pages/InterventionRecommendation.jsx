import {
  CheckCircle2,
  HeartHandshake,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";

import "../styles/Dashboard.css";

function InterventionRecommendation() {
  const interventions = [
    {
      risk:
        "Low Risk",

      action:
        "Growth Monitoring",

      program:
        "ICDS and POSHAN Abhiyaan",

      description:
        "Continue regular growth monitoring and provide nutrition education.",
    },

    {
      risk:
        "Moderate Risk",

      action:
        "Supplementary Nutrition",

      program:
        "Anganwadi Nutrition Services",

      description:
        "Provide supplementary nutrition and monitor the child frequently.",
    },

    {
      risk:
        "High Risk",

      action:
        "Clinical Assessment",

      program:
        "NRC and Healthcare Referral",

      description:
        "Refer the child for immediate medical assessment and therapeutic nutrition.",
    },
  ];

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar
          title="Intervention Recommendations"
          description="Recommended actions based on malnutrition-risk level."
        />

        <div className="intervention-grid">
          {interventions.map(
            (
              item
            ) => (
              <article
                key={
                  item.risk
                }
                className="intervention-card"
              >
                <div className="intervention-icon">
                  <HeartHandshake
                    size={29}
                  />
                </div>

                <span>
                  {
                    item.risk
                  }
                </span>

                <h2>
                  {
                    item.action
                  }
                </h2>

                <p>
                  {
                    item.description
                  }
                </p>

                <div className="program-box">
                  <CheckCircle2
                    size={19}
                  />

                  <div>
                    <strong>
                      Government
                      Program
                    </strong>

                    <p>
                      {
                        item.program
                      }
                    </p>
                  </div>
                </div>
              </article>
            )
          )}
        </div>
      </main>
    </div>
  );
}

export default InterventionRecommendation;