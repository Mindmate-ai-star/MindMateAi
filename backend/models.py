from sqlalchemy import Column, Integer, String, Float, Text, DateTime, ForeignKey, Boolean, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from backend.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    personality_mode = Column(String, default="Friendly Friend", nullable=False)

    journals = relationship("JournalEntry", back_populates="user", cascade="all, delete-orphan")
    mood_logs = relationship("MoodLog", back_populates="user", cascade="all, delete-orphan")
    goals = relationship("Goal", back_populates="user", cascade="all, delete-orphan")
    progress_logs = relationship("ProgressLog", back_populates="user", cascade="all, delete-orphan")
    recommendations = relationship("AIRecommendation", back_populates="user", cascade="all, delete-orphan")
    wellness_reports = relationship("WellnessReport", back_populates="user", cascade="all, delete-orphan")
    health_records = relationship("DailyHealthRecord", back_populates="user", cascade="all, delete-orphan")
    workouts = relationship("WorkoutHistory", back_populates="user", cascade="all, delete-orphan")

class DailyHealthRecord(Base):
    __tablename__ = "daily_health_records"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    date = Column(String, index=True, nullable=False)  # YYYY-MM-DD
    weight = Column(Float, nullable=True)
    water_ml = Column(Integer, default=0)
    calories_consumed = Column(Integer, default=0)
    exercise_minutes = Column(Integer, default=0)
    sleep_hours = Column(Float, default=0.0)

    user = relationship("User", back_populates="health_records")

class WorkoutHistory(Base):
    __tablename__ = "workout_history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    date = Column(DateTime, default=datetime.utcnow)
    exercise_name = Column(String, nullable=False)
    duration_minutes = Column(Integer, default=0)
    total_reps = Column(Integer, default=0)
    correct_reps = Column(Integer, default=0)
    accuracy_percentage = Column(Float, default=0.0)
    calories_burned = Column(Integer, default=0)
    average_form_score = Column(Float, default=0.0)
    
    user = relationship("User", back_populates="workouts")

class JournalEntry(Base):
    __tablename__ = "journal_entries"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    text = Column(Text, nullable=False)
    category = Column(String, nullable=False)  # Career Stress, Study Pressure, Fitness, Anxiety, Relationship, Sleep, Productivity, Other
    mood_score = Column(Integer, nullable=False)  # 1-10
    wellness_score = Column(Integer, nullable=False)  # 0-100
    date = Column(DateTime, default=datetime.utcnow)

    # Emotional Metrics
    stress_level = Column(Integer, default=0)       # 0-10
    anxiety_level = Column(Integer, default=0)      # 0-10
    happiness_level = Column(Integer, default=0)    # 0-10
    motivation_level = Column(Integer, default=0)   # 0-10
    burnout_risk = Column(Integer, default=0)       # 0-10
    productivity_level = Column(Integer, default=0) # 0-10
    confidence_level = Column(Integer, default=0)   # 0-10

    # Structured AI text response
    emotional_analysis = Column(Text, nullable=True)
    personalized_advice = Column(Text, nullable=True)
    improvement_plan = Column(JSON, nullable=True)  # List of steps

    user = relationship("User", back_populates="journals")

class MoodLog(Base):
    __tablename__ = "mood_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    score = Column(Integer, nullable=False)  # 1-10
    stress_level = Column(Integer, default=0)
    anxiety_level = Column(Integer, default=0)
    notes = Column(Text, nullable=True)
    date = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="mood_logs")

class Goal(Base):
    __tablename__ = "goals"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    category = Column(String, nullable=False)
    target_date = Column(DateTime, nullable=True)
    status = Column(String, default="active")  # active, completed, deferred
    progress = Column(Integer, default=0)      # 0-100
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="goals")

class ProgressLog(Base):
    __tablename__ = "progress_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    module_type = Column(String, nullable=False)  # career, study, fitness, anxiety, relationship, sleep, productivity, other
    metrics = Column(JSON, nullable=False)         # key-value logs e.g. {water_ml: 1200, steps: 5000} or {focus_minutes: 90}
    date = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="progress_logs")

class AIRecommendation(Base):
    __tablename__ = "ai_recommendations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    category = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    priority = Column(String, default="medium")  # high, medium, low
    completed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="recommendations")

class WellnessReport(Base):
    __tablename__ = "wellness_reports"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    calculated_date = Column(DateTime, default=datetime.utcnow)
    overall_score = Column(Integer, nullable=False)
    summary = Column(Text, nullable=False)
    analytics_breakdown = Column(JSON, nullable=True)

    user = relationship("User", back_populates="wellness_reports")
