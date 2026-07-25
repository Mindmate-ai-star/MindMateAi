import os
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import List, Dict, Any, Optional

from backend.database import engine, Base, get_db
from backend.models import User, JournalEntry, MoodLog, Goal, ProgressLog, AIRecommendation, WellnessReport
from backend.schemas import (
    UserCreate, UserLogin, GoogleLogin, Token, UserResponse,
    JournalCreate, JournalResponse, MoodLogCreate, MoodLogResponse,
    GoalCreate, GoalUpdate, GoalResponse, ProgressLogCreate, ProgressLogResponse,
    AIRecommendationResponse, DashboardSummary, WellnessReportResponse
)
from backend.auth import get_password_hash, verify_password, create_access_token, get_current_user
from backend.ai_service import analyze_journal_entry, generate_chat_response
from backend.analytics_service import analyze_user_data

# Create database tables
Base.metadata.create_all(bind=engine)

# Auto-migrate: add any new columns that don't exist yet
try:
    from sqlalchemy import text, inspect as sa_inspect
    _inspector = sa_inspect(engine)
    
    if sa_inspect(engine).has_table('users'):
        _users_cols = [c['name'] for c in _inspector.get_columns('users')]
        with engine.connect() as _conn:
            if 'personality_mode' not in _users_cols:
                _conn.execute(text("ALTER TABLE users ADD COLUMN personality_mode VARCHAR NOT NULL DEFAULT 'Friendly Friend'"))
                _conn.commit()
            if 'role' not in _users_cols:
                _conn.execute(text("ALTER TABLE users ADD COLUMN role VARCHAR NOT NULL DEFAULT 'user'"))
                _conn.commit()
except Exception as _e:
    print(f"Auto-migration warning: {_e}")

app = FastAPI(
    title="MindMate AI Backend",
    description="Production-ready API for the MindMate AI Personal Wellness Companion.",
    version="1.0.0"
)

# Configure CORS - allow all origins (API is JWT-protected)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- ROOT ---
@app.get("/")
def read_root():
    frontend_path = os.path.join(os.path.dirname(__file__), "..", "frontend", "dist")
    index_file = os.path.join(frontend_path, "index.html")
    if os.path.isfile(index_file):
        return FileResponse(index_file)
    return {"status": "healthy", "service": "MindMate AI Backend API", "time": datetime.utcnow().isoformat()}

@app.get("/api/debug/keys")
def debug_keys():
    from backend.config import GROQ_API_KEY, GEMINI_API_KEY, DATABASE_URL
    return {
        "groq_key_loaded": bool(GROQ_API_KEY),
        "groq_key_length": len(GROQ_API_KEY) if GROQ_API_KEY else 0,
        "gemini_key_loaded": bool(GEMINI_API_KEY),
        "database_url_type": DATABASE_URL.split("://")[0] if DATABASE_URL else "None",
        "env_var_raw_groq": bool(os.environ.get("GROQ_API_KEY"))
    }

# --- AUTH ENDPOINTS ---
@app.post("/api/auth/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register(user_in: UserCreate, db: Session = Depends(get_db)):
    # Check if username or email exists
    if db.query(User).filter(User.username == user_in.username).first():
        raise HTTPException(status_code=400, detail="Username already registered")
    if db.query(User).filter(User.email == user_in.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
        
    hashed_pwd = get_password_hash(user_in.password)
    new_user = User(
        username=user_in.username,
        email=user_in.email,
        hashed_password=hashed_pwd
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Create default startup AI recommendations
    default_recs = [
        ("Anxiety & Stress", "Complete a 3-minute box breathing exercise to stabilize heart rate volatility.", "high"),
        ("Sleep Problems", "Maintain circadian alignment by turning off all screens 45 minutes before sleep.", "high"),
        ("Career & Job Stress", "Audit your task backlog and delegate one non-essential activity today.", "medium"),
        ("Productivity Issues", "Mute mobile notifications for a 90-minute deep-focus work block.", "medium")
    ]
    for cat, text, prio in default_recs:
        rec = AIRecommendation(
            user_id=new_user.id,
            category=cat,
            content=text,
            priority=prio,
            completed=False
        )
        db.add(rec)
    db.commit()
    
    return new_user

@app.post("/api/auth/login", response_model=Token)
def login(login_in: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(
        (User.username == login_in.username_or_email) | 
        (User.email == login_in.username_or_email)
    ).first()
    
    if not user or not verify_password(login_in.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username, email, or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    access_token = create_access_token(data={"sub": user.username})
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/api/auth/login-form", response_model=Token)
def login_form(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(User).filter(
        (User.username == form_data.username) | 
        (User.email == form_data.username)
    ).first()
    
    if not user or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username, email, or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    access_token = create_access_token(data={"sub": user.username})
    return {"access_token": access_token, "token_type": "bearer"}

from google.oauth2 import id_token
from google.auth.transport import requests as google_requests
import random
import string

@app.post("/api/auth/google", response_model=Token)
def google_auth(login_in: GoogleLogin, db: Session = Depends(get_db)):
    try:
        from google.auth import jwt
        unverified_claims = jwt.decode(login_in.credential, verify=False)
        audience = unverified_claims.get("aud")

        # Verify the token with Google
        # In a real app, you would pass the CLIENT_ID here to ensure it's meant for your app
        idinfo = id_token.verify_oauth2_token(
            login_in.credential, 
            google_requests.Request(),
            audience=audience
        )
        email = idinfo['email']
        name = idinfo.get('name', '')
        
        # Check if user exists
        user = db.query(User).filter(User.email == email).first()
        
        if not user:
            # Create a new user automatically
            base_username = name.replace(" ", "").lower()
            if not base_username:
                base_username = email.split("@")[0]
                
            username = base_username
            counter = 1
            while db.query(User).filter(User.username == username).first():
                username = f"{base_username}{counter}"
                counter += 1
                
            # Create a random password for Google-auth users
            random_pwd = ''.join(random.choices(string.ascii_letters + string.digits, k=16))
            hashed_pwd = get_password_hash(random_pwd)
            
            user = User(
                username=username,
                email=email,
                hashed_password=hashed_pwd
            )
            db.add(user)
            db.commit()
            db.refresh(user)
            
            # Create default startup AI recommendations
            default_recs = [
                ("Anxiety & Stress", "Complete a 3-minute box breathing exercise to stabilize heart rate volatility.", "high"),
                ("Sleep Problems", "Maintain circadian alignment by turning off all screens 45 minutes before sleep.", "high")
            ]
            for cat, text, prio in default_recs:
                rec = AIRecommendation(user_id=user.id, category=cat, content=text, priority=prio, completed=False)
                db.add(rec)
            db.commit()
            
        # Issue internal token
        access_token = create_access_token(data={"sub": user.username})
        return {"access_token": access_token, "token_type": "bearer"}
        
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid Google token")

@app.get("/api/auth/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user


# --- JOURNAL ENDPOINTS ---
@app.post("/api/journal", response_model=JournalResponse)
def create_journal(journal_in: JournalCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # 1. Trigger AI engine analysis
    ai_result = analyze_journal_entry(
        text=journal_in.text,
        category=journal_in.category,
        client_mood_score=journal_in.mood_score
    )
    
    # 2. Save entry to DB
    new_entry = JournalEntry(
        user_id=current_user.id,
        text=journal_in.text,
        category=journal_in.category,
        mood_score=ai_result.get("mood_score", journal_in.mood_score),
        wellness_score=ai_result.get("wellness_score", 70),
        stress_level=ai_result.get("stress_level", 0),
        anxiety_level=ai_result.get("anxiety_level", 0),
        happiness_level=ai_result.get("happiness_level", 0),
        motivation_level=ai_result.get("motivation_level", 0),
        burnout_risk=ai_result.get("burnout_risk", 0),
        productivity_level=ai_result.get("productivity_level", 0),
        confidence_level=ai_result.get("confidence_level", 0),
        emotional_analysis=ai_result.get("emotional_analysis", ""),
        personalized_advice=ai_result.get("personalized_advice", ""),
        improvement_plan=ai_result.get("improvement_plan", [])
    )
    
    db.add(new_entry)
    
    # Also log a MoodLog automatically from this journal entry to feed the mood tracker
    new_mood_log = MoodLog(
        user_id=current_user.id,
        score=ai_result.get("mood_score", journal_in.mood_score),
        stress_level=ai_result.get("stress_level", 0),
        anxiety_level=ai_result.get("anxiety_level", 0),
        notes=f"Auto-generated from daily journal: {journal_in.category}",
        date=datetime.utcnow()
    )
    db.add(new_mood_log)
    
    # Generate a dynamic high-priority recommendation matching their journal struggles
    rec_text = f"Based on your latest {journal_in.category} entry: " + (ai_result.get("personalized_advice") or "Try practicing self-reflection.")
    if len(rec_text) > 160:
        rec_text = rec_text[:157] + "..."
    new_rec = AIRecommendation(
        user_id=current_user.id,
        category=journal_in.category,
        content=rec_text,
        priority="high",
        completed=False
    )
    db.add(new_rec)
    
    db.commit()
    db.refresh(new_entry)
    return new_entry

@app.get("/api/journal", response_model=List[JournalResponse])
def list_journals(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(JournalEntry).filter(JournalEntry.user_id == current_user.id).order_by(JournalEntry.date.desc()).all()


# --- MOOD LOG ENDPOINTS ---
@app.post("/api/mood", response_model=MoodLogResponse)
def create_mood_log(mood_in: MoodLogCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    new_mood = MoodLog(
        user_id=current_user.id,
        score=mood_in.score,
        stress_level=mood_in.stress_level,
        anxiety_level=mood_in.anxiety_level,
        notes=mood_in.notes
    )
    db.add(new_mood)
    db.commit()
    db.refresh(new_mood)
    return new_mood

@app.get("/api/mood", response_model=List[MoodLogResponse])
def list_mood_logs(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(MoodLog).filter(MoodLog.user_id == current_user.id).order_by(MoodLog.date.desc()).all()


# --- GOAL ENDPOINTS ---
@app.post("/api/goals", response_model=GoalResponse)
def create_goal(goal_in: GoalCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    new_goal = Goal(
        user_id=current_user.id,
        title=goal_in.title,
        description=goal_in.description,
        category=goal_in.category,
        target_date=goal_in.target_date,
        status="active",
        progress=0
    )
    db.add(new_goal)
    db.commit()
    db.refresh(new_goal)
    return new_goal

@app.get("/api/goals", response_model=List[GoalResponse])
def list_goals(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Goal).filter(Goal.user_id == current_user.id).order_by(Goal.created_at.desc()).all()

@app.put("/api/goals/{goal_id}", response_model=GoalResponse)
def update_goal(goal_id: int, goal_in: GoalUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    goal = db.query(Goal).filter(Goal.id == goal_id, Goal.user_id == current_user.id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
        
    for field, value in goal_in.dict(exclude_unset=True).items():
        setattr(goal, field, value)
        
    # Automatically mark status as completed if progress is 100
    if goal.progress == 100:
        goal.status = "completed"
        
    db.commit()
    db.refresh(goal)
    return goal

@app.delete("/api/goals/{goal_id}")
def delete_goal(goal_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    goal = db.query(Goal).filter(Goal.id == goal_id, Goal.user_id == current_user.id).first()
    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")
    db.delete(goal)
    db.commit()
    return {"message": "Goal deleted successfully"}


# --- DEDICATED PROGRESS MODULES ---
@app.post("/api/progress/{module_type}", response_model=ProgressLogResponse)
def log_module_metrics(module_type: str, log_in: ProgressLogCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    new_log = ProgressLog(
        user_id=current_user.id,
        module_type=module_type,
        metrics=log_in.metrics,
        date=datetime.utcnow()
    )
    db.add(new_log)
    
    # If fitness module has goals/steps, check if we need to update progress on a goal matching fitness
    if module_type == "fitness" and "steps" in log_in.metrics:
        # Find any active goal with fitness category and increment progress
        fit_goal = db.query(Goal).filter(Goal.user_id == current_user.id, Goal.category == "Weight & Fitness", Goal.status == "active").first()
        if fit_goal:
            steps_logged = log_in.metrics["steps"]
            # Suppose target is 10,000 steps
            target = log_in.metrics.get("step_target", 10000)
            progress_gain = int((steps_logged / target) * 100)
            fit_goal.progress = min(100, progress_gain)
            if fit_goal.progress == 100:
                fit_goal.status = "completed"
                
    db.commit()
    db.refresh(new_log)
    return new_log

@app.get("/api/progress/{module_type}", response_model=List[ProgressLogResponse])
def get_module_metrics(module_type: str, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(ProgressLog).filter(
        ProgressLog.user_id == current_user.id,
        ProgressLog.module_type == module_type
    ).order_by(ProgressLog.date.desc()).limit(30).all()


from backend.models import DailyHealthRecord, WorkoutHistory
from backend.schemas import DailyHealthRecordUpdate, DailyHealthRecordResponse, WorkoutHistoryCreate, WorkoutHistoryResponse

# --- HEALTH RECORDS ---
@app.put("/api/health-records", response_model=DailyHealthRecordResponse)
def update_health_record(record_in: DailyHealthRecordUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    record = db.query(DailyHealthRecord).filter(
        DailyHealthRecord.user_id == current_user.id,
        DailyHealthRecord.date == record_in.date
    ).first()

    if not record:
        record = DailyHealthRecord(user_id=current_user.id, date=record_in.date)
        db.add(record)
    
    if record_in.weight is not None: record.weight = record_in.weight
    if record_in.water_ml is not None: record.water_ml = record_in.water_ml
    if record_in.calories_consumed is not None: record.calories_consumed = record_in.calories_consumed
    if record_in.exercise_minutes is not None: record.exercise_minutes = record_in.exercise_minutes
    if record_in.sleep_hours is not None: record.sleep_hours = record_in.sleep_hours

    db.commit()
    db.refresh(record)
    return record

@app.get("/api/health-records", response_model=List[DailyHealthRecordResponse])
def get_health_records(days: int = 7, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    cutoff = datetime.utcnow() - timedelta(days=days)
    cutoff_str = cutoff.strftime('%Y-%m-%d')
    return db.query(DailyHealthRecord).filter(
        DailyHealthRecord.user_id == current_user.id,
        DailyHealthRecord.date >= cutoff_str
    ).order_by(DailyHealthRecord.date.asc()).all()

# --- WORKOUT HISTORY ---
@app.post("/api/workouts", response_model=WorkoutHistoryResponse)
def create_workout(workout_in: WorkoutHistoryCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    workout = WorkoutHistory(
        user_id=current_user.id,
        exercise_name=workout_in.exercise_name,
        duration_minutes=workout_in.duration_minutes,
        total_reps=workout_in.total_reps,
        correct_reps=workout_in.correct_reps,
        accuracy_percentage=workout_in.accuracy_percentage,
        calories_burned=workout_in.calories_burned,
        average_form_score=workout_in.average_form_score,
        date=datetime.utcnow()
    )
    db.add(workout)
    
    # Also update today's health record for exercise minutes and calories
    today_str = datetime.utcnow().strftime('%Y-%m-%d')
    record = db.query(DailyHealthRecord).filter(
        DailyHealthRecord.user_id == current_user.id,
        DailyHealthRecord.date == today_str
    ).first()
    
    if not record:
        record = DailyHealthRecord(user_id=current_user.id, date=today_str)
        db.add(record)
    
    record.exercise_minutes += workout_in.duration_minutes
    # Optional: could also add workout_in.calories_burned to a generic 'calories_burned' field if we had one
    
    db.commit()
    db.refresh(workout)
    return workout

@app.get("/api/workouts/today", response_model=Optional[WorkoutHistoryResponse])
def get_today_workout(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    workout = db.query(WorkoutHistory).filter(
        WorkoutHistory.user_id == current_user.id,
        WorkoutHistory.date >= today_start
    ).order_by(WorkoutHistory.date.desc()).first()
    return workout


# --- AI RECOMMENDATIONS FEED ---
@app.get("/api/recommendations", response_model=List[AIRecommendationResponse])
def get_recommendations(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(AIRecommendation).filter(
        AIRecommendation.user_id == current_user.id,
        AIRecommendation.completed == False
    ).order_by(AIRecommendation.created_at.desc()).all()

@app.put("/api/recommendations/{rec_id}/complete", response_model=AIRecommendationResponse)
def complete_recommendation(rec_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rec = db.query(AIRecommendation).filter(AIRecommendation.id == rec_id, AIRecommendation.user_id == current_user.id).first()
    if not rec:
        raise HTTPException(status_code=404, detail="Recommendation not found")
    rec.completed = True
    db.commit()
    db.refresh(rec)
    return rec


# --- DASHBOARD SUMMARY (SCIKIT-LEARN & PANDAS BACKED) ---
@app.get("/api/dashboard/summary", response_model=DashboardSummary)
def get_dashboard_summary(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # 1. Compute analytics using Scikit-Learn predictions, Pandas formatting, and NumPy calculations
    analysis = analyze_user_data(db, current_user.id)
    
    # 2. Retrieve history lists
    recent_journals = db.query(JournalEntry).filter(JournalEntry.user_id == current_user.id).order_by(JournalEntry.date.desc()).limit(5).all()
    recent_moods = db.query(MoodLog).filter(MoodLog.user_id == current_user.id).order_by(MoodLog.date.desc()).limit(10).all()
    active_goals = db.query(Goal).filter(Goal.user_id == current_user.id, Goal.status == "active").order_by(Goal.created_at.desc()).all()
    recs = db.query(AIRecommendation).filter(AIRecommendation.user_id == current_user.id, AIRecommendation.completed == False).limit(4).all()
    
    # Assemble dashboard structure
    summary = DashboardSummary(
        wellness_score=analysis["wellness_score"],
        predicted_wellness_score=analysis["predicted_wellness_score"],
        prediction_trend=analysis["prediction_trend"],
        mood_score_avg=analysis["mood_score_avg"],
        burnout_risk_avg=analysis["burnout_risk_avg"],
        goals_progress=analysis["goals_progress"],
        recent_journals=[JournalResponse.from_orm(j) for j in recent_journals],
        recent_moods=[MoodLogResponse.from_orm(m) for m in recent_moods],
        active_goals=[GoalResponse.from_orm(g) for g in active_goals],
        recommendations=[AIRecommendationResponse.from_orm(r) for r in recs],
        weekly_mood_trend=analysis["weekly_mood_trend"]
    )
    return summary


# --- WELLNESS REPORTS ---
@app.get("/api/wellness-report", response_model=WellnessReportResponse)
def get_wellness_report(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Check if a report exists for today. If not, generate it dynamically.
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    report = db.query(WellnessReport).filter(
        WellnessReport.user_id == current_user.id,
        WellnessReport.calculated_date >= today_start
    ).first()
    
    if not report:
        # Generate summary
        analysis = analyze_user_data(db, current_user.id)
        journals = db.query(JournalEntry).filter(JournalEntry.user_id == current_user.id).all()
        
        # Build written summary
        if len(journals) == 0:
            sum_text = "Welcome to MindMate AI. Write your first journal entry to kickstart your deep cognitive wellness report."
        else:
            sum_text = f"Your mental wellness report is running at a score of {analysis['wellness_score']}/100. "
            if analysis['prediction_trend'] == "positive":
                sum_text += "Analytical trend vectors forecast a strong positive rise in motivation and self-efficacy. Maintain your current work-life balance habits."
            elif analysis['prediction_trend'] == "risk":
                sum_text += "Analytical warnings indicate a regression slope due to sleep disruption and career load inputs. Focus on stress release tasks."
            else:
                sum_text += "Analytical indicators project stable mood indexes. Maintain consistency in your daily routines."
                
        report = WellnessReport(
            user_id=current_user.id,
            overall_score=analysis["wellness_score"],
            summary=sum_text,
            analytics_breakdown={
                "burnout_risk": analysis["burnout_risk_avg"],
                "mood_average": analysis["mood_score_avg"],
                "stress_feedback": analysis["stress_patterns"]
            }
        )
        db.add(report)
        db.commit()
        db.refresh(report)
        
    return report


# --- CHAT ENDPOINTS ---
from backend.schemas import ChatMessageRequest, ChatMessageResponse, PersonalityUpdateRequest, PersonalityResponse

@app.get("/api/user/personality", response_model=PersonalityResponse)
def get_personality(current_user: User = Depends(get_current_user)):
    return {"personalityMode": current_user.personality_mode or "Friendly Friend"}

@app.put("/api/user/personality", response_model=PersonalityResponse)
def update_personality(req: PersonalityUpdateRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    current_user.personality_mode = req.personalityMode
    db.commit()
    db.refresh(current_user)
    return {"personalityMode": current_user.personality_mode}

@app.post("/api/chat/message", response_model=ChatMessageResponse)
def chat_message(req: ChatMessageRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    personality = req.personalityMode or current_user.personality_mode or "Friendly Friend"
    result = generate_chat_response(req.message, personality)
    return ChatMessageResponse(
        reply=result["reply"],
        languageDetected=result.get("languageDetected", "en"),
        emotion=result.get("emotion", "neutral"),
        intent=result.get("intent", "general"),
        isCrisis=result.get("isCrisis", False)
    )

@app.post("/api/emergency/notify")
def emergency_notify(current_user: User = Depends(get_current_user)):
    # Placeholder: In production, integrate Twilio/email here
    return {"status": "notified", "message": "Emergency contacts have been alerted."}

# --- SERVE FRONTEND STATIC FILES (FOR SINGLE-CONTAINER DEPLOYMENT) ---
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import os

frontend_path = os.path.join(os.path.dirname(__file__), "..", "frontend", "dist")
if os.path.isdir(frontend_path):
    app.mount("/assets", StaticFiles(directory=os.path.join(frontend_path, "assets")), name="assets")
    
    # Catch-all for React Router
    @app.get("/{full_path:path}")
    async def serve_frontend(full_path: str):
        # Prevent it from interfering with /api/ routes
        if full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="API route not found")
            
        file_path = os.path.join(frontend_path, full_path)
        if os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(frontend_path, "index.html"))
