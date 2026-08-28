import { useState, useEffect } from "react";
import { Mic, MicOff, Globe } from "lucide-react";

/**
 * Multilingual Voice Input Button Component (Web Speech API)
 * Supports Speech-to-Text in English (en-IN), Kannada (kn-IN), and Hindi (hi-IN)
 */
function VoiceInputButton({ onSpeechResult, fieldName = "Field", currentLang = "en-IN" }) {
  const [isListening, setIsListening] = useState(false);
  const [language, setLanguage] = useState(currentLang);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSupported(false);
    }
  }, []);

  const toggleListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input is not supported in this browser. Please use Chrome or Edge.");
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = language;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        if (transcript && onSpeechResult) {
          onSpeechResult(transcript);
        }
        setIsListening(false);
      };

      recognition.onerror = (event) => {
        console.warn("Speech recognition error:", event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.start();
    } catch (err) {
      console.error("Speech recognition startup error:", err);
      setIsListening(false);
    }
  };

  if (!supported) return null;

  return (
    <div className="voice-input-container" style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
      <button
        type="button"
        className={`voice-mic-btn ${isListening ? "listening" : ""}`}
        onClick={toggleListening}
        title={`Click to speak ${fieldName} (${language})`}
        style={{
          border: "none",
          background: isListening ? "#ef4444" : "#ecfdf5",
          color: isListening ? "white" : "#059669",
          padding: "6px 10px",
          borderRadius: "8px",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: "4px",
          fontSize: "12px",
          fontWeight: "600",
          boxShadow: isListening ? "0 0 12px rgba(239, 68, 68, 0.6)" : "none",
          transition: "all 0.2s ease"
        }}
      >
        {isListening ? <MicOff size={14} /> : <Mic size={14} />}
        <span>{isListening ? "Listening..." : "Speak"}</span>
      </button>

      <select
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
        style={{
          padding: "4px 6px",
          borderRadius: "6px",
          border: "1px solid #cbd5e1",
          fontSize: "11px",
          background: "white",
          color: "#475569"
        }}
      >
        <option value="en-IN">English (IN)</option>
        <option value="kn-IN">ಕನ್ನಡ (Kannada)</option>
        <option value="hi-IN">हिन्दी (Hindi)</option>
      </select>
    </div>
  );
}

export default VoiceInputButton;
