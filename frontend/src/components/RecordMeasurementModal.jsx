import React, { useState } from "react";
import { X, Calendar, Scale, Ruler, Activity, FileText, AlertCircle } from "lucide-react";

function RecordMeasurementModal({ isOpen, onClose, onSubmit, submitting }) {
  const [measurementDate, setMeasurementDate] = useState(new Date().toISOString().split("T")[0]);
  const [weightKg, setWeightKg] = useState("");
  const [heightCm, setHeightCm] = useState("");
  const [muacCm, setMuacCm] = useState("");
  const [headCircumferenceCm, setHeadCircumferenceCm] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const w = parseFloat(weightKg);
    const h = parseFloat(heightCm);
    const m = muacCm ? parseFloat(muacCm) : null;
    const hc = headCircumferenceCm ? parseFloat(headCircumferenceCm) : null;

    if (isNaN(w) || w <= 0 || w > 150) {
      setError("Please enter a valid weight between 0.1 and 150 kg.");
      return;
    }

    if (isNaN(h) || h <= 0 || h > 250) {
      setError("Please enter a valid height/length between 1 and 250 cm.");
      return;
    }

    if (muacCm !== "" && (isNaN(m) || m <= 0 || m > 60)) {
      setError("Please enter a valid MUAC between 1 and 60 cm.");
      return;
    }

    if (!measurementDate) {
      setError("Please select a valid measurement date.");
      return;
    }

    onSubmit({
      measurement_date: measurementDate,
      weight_kg: w,
      height_cm: h,
      muac_cm: m,
      head_circumference_cm: hc,
      notes: notes.trim() || null
    });
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <h3>Record New Growth Measurement</h3>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {error && (
          <div className="modal-error-alert">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label><Calendar size={14} /> Measurement Date *</label>
            <input
              type="date"
              value={measurementDate}
              onChange={(e) => setMeasurementDate(e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label><Scale size={14} /> Weight (kg) *</label>
              <input
                type="number"
                step="0.01"
                placeholder="e.g. 10.4"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label><Ruler size={14} /> Height / Length (cm) *</label>
              <input
                type="number"
                step="0.1"
                placeholder="e.g. 84.0"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label><Activity size={14} /> MUAC (cm) [Optional]</label>
              <input
                type="number"
                step="0.1"
                placeholder="e.g. 13.2"
                value={muacCm}
                onChange={(e) => setMuacCm(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label><Activity size={14} /> Head Circumference (cm) [Optional]</label>
              <input
                type="number"
                step="0.1"
                placeholder="e.g. 46.5"
                value={headCircumferenceCm}
                onChange={(e) => setHeadCircumferenceCm(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label><FileText size={14} /> Clinical Notes / Observations</label>
            <textarea
              rows="3"
              placeholder="Record dietary intake observations, illness history, or Anganwadi tracking notes..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? "Saving..." : "Save Measurement"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default RecordMeasurementModal;
