import {
  CircleCheck,
  HeartPulse,
} from "lucide-react";

function ResultCard({
  result,
}) {
  if (!result) {
    return null;
  }

  const riskClass =
    result.risk
      .toLowerCase()
      .replace(
        " ",
        "-"
      );

  return (
    <div className="result-card">
      <div className="result-header">
        <div>
          <p>
            PREDICTION RESULT
          </p>

          <h2>
            Malnutrition Risk
          </h2>
        </div>

        <HeartPulse
          size={34}
        />
      </div>

      <div
        className={`risk-result ${riskClass}`}
      >
        <h3>
          {result.risk}
        </h3>

        <strong>
          {result.percentage}%
        </strong>
      </div>

      <div className="result-intervention">
        <CircleCheck
          size={21}
        />

        <div>
          <h4>
            Recommended Intervention
          </h4>

          <p>
            {
              result.intervention
            }
          </p>
        </div>
      </div>
    </div>
  );
}

export default ResultCard;