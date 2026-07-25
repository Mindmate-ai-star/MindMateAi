from sqlalchemy import Column, Integer, String, Float, Text, DateTime, ForeignKey, Boolean, JSON
from sqlalchemy.orm import relationship as orm_relationship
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
    role = Column(String, default="user", nullable=False)  # user, parent, doctor, admin

    journals = orm_relationship("JournalEntry", back_populates="user", cascade="all, delete-orphan")
    mood_logs = orm_relationship("MoodLog", back_populates="user", cascade="all, delete-orphan")
    goals = orm_relationship("Goal", back_populates="user", cascade="all, delete-orphan")
    progress_logs = orm_relationship("ProgressLog", back_populates="user", cascade="all, delete-orphan")
    recommendations = orm_relationship("AIRecommendation", back_populates="user", cascade="all, delete-orphan")
    wellness_reports = orm_relationship("WellnessReport", back_populates="user", cascade="all, delete-orphan")
    health_records = orm_relationship("DailyHealthRecord", back_populates="user", cascade="all, delete-orphan")
    workouts = orm_relationship("WorkoutHistory", back_populates="user", cascade="all, delete-orphan")
    emergency_contacts = orm_relationship("EmergencyContact", back_populates="user", cascade="all, delete-orphan")
    alert_logs = orm_relationship("EmergencyAlertLog", back_populates="user", cascade="all, delete-orphan")
    memories = orm_relationship("UserMemory", back_populates="user", cascade="all, delete-orphan")
    fitness_profile = orm_relationship("UserFitnessProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    chat_messages = orm_relationship("ChatMessage", back_populates="user", cascade="all, delete-orphan")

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

    user = orm_relationship("User", back_populates="health_records")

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
    
    user = orm_relationship("User", back_populates="workouts")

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

    user = orm_relationship("User", back_populates="journals")

class MoodLog(Base):
    __tablename__ = "mood_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    score = Column(Integer, nullable=False)  # 1-10
    stress_level = Column(Integer, default=0)
    anxiety_level = Column(Integer, default=0)
    notes = Column(Text, nullable=True)
    date = Column(DateTime, default=datetime.utcnow)

    user = orm_relationship("User", back_populates="mood_logs")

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

    user = orm_relationship("User", back_populates="goals")

class ProgressLog(Base):
    __tablename__ = "progress_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    module_type = Column(String, nullable=False)  # career, study, fitness, anxiety, relationship, sleep, productivity, other
    metrics = Column(JSON, nullable=False)         # key-value logs e.g. {water_ml: 1200, steps: 5000} or {focus_minutes: 90}
    date = Column(DateTime, default=datetime.utcnow)

    user = orm_relationship("User", back_populates="progress_logs")

class AIRecommendation(Base):
    __tablename__ = "ai_recommendations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    category = Column(String, nullable=False)
    content = Column(Text, nullable=False)
    priority = Column(String, default="medium")  # high, medium, low
    completed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = orm_relationship("User", back_populates="recommendations")

class WellnessReport(Base):
    __tablename__ = "wellness_reports"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    calculated_date = Column(DateTime, default=datetime.utcnow)
    overall_score = Column(Integer, nullable=False)
    summary = Column(Text, nullable=False)
    analytics_breakdown = Column(JSON, nullable=True)

    user = orm_relationship("User", back_populates="wellness_reports")

class EmergencyContact(Base):
    __tablename__ = "emergency_contacts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    name = Column(String, nullable=False)
    relationship = Column(String, nullable=False)
    phone_number = Column(String, nullable=False)
    email = Column(String, nullable=True)
    receive_sms_alerts = Column(Boolean, default=True)
    receive_whatsapp_alerts = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = orm_relationship("User", back_populates="emergency_contacts")

class EmergencyAlertLog(Base):
    __tablename__ = "emergency_alert_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)
    risk_level = Column(String, nullable=False)
    confidence_score = Column(Float, nullable=False)
    alert_summary = Column(Text, nullable=False)
    contacts_notified = Column(JSON, nullable=True)

    user = orm_relationship("User", back_populates="alert_logs")

class UserMemory(Base):
    __tablename__ = "user_memories"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    category = Column(String, nullable=False)  # goal, strategy, milestone, trigger, general
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = orm_relationship("User", back_populates="memories")

class UserFitnessProfile(Base):
    __tablename__ = "user_fitness_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    age = Column(Integer, nullable=True)
    weight_kg = Column(Float, nullable=True)
    height_cm = Column(Float, nullable=True)
    bmi = Column(Float, nullable=True)
    fitness_goals = Column(String, nullable=True) # e.g., weight loss, muscle gain
    energy_level = Column(String, nullable=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = orm_relationship("User", back_populates="fitness_profile")

class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    role = Column(String, nullable=False) # 'user' or 'ai'
    content = Column(Text, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)
    
    # Metadata for AI accuracy & safety analysis
    emotion = Column(String, nullable=True)
    intent = Column(String, nullable=True)
    risk_level = Column(String, default="Safe") # Safe, Mild, Moderate, High, Critical
    confidence_score = Column(Float, default=1.0)
    
    user = orm_relationship("User", back_populates="chat_messages")
