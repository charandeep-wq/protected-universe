import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import MapView from "../components/MapView";

import "../styles/Map.css";

function GISMap() {
  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar
          title="GIS Malnutrition Risk Map"
          description="Visualize area-wise malnutrition-risk distribution."
        />

        <div className="gis-page">
          <div className="gis-header">
            <div>
              <p>
                GEOGRAPHICAL
                ANALYSIS
              </p>

              <h2>
                Area-Wise Risk
                Mapping
              </h2>
            </div>

            <select>
              <option>
                Kasaragod
                District
              </option>

              <option>
                All Areas
              </option>
            </select>
          </div>

          <MapView />
        </div>
      </main>
    </div>
  );
}

export default GISMap;