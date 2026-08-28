"""
============================================================
Unit Tests for Centralized Risk Scoring & Classification
============================================================
Validates exact boundary edge-cases:
- 0.0 -> LOW
- 20.0 -> LOW
- 20.1 -> MODERATE
- 35.0 -> MODERATE
- 35.1 -> HIGH
- 50.0 -> HIGH
- 50.1 -> SEVERE
- 100.0 -> SEVERE
"""

import sys
import os
import unittest

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from services.risk_scoring import classify_risk_score, calculate_composite_risk_score, get_risk_contributors_breakdown

class TestRiskScoringBoundaries(unittest.TestCase):

    def test_risk_boundary_classification(self):
        self.assertEqual(classify_risk_score(0.0), "LOW")
        self.assertEqual(classify_risk_score(15.0), "LOW")
        self.assertEqual(classify_risk_score(20.0), "LOW")
        self.assertEqual(classify_risk_score(20.1), "MODERATE")
        self.assertEqual(classify_risk_score(25.0), "MODERATE")
        self.assertEqual(classify_risk_score(35.0), "MODERATE")
        self.assertEqual(classify_risk_score(35.1), "HIGH")
        self.assertEqual(classify_risk_score(45.0), "HIGH")
        self.assertEqual(classify_risk_score(50.0), "HIGH")
        self.assertEqual(classify_risk_score(50.1), "SEVERE")
        self.assertEqual(classify_risk_score(75.0), "SEVERE")
        self.assertEqual(classify_risk_score(100.0), "SEVERE")
        self.assertEqual(classify_risk_score(None), "Insufficient Data")

    def test_composite_risk_score_calculation(self):
        sample_indicators = {
            "stunting_pct": 34.6,
            "underweight_pct": 31.3,
            "wasting_pct": 19.2,
            "severe_wasting_pct": 8.0,
            "child_anemia_pct": 64.6
        }
        score = calculate_composite_risk_score(sample_indicators)
        self.assertTrue(0.0 <= score <= 100.0)
        self.assertIsInstance(score, float)

    def test_risk_contributors(self):
        sample_indicators = {
            "stunting_pct": 45.0,
            "underweight_pct": 40.0,
            "wasting_pct": 20.0,
            "child_anemia_pct": 75.0
        }
        contribs = get_risk_contributors_breakdown(sample_indicators)
        self.assertEqual(len(contribs), 3)
        self.assertIn("Child Anemia", contribs)
        self.assertIn("High Stunting", contribs)

if __name__ == "__main__":
    unittest.main()
