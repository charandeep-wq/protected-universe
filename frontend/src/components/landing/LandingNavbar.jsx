import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ShieldCheck, ArrowRight } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

import "../../styles/landing.css";

function LandingNavbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id) => {
    setOpen(false);
    const section = document.getElementById(id);
    if (section) {
      section.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  return (
    <motion.header
      className={`landing-header ${scrolled ? "scrolled" : ""}`}
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="landing-nav">
        {/* LOGO & BRAND */}
        <button
          className="landing-brand"
          onClick={() => scrollToSection("home")}
          aria-label="NutriMap Home"
        >
          <div className="brand-icon">
            <ShieldCheck size={24} />
          </div>
          <div className="brand-text">
            <strong>NutriMap</strong>
            <span>Healthcare AI Platform</span>
          </div>
        </button>

        {/* DESKTOP NAVIGATION LINKS */}
        <nav className="landing-links desktop-only" aria-label="Main Navigation">
          <button onClick={() => scrollToSection("home")} className="nav-link">
            Home
          </button>

          <button onClick={() => scrollToSection("risk-map-preview")} className="nav-link">
            Risk Mapping
          </button>

          <button onClick={() => scrollToSection("ml-intelligence")} className="nav-link">
            AI Technology
          </button>

          <button onClick={() => scrollToSection("features")} className="nav-link">
            Features
          </button>

          <button onClick={() => scrollToSection("simulator")} className="nav-link">
            Simulator
          </button>

          <button onClick={() => scrollToSection("purpose")} className="nav-link">
            About Us
          </button>

          <button onClick={() => scrollToSection("faq")} className="nav-link">
            FAQ
          </button>
        </nav>

        {/* ACTION BUTTONS */}
        <div className="landing-actions desktop-only">
          <button
            className="login-button"
            onClick={() => navigate("/login")}
          >
            Sign In
          </button>

          <button
            className="signup-button glow-effect"
            onClick={() => navigate("/signup")}
          >
            <span>Start Risk Assessment</span>
            <ArrowRight size={16} />
          </button>
        </div>

        {/* MOBILE MENU TOGGLE */}
        <button
          className="mobile-menu-btn mobile-only"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation menu"
          aria-expanded={open}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* MOBILE MENU DRAWER */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="mobile-nav-drawer mobile-only"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="mobile-nav-inner">
              <button onClick={() => scrollToSection("home")}>Home</button>
              <button onClick={() => scrollToSection("risk-map-preview")}>Risk Mapping</button>
              <button onClick={() => scrollToSection("ml-intelligence")}>AI Technology</button>
              <button onClick={() => scrollToSection("features")}>Features</button>
              <button onClick={() => scrollToSection("simulator")}>Simulator</button>
              <button onClick={() => scrollToSection("purpose")}>About Us</button>
              <button onClick={() => scrollToSection("faq")}>FAQ</button>

              <div className="mobile-actions">
                <button className="login-button" onClick={() => navigate("/login")}>
                  Sign In
                </button>
                <button className="signup-button" onClick={() => navigate("/signup")}>
                  Start Risk Assessment <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

export default LandingNavbar;