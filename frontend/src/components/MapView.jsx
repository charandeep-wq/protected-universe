import {
  MapPin,
} from "lucide-react";

function MapView() {
  const locations = [
    {
      name:
        "Kasaragod North",
      risk:
        "High",
      position:
        "marker-one",
    },
    {
      name:
        "Kasaragod Central",
      risk:
        "Moderate",
      position:
        "marker-two",
    },
    {
      name:
        "Kasaragod South",
      risk:
        "Low",
      position:
        "marker-three",
    },
  ];

  return (
    <div className="map-container">
      <div className="map-grid" />

      {locations.map(
        (location) => (
          <div
            key={
              location.name
            }
            className={`map-marker ${location.position}`}
          >
            <MapPin
              size={31}
            />

            <div className="marker-info">
              <strong>
                {
                  location.name
                }
              </strong>

              <span>
                {
                  location.risk
                }{" "}
                Risk
              </span>
            </div>
          </div>
        )
      )}

      <div className="map-legend">
        <h4>
          Risk Level
        </h4>

        <p>
          🟢 Low Risk
        </p>

        <p>
          🟠 Moderate Risk
        </p>

        <p>
          🔴 High Risk
        </p>
      </div>
    </div>
  );
}

export default MapView;