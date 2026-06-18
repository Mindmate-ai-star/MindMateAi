import os
import sys
import unittest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Add workspace path to python search path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.database import Base
from backend.models import User, JournalEntry, MoodLog, Goal
from backend.auth import get_password_hash, verify_password
from backend.analytics_service import analyze_user_data
from backend.ai_service import get_heuristic_analysis

class TestMindMateBackend(unittest.TestCase):
    def setUp(self):
        # Create an in-memory SQLite DB for clean unittest validation
        self.engine = create_engine("sqlite:///:memory:")
        TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=self.engine)
        Base.metadata.create_all(bind=self.engine)
        self.db = TestingSessionLocal()

    def tearDown(self):
        self.db.close()
        Base.metadata.drop_all(bind=self.engine)

    def test_auth_hashing(self):
        raw_pw = "securePass123"
        hashed = get_password_hash(raw_pw)
        self.assertTrue(verify_password(raw_pw, hashed))
        self.assertFalse(verify_password("wrongPass", hashed))

    def test_user_creation(self):
        user = User(username="wellnessTest", email="test@mindmate.com", hashed_password="hashed")
        self.db.add(user)
        self.db.commit()
        
        db_user = self.db.query(User).filter(User.username == "wellnessTest").first()
        self.assertIsNotNone(db_user)
        self.assertEqual(db_user.email, "test@mindmate.com")

    def test_ai_heuristics(self):
        result = get_heuristic_analysis(
            text="I feel extremely tired, overwhelmed and burned out by work project load.",
            category="Career & Job Stress",
            mood_score=3
        )
        self.assertGreaterEqual(result["burnout_risk"], 5)
        self.assertLessEqual(result["wellness_score"], 60)
        self.assertEqual(len(result["improvement_plan"]), 3)

    def test_sklearn_trend_analytics(self):
        # Create test user
        user = User(username="analyticsUser", email="user@test.com", hashed_password="pw")
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)

        # We need at least 2 journal entries for Scikit-Learn regression
        from datetime import datetime, timedelta
        
        j1 = JournalEntry(
            user_id=user.id,
            text="First entry, feeling okay",
            category="Anxiety & Stress",
            mood_score=6,
            wellness_score=60,
            stress_level=4,
            anxiety_level=3,
            burnout_risk=3,
            date=datetime.utcnow() - timedelta(days=2)
        )
        j2 = JournalEntry(
            user_id=user.id,
            text="Second entry, feeling much better!",
            category="Anxiety & Stress",
            mood_score=8,
            wellness_score=80,
            stress_level=2,
            anxiety_level=1,
            burnout_risk=2,
            date=datetime.utcnow() - timedelta(days=1)
        )
        self.db.add(j1)
        self.db.add(j2)
        self.db.commit()

        # Run analytical diagnostic
        analysis = analyze_user_data(self.db, user.id)
        
        # Verify predictions & averages
        self.assertEqual(analysis["wellness_score"], 70)  # average of 60 and 80
        self.assertEqual(analysis["mood_score_avg"], 7.0) # average of 6 and 8
        self.assertGreater(analysis["predicted_wellness_score"], 0)
        self.assertEqual(analysis["prediction_trend"], "positive") # wellness is growing (60 -> 80)

if __name__ == "__main__":
    unittest.main()
