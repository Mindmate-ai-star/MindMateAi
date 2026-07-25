import os
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional

from backend.database import engine, Base, get_db
from backend.models import (
    User, JournalEntry, MoodLog, Goal, ProgressLog, AIRecommendation, WellnessReport,
    EmergencyContact, EmergencyAlertLog, UserMemory, UserFitnessProfile, ChatMessage
)
from backend.schemas import (
    UserCreate, UserLogin, GoogleLogin, Token, UserResponse,
    JournalCreate, JournalResponse, MoodLogCreate, MoodLogResponse,
    GoalCreate, GoalUpdate, GoalResponse, ProgressLogCreate, ProgressLogResponse,
    AIRecommendationResponse, DashboardSummary, WellnessReportResponse,
    EmergencyContactCreate, EmergencyContactResponse, EmergencyAlertLogResponse,
    UserMemoryCreate, UserMemoryResponse, UserFitnessProfileUpdate, UserFitnessProfileResponse,
    ChatMessageLogResponse
)
from backend.auth import get_password_hash, verify_password, create_access_token, get_current_user
from backend.ai_service import analyze_journal_entry, generate_chat_response, analyze_risk_level, generate_fitness_plan
from backend.analytics_service import analyze_user_data

# Create database tables
try:
    Base.metadata.create_all(bind=engine)
except Exception as e:
    print(f"Skipping create_all due to error: {e}")

# Auto-migrate: add any new columns that don't exist yet
try:
    from sqlalchemy import text, inspect as sa_inspect
    _inspector = sa_inspect(engine)
    _users_cols = [c['name'] for c in _inspector.get_columns('users')]
    with engine.connect() as _conn:
        if 'personality_mode' not in _users_cols:
            _conn.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS personality_mode VARCHAR NOT NULL DEFAULT 'Friendly Friend'"))
            _conn.commit()
except Exception as _e:
    print(f"Auto-migration warning: {_e}")

app = FastAPI(
    title="MindMate AI Backend",
    description="Production-ready API for the MindMate AI Personal Wellness Companion.",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- ROOT ---

@app.get("/api/fitness-plan")
def get_fitness_plan(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = db.query(UserFitnessProfile).filter(UserFitnessProfile.user_id == current_user.id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Fitness profile not found. Please create one first.")
    
    profile_dict = {
        "fitness_goal": profile.fitness_goal,
        "weight_kg": profile.weight_kg,
        "height_cm": profile.height_cm,
        "age": profile.age,
        "activity_level": profile.activity_level,
        "medical_conditions": profile.medical_conditions
    }
    
    plan_markdown = generate_fitness_plan(profile_dict)
    return {"plan": plan_markdown}
