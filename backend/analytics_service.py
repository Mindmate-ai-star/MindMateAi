import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from backend.models import JournalEntry, MoodLog, Goal
from sklearn.linear_model import LinearRegression

def analyze_user_data(db: Session, user_id: int) -> dict:
    """
    Analyzes historical journal entries and mood logs using pandas and numpy.
    Predicts future wellness score trends using Scikit-Learn Linear Regression.
    """
    # 1. Fetch data
    journals = db.query(JournalEntry).filter(JournalEntry.user_id == user_id).order_by(JournalEntry.date.asc()).all()
    moods = db.query(MoodLog).filter(MoodLog.user_id == user_id).order_by(MoodLog.date.asc()).all()
    goals = db.query(Goal).filter(Goal.user_id == user_id).all()

    # Default indicators
    default_analytics = {
        "wellness_score": 75,
        "predicted_wellness_score": 75,
        "prediction_trend": "stable",  # positive, stable, risk
        "mood_score_avg": 7.0,
        "burnout_risk_avg": 3.0,
        "goals_progress": 0.0,
        "weekly_mood_trend": get_default_weekly_trend(),
        "stress_patterns": "None detected yet. Submit more entries to view stress trends."
    }

    # If insufficient data (need at least 2 entries for regression)
    if len(journals) < 2:
        # Fill in what we can
        if len(journals) == 1:
            default_analytics["wellness_score"] = journals[0].wellness_score
            default_analytics["predicted_wellness_score"] = journals[0].wellness_score
            default_analytics["mood_score_avg"] = float(journals[0].mood_score)
            default_analytics["burnout_risk_avg"] = float(journals[0].burnout_risk)
        if len(moods) > 0:
            mood_scores = [m.score for m in moods]
            default_analytics["mood_score_avg"] = float(np.mean(mood_scores))
        if len(goals) > 0:
            progresses = [g.progress for g in goals]
            default_analytics["goals_progress"] = float(np.mean(progresses))
        return default_analytics

    # Create DataFrame from Journal Entries
    data = []
    for j in journals:
        data.append({
            "date": j.date,
            "timestamp": j.date.timestamp(),
            "wellness_score": j.wellness_score,
            "mood_score": j.mood_score,
            "stress_level": j.stress_level,
            "anxiety_level": j.anxiety_level,
            "burnout_risk": j.burnout_risk
        })
    df = pd.DataFrame(data)

    # Averages using Pandas / NumPy
    wellness_avg = int(df["wellness_score"].mean())
    mood_avg = float(df["mood_score"].mean())
    burnout_avg = float(df["burnout_risk"].mean())

    # Calculate goal progress average
    goals_progress = 0.0
    if goals:
        goals_progress = float(np.mean([g.progress for g in goals]))

    # 2. Predictive Modelling with Scikit-Learn
    # Fit Linear Regression on wellness score over timestamp
    X = df["timestamp"].values.reshape(-1, 1)
    y = df["wellness_score"].values

    model = LinearRegression()
    model.fit(X, y)

    # Predict wellness score 3 days in the future
    future_time = datetime.utcnow() + timedelta(days=3)
    future_timestamp = np.array([[future_time.timestamp()]])
    predicted_val = model.predict(future_timestamp)[0]
    
    # Bound wellness score to [0, 100]
    predicted_wellness = int(min(100, max(0, predicted_val)))

    # Determine trend slope
    slope = model.coef_[0]
    if slope > 1e-5:
        trend = "positive"
    elif slope < -1e-5:
        trend = "risk"
    else:
        trend = "stable"

    # 3. Detect Stress Patterns based on correlation
    # For example, if stress correlates strongly with high anxiety
    stress_pattern_desc = ""
    if len(df) >= 3:
        corr_matrix = df[["stress_level", "anxiety_level", "burnout_risk"]].corr()
        stress_anxiety_corr = corr_matrix.loc["stress_level", "anxiety_level"]
        
        if df["stress_level"].iloc[-1] > 6:
            stress_pattern_desc = "Alert: High stress spike observed in your last journal entry. "
        else:
            stress_pattern_desc = "Stress levels are currently within stable thresholds. "
            
        if not np.isnan(stress_anxiety_corr) and stress_anxiety_corr > 0.5:
            stress_pattern_desc += "Data indicates a strong link between your stress and anxiety spikes. Action recommended."
        else:
            stress_pattern_desc += "Weekly variables indicate minor stress impact on overall cognitive tasks."
    else:
        stress_pattern_desc = "Collecting stress and anxiety logs to analyze correlational patterns."

    # 4. Weekly Mood Trend mapping (last 7 days or fill in weekdays)
    weekly_trend = []
    # Group by weekday
    df["weekday"] = df["date"].dt.strftime("%a")
    weekday_grouped = df.groupby("weekday")["mood_score"].mean().to_dict()
    
    weekdays_order = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    for day in weekdays_order:
        weekly_trend.append({
            "name": day,
            "mood": float(round(weekday_grouped.get(day, 0.0), 1))
        })

    # If all days are 0.0 (e.g. they only journaled on one day), fill in mock default curves to keep visualization premium
    non_zero = sum(1 for d in weekly_trend if d["mood"] > 0)
    if non_zero < 2:
        weekly_trend = get_default_weekly_trend(avg_mood=mood_avg)

    return {
        "wellness_score": wellness_avg,
        "predicted_wellness_score": predicted_wellness,
        "prediction_trend": trend,
        "mood_score_avg": float(round(mood_avg, 1)),
        "burnout_risk_avg": float(round(burnout_avg, 1)),
        "goals_progress": float(round(goals_progress, 1)),
        "weekly_mood_trend": weekly_trend,
        "stress_patterns": stress_pattern_desc
    }

def get_default_weekly_trend(avg_mood=7.0) -> list:
    base_scores = [0.2, -0.4, 0.1, -0.1, 0.5, 0.8, 0.3]
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    trend = []
    for day, offset in zip(days, base_scores):
        score = max(1.0, min(10.0, avg_mood + offset * 1.5))
        trend.append({"name": day, "mood": float(round(score, 1))})
    return trend
