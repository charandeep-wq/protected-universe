import React, { useState } from "react";
import { X, Calendar, Flag, FileText, AlertCircle } from "lucide-react";

function ScheduleFollowUpModal({ isOpen, onClose, onSubmit, submitting }) {
  const [followUpDate, setFollowUpDate] = useState("");
  const [reason, setReason] = useState("Routine Growth Monitoring Assessment");
  const [priority, setPriority] = useState("Routine");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!followUpDate) {
      setError("Please select a follow-up date.");
      return;
    }

    onSubmit({
      follow_up_date: followUpDate,
      reason,
      priority,
      notes: notes.trim() || null
    });
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <h3>Schedule Follow-Up Monitoring Visit</h3>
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
            <label><Calendar size={14} /> Target Follow-up Date *</label>
            <input
              type="date"
              value={followUpDate}
              onChange={(e) => setFollowUpDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label><Flag size={14} /> Visit Priority Level</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value)}>
              <option value="Routine">Routine (Anganwadi Visit)</option>
              <option value="High Priority">High Priority (Weight Faltering / MAM)</option>
              <option value="Urgent Clinical">Urgent Clinical (SAM / Referral)</option>
            </select>
          </div>

          <div className="form-group">
            <label>Purpose / Reason for Follow-up</label>
            <input
              type="text"
              placeholder="e.g. Evaluate weight gain after supplementary feeding..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label><FileText size={14} /> Additional Instructions / Notes</label>
            <textarea
              rows="3"
              placeholder="Record instructions for ASHA / Anganwadi worker..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? "Scheduling..." : "Schedule Follow-up"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ScheduleFollowUpModal;
