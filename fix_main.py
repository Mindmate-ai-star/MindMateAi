with open('backend/main.py', 'rb') as f:
    content = f.read()

index = content.find(b'@app.get(')
if index != -1 and b'\0' in content[index:]:
    while index > 0 and content[index-1:index] in (b'\n', b'\r', b' ', b'\t'):
        index -= 1
    content = content[:index]

with open('backend/main.py', 'wb') as f:
    f.write(content)

with open('backend/main.py', 'a', encoding='utf-8') as f:
    f.write('''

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
''')
