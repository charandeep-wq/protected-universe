import React, { useMemo } from "react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";

import "../../styles/charts.css";

const RISK_COLORS = [
  "#EF4444",
  "#F59E0B",
  "#22C55E",
];


function DashboardCharts({
  predictions = [],
  total = 0,
  highRisk = 0,
  moderateRisk = 0,
}) {


  /* =====================================================
     MONTHLY SCREENING
  ===================================================== */

  const monthlyTrend = useMemo(() => {

    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    const year = new Date().getFullYear();

    return months.map((month, monthIndex) => {

      const screened = predictions.filter((item) => {

        if (!item.created_at) {
          return false;
        }

        const date = new Date(item.created_at);

        return (
          date.getFullYear() === year &&
          date.getMonth() === monthIndex
        );

      }).length;

      return {
        month,
        screened,
      };

    });

  }, [predictions]);


  /* =====================================================
     RISK COUNTS
  ===================================================== */

  const healthyCount = Math.max(
    total - highRisk - moderateRisk,
    0
  );


  /* =====================================================
     RISK DISTRIBUTION
  ===================================================== */

  const riskData = [
    {
      name: "High Risk",
      value: highRisk,
    },
    {
      name: "Moderate Risk",
      value: moderateRisk,
    },
    {
      name: "Healthy",
      value: healthyCount,
    },
  ];


  /* =====================================================
     RISK PERCENTAGE
  ===================================================== */

  const riskPercentage =
    total > 0
      ? Math.round(
          ((highRisk + moderateRisk) / total) * 100
        )
      : 0;


  /* =====================================================
     BENEFICIARY CATEGORY
  ===================================================== */

  const beneficiaryData = useMemo(() => {

    let children = 0;
    let women = 0;
    let men = 0;
    let pregnant = 0;

    predictions.forEach((item) => {

      const type =
        item.person_type ||
        "Child";

      if (type === "Child") {
        children++;
      }

      if (type === "Woman") {
        women++;
      }

      if (type === "Man") {
        men++;
      }

      if (
        item.pregnancy_status ===
        "Pregnant"
      ) {
        pregnant++;
      }

    });


    return [
      {
        category: "Children",
        count: children,
      },
      {
        category: "Women",
        count: women,
      },
      {
        category: "Men",
        count: men,
      },
      {
        category: "Pregnant",
        count: pregnant,
      },
    ];

  }, [predictions]);


  /* =====================================================
     CUSTOM TOOLTIP
  ===================================================== */

  function CustomTooltip({
    active,
    payload,
    label,
  }) {

    if (
      !active ||
      !payload ||
      payload.length === 0
    ) {
      return null;
    }


    return (
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #e5e7eb",
          borderRadius: "12px",
          padding: "12px 16px",
          boxShadow:
            "0 10px 30px rgba(0,0,0,0.08)",
        }}
      >

        {label && (
          <div
            style={{
              fontWeight: "600",
              marginBottom: "6px",
              color: "#111827",
            }}
          >
            {label}
          </div>
        )}


        {payload.map((item, index) => (

          <div
            key={index}
            style={{
              fontSize: "13px",
              color: "#4B5563",
            }}
          >

            {item.name}:{" "}

            <strong
              style={{
                color: "#111827",
              }}
            >
              {item.value}
            </strong>

          </div>

        ))}

      </div>
    );

  }


  /* =====================================================
     COMPONENT
  ===================================================== */

  return (

    <section className="dashboard-charts">


      {/* =================================================
          1. MONTHLY SCREENING
      ================================================= */}

      <div className="chart-card">

        <div className="section-heading">

          <p>
            MONTHLY SCREENING
          </p>

          <h2>
            Screening Trend
          </h2>

          <span>
            Beneficiary assessments throughout the year
          </span>

        </div>


        <div className="chart-container">

          <ResponsiveContainer
            width="100%"
            height={300}
          >

            <LineChart
              data={monthlyTrend}
              margin={{
                top: 10,
                right: 20,
                left: 0,
                bottom: 5,
              }}
            >

              <CartesianGrid
                strokeDasharray="3 3"
              />

              <XAxis
                dataKey="month"
              />

              <YAxis
                allowDecimals={false}
              />

              <Tooltip
                content={
                  <CustomTooltip />
                }
              />

              <Legend />


              <Line
                type="monotone"
                dataKey="screened"
                name="Screened"
                stroke="#16A34A"
                strokeWidth={3}
                dot={{
                  r: 4,
                }}
                activeDot={{
                  r: 7,
                }}
              />

            </LineChart>

          </ResponsiveContainer>

        </div>

      </div>



      {/* =================================================
          2. RISK DISTRIBUTION
      ================================================= */}

      <div className="chart-card">

        <div className="section-heading">

          <p>
            NUTRITION STATUS
          </p>

          <h2>
            Risk Distribution
          </h2>

          <span>
            {riskPercentage}% of beneficiaries need
            monitoring or intervention
          </span>

        </div>


        <div className="chart-container">

          <ResponsiveContainer
            width="100%"
            height={300}
          >

            <PieChart>

              <Pie
                data={riskData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={95}
                paddingAngle={4}
                label
              >

                {riskData.map(
                  (item, index) => (

                    <Cell
                      key={item.name}
                      fill={
                        RISK_COLORS[
                          index
                        ]
                      }
                    />

                  )
                )}

              </Pie>


              <Tooltip
                content={
                  <CustomTooltip />
                }
              />

              <Legend />

            </PieChart>

          </ResponsiveContainer>

        </div>


        {/* RISK SUMMARY */}

        <div className="risk-summary">

          <div>

            <strong>
              {highRisk}
            </strong>

            <span>
              High Risk
            </span>

          </div>


          <div>

            <strong>
              {moderateRisk}
            </strong>

            <span>
              Moderate
            </span>

          </div>


          <div>

            <strong>
              {healthyCount}
            </strong>

            <span>
              Healthy
            </span>

          </div>

        </div>

      </div>



      {/* =================================================
          3. BENEFICIARY POPULATION
      ================================================= */}

      <div className="chart-card">

        <div className="section-heading">

          <p>
            BENEFICIARY CATEGORY
          </p>

          <h2>
            Population Overview
          </h2>

          <span>
            Registered beneficiaries by category
          </span>

        </div>


        <div className="chart-container">

          <ResponsiveContainer
            width="100%"
            height={300}
          >

            <BarChart
              data={beneficiaryData}
              margin={{
                top: 10,
                right: 20,
                left: 0,
                bottom: 5,
              }}
            >

              <CartesianGrid
                strokeDasharray="3 3"
              />

              <XAxis
                dataKey="category"
              />

              <YAxis
                allowDecimals={false}
              />

              <Tooltip
                content={
                  <CustomTooltip />
                }
              />

              <Legend />


              <Bar
                dataKey="count"
                name="Beneficiaries"
                fill="#2563EB"
                radius={[
                  8,
                  8,
                  0,
                  0,
                ]}
              />

            </BarChart>

          </ResponsiveContainer>

        </div>

      </div>


    </section>

  );

}


export default DashboardCharts;