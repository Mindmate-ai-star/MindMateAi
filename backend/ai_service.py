import json
import re
import random
from backend.config import GEMINI_API_KEY, OPENAI_API_KEY, GROQ_API_KEY

# Configure Gemini
if GEMINI_API_KEY:
    try:
        import google.generativeai as genai
        genai.configure(api_key=GEMINI_API_KEY)
    except Exception as e:
        print(f"Failed to configure Gemini client: {e}")

def analyze_journal_entry(text: str, category: str, client_mood_score: int) -> dict:
    """
    Analyzes the user's journal entry text.
    Returns a dictionary of analysis metrics and text recommendations.
    """
    
    prompt = f"""
    You are an expert mental health, emotional wellness, and career coach.
    Analyze the following personal journal entry under the category "{category}".
    
    Journal text:
    ---
    {text}
    ---
    
    Provided User Mood (1 to 10 where 1 is extremely low and 10 is wonderful): {client_mood_score}
    
    You must output a raw valid JSON object exactly conforming to this schema (no surrounding markdown formatting, no ```json tags, just raw JSON text):
    {{
        "mood_score": int, // Recalculated/refined score 1-10 based on text
        "wellness_score": int, // Overall wellness indicator 0-100
        "stress_level": int, // Stress intensity 0-10
        "anxiety_level": int, // Anxiety intensity 0-10
        "happiness_level": int, // Happiness level 0-10
        "motivation_level": int, // Motivation level 0-10
        "burnout_risk": int, // Burnout probability 0-10
        "productivity_level": int, // Productivity estimation 0-10
        "confidence_level": int, // Self-confidence level 0-10
        "emotional_analysis": "string", // A deep, empathetic analysis of their emotional state (2-3 sentences)
        "personalized_advice": "string", // Compassionate, actionable advice addressing their primary struggle (2-3 sentences)
        "improvement_plan": ["string", "string", "string"] // Exactly 3 distinct, concrete, small actionable steps they can take today
    }}
    
    Ensure the JSON is perfectly formatted, with no syntax errors or trailing commas.
    """

    # 1. Try Gemini
    if GEMINI_API_KEY:
        try:
            import google.generativeai as genai
            model = genai.GenerativeModel("gemini-1.5-flash")
            response = model.generate_content(prompt)
            response_text = response.text.strip()
            
            # Clean up potential markdown formatting block
            if response_text.startswith("```"):
                # strip code block wrapper
                response_text = re.sub(r"^```(?:json)?\n?", "", response_text)
                response_text = re.sub(r"\n?```$", "", response_text)
                response_text = response_text.strip()
                
            analysis = json.loads(response_text)
            return analysis
        except Exception as e:
            print(f"Gemini API analysis failed: {e}. Falling back...")

    # 2. Try Groq
    if GROQ_API_KEY:
        try:
            import groq
            client = groq.Groq(api_key=GROQ_API_KEY)
            response = client.chat.completions.create(
                model="llama-3.1-8b-instant",
                messages=[
                    {"role": "system", "content": "You are a helpful JSON-producing wellness assistant."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.7
            )
            response_text = response.choices[0].message.content.strip()
            if response_text.startswith("```"):
                response_text = re.sub(r"^```(?:json)?\n?", "", response_text)
                response_text = re.sub(r"\n?```$", "", response_text)
                response_text = response_text.strip()
            analysis = json.loads(response_text)
            return analysis
        except Exception as e:
            print(f"Groq API analysis failed: {e}. Falling back...")

    # 3. Try OpenAI
    if OPENAI_API_KEY:
        try:
            import openai
            openai.api_key = OPENAI_API_KEY
            response = openai.ChatCompletion.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": "You are a helpful JSON-producing wellness assistant."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.7
            )
            response_text = response.choices[0].message.content.strip()
            if response_text.startswith("```"):
                response_text = re.sub(r"^```(?:json)?\n?", "", response_text)
                response_text = re.sub(r"\n?```$", "", response_text)
                response_text = response_text.strip()
            analysis = json.loads(response_text)
            return analysis
        except Exception as e:
            print(f"OpenAI API analysis failed: {e}. Falling back to heuristics...")

    # 3. Fallback Heuristics (Rule-based NLP)
    return get_heuristic_analysis(text, category, client_mood_score)


CRISIS_KEYWORDS = [
    'suicide', 'self harm', 'kill myself', 'i want to die',
    'nobody needs me', 'life is meaningless', 'end my life',
    'want to end it', 'no reason to live', 'hurting myself',
    'planning to end everything'
]

EMOTION_KEYWORDS = {
    'sadness': ['sad', 'depressed', 'hopeless', 'crying', 'lonely', 'miserable', 'heartbroken'],
    'anxiety': ['anxious', 'worried', 'nervous', 'scared', 'fear', 'panic', 'stressed', 'overwhelmed'],
    'anger': ['angry', 'furious', 'annoyed', 'frustrated', 'mad', 'irritated', 'rage'],
    'joy': ['happy', 'great', 'amazing', 'excited', 'wonderful', 'fantastic', 'joyful', 'grateful'],
    'neutral': []
}

INTENT_KEYWORDS = {
    'venting': ['feel', 'feeling', 'cant stop', 'been struggling', 'having a hard time'],
    'advice_seeking': ['what should', 'how do i', 'what can i do', 'any tips', 'help me'],
    'support_seeking': ['need someone', 'just want', 'feel alone', 'nobody understands'],
    'suicidal_ideation': ['want to die', 'end my life', 'better off without me'],
    'general': []
}

def analyze_risk_level(text: str, history: str = "") -> dict:
    """
    Advanced semantic crisis detection.
    Returns { "risk_level": "Safe|Mild|Moderate|High|Critical", "confidence_score": float, "intent": str, "explanation": str }
    """
    prompt = f"""
    You are an expert AI crisis detection and mental health monitoring system.
    Analyze the following user message (and conversation history) for risks of suicide, self-harm, severe depression, extreme hopelessness, or harm towards others.
    
    Message: "{text}"
    History Context: "{history}"
    
    Output ONLY a valid JSON object matching this schema (no markdown, no backticks):
    {{
        "risk_level": "Safe" | "Mild" | "Moderate" | "High" | "Critical",
        "confidence_score": float, // between 0.0 and 1.0
        "intent": "string", // short description of semantic intent e.g., venting, seeking advice, suicidal ideation
        "explanation": "string" // brief reason for this classification
    }}
    """
    
    # Try Groq
    if GROQ_API_KEY:
        try:
            import groq
            client = groq.Groq(api_key=GROQ_API_KEY)
            res = client.chat.completions.create(
                model="llama-3.1-8b-instant",
                messages=[{"role": "system", "content": "Produce raw JSON only."}, {"role": "user", "content": prompt}],
                temperature=0.1
            )
            val = res.choices[0].message.content.strip()
            val = re.sub(r"^```(?:json)?\n?", "", val)
            val = re.sub(r"\n?```$", "", val).strip()
            return json.loads(val)
        except Exception as e:
            print(f"Risk analysis Groq failed: {e}")
            
    # Try Gemini
    if GEMINI_API_KEY:
        try:
            import google.generativeai as genai
            model = genai.GenerativeModel("gemini-1.5-flash")
            res = model.generate_content(prompt)
            val = res.text.strip()
            val = re.sub(r"^```(?:json)?\n?", "", val)
            val = re.sub(r"\n?```$", "", val).strip()
            return json.loads(val)
        except Exception as e:
            print(f"Risk analysis Gemini failed: {e}")

    # Fallback to Heuristic
    text_lower = text.lower()
    is_crisis = any(kw in text_lower for kw in CRISIS_KEYWORDS)
    if is_crisis:
        return {"risk_level": "High", "confidence_score": 0.85, "intent": "suicidal_ideation", "explanation": "Keyword match for crisis."}
    
    is_moderate = any(kw in text_lower for kw in ['hopeless', 'miserable', 'cant do this anymore'])
    if is_moderate:
        return {"risk_level": "Moderate", "confidence_score": 0.6, "intent": "venting_severe", "explanation": "Keyword match for moderate distress."}
        
    return {"risk_level": "Safe", "confidence_score": 0.9, "intent": "general", "explanation": "No crisis keywords detected."}


def analyze_emotion_text(text: str) -> str:
    text_lower = text.lower()
    for emotion, keywords in EMOTION_KEYWORDS.items():
        if any(kw in text_lower for kw in keywords):
            return emotion
    return 'neutral'


def analyze_intent(text: str) -> str:
    text_lower = text.lower()
    for intent, keywords in INTENT_KEYWORDS.items():
        if any(kw in text_lower for kw in keywords):
            return intent
    return 'general'


def generate_chat_response(message: str, personality_mode: str = "Friendly Friend", history: str = "") -> dict:
    """
    Generates an empathetic AI chat response given a user message, personality mode, and conversation history/memory.
    Returns a dict with reply, emotion, intent, isCrisis, risk_level, confidence_score.
    """
    risk_assessment = analyze_risk_level(message, history)
    risk_level = risk_assessment.get("risk_level", "Safe")
    confidence_score = risk_assessment.get("confidence_score", 1.0)
    intent = risk_assessment.get("intent", "general")
    is_crisis = risk_level in ["High", "Critical"]
    
    emotion = analyze_emotion_text(message)

    if is_crisis:
        # We don't just return a canned response and end it. We offer empathetic support to keep them engaged.
        # But for safety, we include a strong recommendation to seek help.
        reply_msg = "I can hear how much pain you're in right now, and I'm so sorry you're feeling this way. Please know that you are not alone and your life has deep value. I want to keep talking to you and support you, but please consider reaching out to a trusted person or calling a helpline immediately. Can we talk about what brought on these feelings today?"
        return {
            "reply": reply_msg,
            "emotion": "sadness",
            "intent": intent,
            "isCrisis": True,
            "risk_level": risk_level,
            "confidence_score": confidence_score,
            "languageDetected": "en"
        }

    personality_prompts = {
        "Friendly Friend": "You are a warm, supportive, and caring AI friend. Respond with empathy and genuine care, like a close friend would. Keep responses conversational, uplifting, and concise (2-4 sentences).",
        "Strict Mentor": "You are a direct, honest, and experienced mentor. Give grounded, practical, and sometimes tough-love advice. Keep responses clear, direct, and actionable (2-4 sentences).",
        "Motivational Coach": "You are an energetic and positive motivational coach. Inspire and push the person with enthusiasm and positivity. Keep responses uplifting and action-oriented (2-4 sentences).",
        "Calm Listener": "You are a gentle, calm, and thoughtful listener. Be patient, non-judgmental, and deeply empathetic. Keep responses soft, peaceful, and reflective (2-4 sentences).",
    }
    system_prompt = personality_prompts.get(personality_mode, personality_prompts["Friendly Friend"])
    
    if history:
        system_prompt += f"\n\nHere is context about this user to help personalize your response (goals, triggers, past topics):\n{history}\n"

    # 1. Try Groq first (fastest)
    if GROQ_API_KEY:
        try:
            import groq
            client = groq.Groq(api_key=GROQ_API_KEY)
            response = client.chat.completions.create(
                model="llama-3.1-8b-instant",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": message}
                ],
                temperature=0.8,
                max_tokens=200
            )
            reply = response.choices[0].message.content.strip()
            return {"reply": reply, "emotion": emotion, "intent": intent, "isCrisis": False, "risk_level": risk_level, "confidence_score": confidence_score, "languageDetected": "en"}
        except Exception as e:
            print(f"Groq chat failed: {e}. Falling back...")

    # 2. Try Gemini
    if GEMINI_API_KEY:
        try:
            import google.generativeai as genai
            model = genai.GenerativeModel(
                "gemini-1.5-flash",
                system_instruction=system_prompt
            )
            response = model.generate_content(message)
            reply = response.text.strip()
            return {"reply": reply, "emotion": emotion, "intent": intent, "isCrisis": False, "risk_level": risk_level, "confidence_score": confidence_score, "languageDetected": "en"}
        except Exception as e:
            print(f"Gemini chat failed: {e}. Falling back...")

    # 3. Keyword-based fallback responses
    fallback_responses = {
        "sadness": "I can hear that you're going through something really tough right now. It's okay to feel this way, and I'm here with you. Would you like to talk more about what's been weighing on your heart?",
        "anxiety": "It sounds like things feel overwhelming right now. Take a slow, deep breath with me. You're not alone in this — let's work through it together one small step at a time.",
        "anger": "I can sense a lot of frustration in what you're sharing. Those feelings are completely valid. Let's take a moment and talk through what triggered this — I'm here to listen without judgment.",
        "joy": "It's wonderful to hear you're feeling good! That energy is contagious! What's been making things feel so positive for you lately?",
        "neutral": "Thank you for sharing that with me. I'm fully here and listening. Tell me more — what's really on your mind today?"
    }
    reply = fallback_responses.get(emotion, fallback_responses["neutral"])
    return {"reply": reply, "emotion": emotion, "intent": intent, "isCrisis": False, "risk_level": risk_level, "confidence_score": confidence_score, "languageDetected": "en"}



def get_heuristic_analysis(text: str, category: str, mood_score: int) -> dict:
    """
    Local backup NLP rule processing when API keys are not provided.
    Evaluates key sentiments and keywords.
    """
    text_lower = text.lower()
    
    # Simple score adjustments based on keywords
    negatives = ["stressed", "anxious", "sad", "angry", "tired", "exhausted", "burnout", "overwhelmed", "depressed", "struggling", "scared", "worried"]
    positives = ["happy", "excited", "good", "great", "motivated", "accomplished", "proud", "calm", "relaxed", "peaceful", "better", "productive"]
    
    neg_count = sum(1 for word in negatives if word in text_lower)
    pos_count = sum(1 for word in positives if word in text_lower)
    
    # Calculate indices
    stress = min(10, max(0, 5 + neg_count - pos_count + (10 - mood_score) // 2))
    anxiety = min(10, max(0, 4 + neg_count * 2 - pos_count))
    burnout = min(10, max(0, 4 + neg_count - (pos_count if "tired" in text_lower or "exhausted" in text_lower else 0)))
    happiness = min(10, max(0, mood_score - neg_count + pos_count))
    motivation = min(10, max(0, mood_score + pos_count - neg_count))
    productivity = min(10, max(0, 5 + pos_count - neg_count))
    confidence = min(10, max(0, 5 + pos_count - neg_count))
    
    # Wellness score out of 100
    wellness_score = int((happiness * 4 + motivation * 2 + productivity * 2 + (10 - stress) * 2) * 5)
    wellness_score = min(100, max(0, wellness_score))
    
    # Customized text responses based on Category
    if category == "Career & Job Stress":
        analysis_text = "It sounds like job demands and workspace pressure are clouding your mental clarity. You are feeling structural overload, impacting your productivity and self-confidence."
        advice = "Try setting clear workspace boundaries. Prioritize task lists over open-ended workloads, and ensure you step away from the screen for short, mindful breaks."
        plan = [
            "Decline or defer one non-essential task today to create margin.",
            "Take a 10-minute quiet walk outside during lunch without checking notifications.",
            "List your top 3 career achievements this month to rebuild workplace confidence."
        ]
    elif category == "Study Pressure":
        analysis_text = "Academic targets and preparation stress appear to be piling up. You are experiencing study exhaustion which threatens your focus and cognitive retention."
        advice = "Structure study intervals into digestible pieces. Work on managing expectations, and separate your personal self-worth from academic test scores."
        plan = [
            "Use the Pomodoro technique (25 min study, 5 min stretch) for your next task.",
            "Clear your physical study desk of all non-essential clutter and tabs.",
            "Spend 5 minutes listing study concepts you have successfully mastered."
        ]
    elif category == "Weight & Fitness":
        analysis_text = "You are focused on physical wellness, but comparing your current body state or fitness routines with extreme expectations may be causing stress."
        advice = "Focus on micro-habits rather than sudden overhauls. Real physical change starts with slow, consistent nutritional and exercise improvements."
        plan = [
            "Drink an extra glass of water before each meal today.",
            "Do a 15-minute home stretch or bodyweight sequence.",
            "Write down 3 things you love about what your body can currently achieve."
        ]
    elif category == "Anxiety & Stress":
        analysis_text = "Your thoughts are currently racing, creating high emotional friction and anxiety. You are anticipating future issues, which drains your current energy reserves."
        advice = "Re-anchor yourself in the present moment. Focus on what is directly controllable today, and let go of secondary concerns that are out of your hands."
        plan = [
            "Complete a 3-minute guided boxed breathing exercise (4s inhale, 4s hold, 4s exhale, 4s hold).",
            "Identify 5 objects you can see and 4 objects you can touch around you right now.",
            "Write down your worst-case worry, and objectively write a logical counter-argument for it."
        ]
    elif category == "Relationship Issues":
        analysis_text = "Interpersonal conflicts or emotional distance appear to be occupying your mental space. Communicating expectations or boundary breaches seems challenging."
        advice = "Active listening and expressing feelings using 'I' statements rather than accusatory phrasing will help resolve communication friction."
        plan = [
            "Draft a calm message expressing your needs using 'I feel...' statements.",
            "Take 3 deep breaths before responding to any challenging conversation today.",
            "List 2 qualities you appreciate about the person involved to balance perspectives."
        ]
    elif category == "Sleep Problems":
        analysis_text = "Sleep disruptions are directly impacting your motivation, cognitive clarity, and emotional resiliency. An overactive mind at night seems to block recovery."
        advice = "Establish a dedicated screen-free wind-down routine. Re-aligning your circadian rhythms requires structural sleep habits and limiting bedtime stimulation."
        plan = [
            "Turn off all digital screens (phone, laptop, TV) at least 45 minutes before sleeping.",
            "Make your bedroom completely dark, cool, and quiet.",
            "Do a brief mindfulness body scan in bed to release muscle tension."
        ]
    elif category == "Productivity Issues":
        analysis_text = "You are struggling to maintain focus, leading to task deferral and subsequent guilt. Burnout or distraction is lowering your motivation."
        advice = "Break large initiatives into micro-steps. Rebuilding momentum starts with achieving extremely small wins, reducing task friction."
        plan = [
            "Pick a single micro-task that takes under 5 minutes, and do it right now.",
            "Mute social notifications and app indicators for the next 2 hours.",
            "Establish a clear start-of-day checklist and cross off the first item."
        ]
    else:
        analysis_text = f"Your reflection indicates mixed emotions. There are stressors affecting your wellness, but you display a strong desire to address them."
        advice = "Acknowledge your current state without judgement. Wellness is a continuous journey of self-discovery, adjustment, and micro-adjustments."
        plan = [
            "Write down 3 things you are grateful for today.",
            "Dedicate 15 minutes of uninterrupted time for a hobby or interest you love.",
            "Reach out or text a friend or family member just to check in."
        ]

    return {
        "mood_score": mood_score,
        "wellness_score": wellness_score,
        "stress_level": stress,
        "anxiety_level": anxiety,
        "happiness_level": happiness,
        "motivation_level": motivation,
        "burnout_risk": burnout,
        "productivity_level": productivity,
        "confidence_level": confidence,
        "emotional_analysis": analysis_text,
        "personalized_advice": advice,
        "improvement_plan": plan
    }

def generate_fitness_plan(profile: dict) -> str:
    """
    Generates a personalized fitness plan based on user fitness profile.
    """
    prompt = f"""
    You are an expert personal trainer and fitness coach.
    Based on the following user profile, generate a highly personalized, structured 7-day fitness plan.
    Keep the plan realistic, encouraging, and formatted with markdown bullet points.

    User Profile:
    - Goal: {profile.get('fitness_goal', 'General Fitness')}
    - Weight: {profile.get('weight_kg', 'Unknown')} kg
    - Height: {profile.get('height_cm', 'Unknown')} cm
    - Age: {profile.get('age', 'Unknown')} years
    - Activity Level: {profile.get('activity_level', 'Beginner')}
    - Medical Conditions: {profile.get('medical_conditions', 'None')}

    Provide a concise, 7-day schedule with actionable exercises and an encouraging tip at the end.
    """

    if GROQ_API_KEY:
        try:
            import groq
            client = groq.Groq(api_key=GROQ_API_KEY)
            response = client.chat.completions.create(
                model="llama-3.1-8b-instant",
                messages=[{"role": "user", "content": prompt}],
                temperature=0.7,
                max_tokens=500
            )
            return response.choices[0].message.content.strip()
        except Exception:
            pass

    if GEMINI_API_KEY:
        try:
            import google.generativeai as genai
            model = genai.GenerativeModel("gemini-1.5-flash")
            response = model.generate_content(prompt)
            return response.text.strip()
        except Exception:
            pass

    return "### Your AI Fitness Plan\n\n* **Monday:** 30 min brisk walk\n* **Tuesday:** 15 min home yoga\n* **Wednesday:** Rest\n* **Thursday:** 20 min bodyweight strength\n* **Friday:** 30 min cycling/swimming\n* **Saturday:** 45 min mindful walk\n* **Sunday:** Rest and recover\n\n*Tip: Stay hydrated and listen to your body!*"
