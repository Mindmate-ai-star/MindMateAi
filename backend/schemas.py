from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional, Dict, Any
from datetime import datetime

# --- AUTH SCHEMAS ---
class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=6)

class UserLogin(BaseModel):
    username_or_email: str
    password: str

class GoogleLogin(BaseModel):
    credential: str

class Token(BaseModel):
    access_token: str
    token_type: str

class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    created_at: datetime
    role: str

    class Config:
        from_attributes = True

# --- JOURNAL SCHEMAS ---
class JournalCreate(BaseModel):
    text: str
    category: str
    mood_score: int = Field(..., ge=1, le=10)

class JournalResponse(BaseModel):
    id: int
    user_id: int
    text: str
    category: str
    mood_score: int
    wellness_score: int
    date: datetime
    stress_level: int
    anxiety_level: int
    happiness_level: int
    motivation_level: int
    burnout_risk: int
    productivity_level: int
    confidence_level: int
    emotional_analysis: Optional[str] = None
    personalized_advice: Optional[str] = None
    improvement_plan: Optional[List[str]] = None

    class Config:
        from_attributes = True

# --- MOOD LOG SCHEMAS ---
class MoodLogCreate(BaseModel):
    score: int = Field(..., ge=1, le=10)
    stress_level: int = Field(0, ge=0, le=10)
    anxiety_level: int = Field(0, ge=0, le=10)
    notes: Optional[str] = None

class MoodLogResponse(BaseModel):
    id: int
    user_id: int
    score: int
    stress_level: int
    anxiety_level: int
    notes: Optional[str] = None
    date: datetime

    class Config:
        from_attributes = True

# --- GOAL SCHEMAS ---
class GoalCreate(BaseModel):
    title: str
    description: Optional[str] = None
    category: str
    target_date: Optional[datetime] = None

class GoalUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    target_date: Optional[datetime] = None
    status: Optional[str] = None
    progress: Optional[int] = Field(None, ge=0, le=10)

class GoalResponse(BaseModel):
    id: int
    user_id: int
    title: str
    description: Optional[str] = None
    category: str
    target_date: Optional[datetime] = None
    status: str
    progress: int
    created_at: datetime

    class Config:
        from_attributes = True

# --- PROGRESS LOG SCHEMAS ---
class ProgressLogCreate(BaseModel):
    module_type: str
    metrics: Dict[str, Any]

class ProgressLogResponse(BaseModel):
    id: int
    user_id: int
    module_type: str
    metrics: Dict[str, Any]
    date: datetime

    class Config:
        from_attributes = True

# --- HEALTH & WORKOUT SCHEMAS ---
class DailyHealthRecordUpdate(BaseModel):
    date: str
    weight: Optional[float] = None
    water_ml: Optional[int] = None
    calories_consumed: Optional[int] = None
    exercise_minutes: Optional[int] = None
    sleep_hours: Optional[float] = None

class DailyHealthRecordResponse(BaseModel):
    id: int
    date: str
    weight: Optional[float] = None
    water_ml: int
    calories_consumed: int
    exercise_minutes: int
    sleep_hours: float

    class Config:
        from_attributes = True

class WorkoutHistoryCreate(BaseModel):
    exercise_name: str
    duration_minutes: int
    total_reps: int
    correct_reps: int
    accuracy_percentage: float
    calories_burned: int
    average_form_score: float

class WorkoutHistoryResponse(WorkoutHistoryCreate):
    id: int
    user_id: int
    date: datetime

    class Config:
        from_attributes = True

# --- AI RECOMMENDATION SCHEMAS ---
class AIRecommendationResponse(BaseModel):
    id: int
    user_id: int
    category: str
    content: str
    priority: str
    completed: bool
    created_at: datetime

    class Config:
        from_attributes = True

# --- DASHBOARD & ANALYTICS SCHEMAS ---
class WellnessReportResponse(BaseModel):
    id: int
    user_id: int
    calculated_date: datetime
    overall_score: int
    summary: str
    analytics_breakdown: Optional[Dict[str, Any]] = None

    class Config:
        from_attributes = True

class DashboardSummary(BaseModel):
    wellness_score: int
    predicted_wellness_score: int
    prediction_trend: str  # positive, stable, risk
    mood_score_avg: float
    burnout_risk_avg: float
    goals_progress: float
    recent_journals: List[JournalResponse]
    recent_moods: List[MoodLogResponse]
    active_goals: List[GoalResponse]
    recommendations: List[AIRecommendationResponse]
    weekly_mood_trend: List[Dict[str, Any]]  # [{"date": "Mon", "mood": 7}]

# --- CHAT SCHEMAS ---
class ChatMessageRequest(BaseModel):
    message: str
    personalityMode: Optional[str] = "Friendly Friend"

class ChatMessageResponse(BaseModel):
    reply: str
    languageDetected: str = "en"
    emotion: str = "neutral"
    intent: str = "general"
    isCrisis: bool = False
    risk_level: str = "Safe"
    confidence_score: float = 1.0

class PersonalityUpdateRequest(BaseModel):
    personalityMode: str

class PersonalityResponse(BaseModel):
    personalityMode: str


# --- NEW SCHEMAS FOR PRODUCTION UPGRADE ---

class EmergencyContactCreate(BaseModel):
    name: str
    relationship: str
    phone_number: str
    email: Optional[str] = None
    receive_sms_alerts: bool = True
    receive_whatsapp_alerts: bool = True

class EmergencyContactResponse(EmergencyContactCreate):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True

class EmergencyAlertLogResponse(BaseModel):
    id: int
    user_id: int
    timestamp: datetime
    risk_level: str
    confidence_score: float
    alert_summary: str
    contacts_notified: Optional[Any] = None

    class Config:
        from_attributes = True

class UserMemoryCreate(BaseModel):
    category: str
    content: str

class UserMemoryResponse(UserMemoryCreate):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class UserFitnessProfileUpdate(BaseModel):
    age: Optional[int] = None
    weight_kg: Optional[float] = None
    height_cm: Optional[float] = None
    bmi: Optional[float] = None
    fitness_goals: Optional[str] = None
    energy_level: Optional[str] = None

class UserFitnessProfileResponse(UserFitnessProfileUpdate):
    id: int
    user_id: int
    updated_at: datetime

    class Config:
        from_attributes = True

class ChatMessageLogResponse(BaseModel):
    id: int
    user_id: int
    role: str
    content: str
    timestamp: datetime
    emotion: Optional[str] = None
    intent: Optional[str] = None
    risk_level: str
    confidence_score: float

    class Config:
        from_attributes = True
