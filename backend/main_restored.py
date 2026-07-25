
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
