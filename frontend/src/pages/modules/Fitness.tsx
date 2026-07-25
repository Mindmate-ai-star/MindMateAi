import React, { useState, useEffect, useRef } from 'react';
import { Activity, Droplet, Plus, Minus, Sparkles, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';

export const Fitness: React.FC = () => {
  const [waterGlasses, setWaterGlasses] = useState(2); // each glass = 250ml
  const [calories, setCalories] = useState(1800);
  const [workoutType, setWorkoutType] = useState('Home Yoga / Stretching');
  const [duration, setDuration] = useState(30); // in minutes
  const [logging, setLogging] = useState(false);
  const [aiPlan, setAiPlan] = useState<string | null>(null);
  const [generatingPlan, setGeneratingPlan] = useState(false);
  const isFirstRender = useRef(true);

  // Auto-save Water Intake and Calories
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      
      // Fetch today's health record
      const fetchToday = async () => {
        try {
          const records = await api.getHealthRecords(1);
          if (records && records.length > 0) {
            const todayRecord = records[records.length - 1];
            if (todayRecord.water_ml > 0) {
              setWaterGlasses(Math.floor(todayRecord.water_ml / 250));
            }
            if (todayRecord.calories_consumed > 0) {
              setCalories(todayRecord.calories_consumed);
            }
          }
        } catch (e) {}
      };
      fetchToday();
      return;
    }

    const timer = setTimeout(() => {
      const today = new Date().toISOString().split('T')[0];
      api.updateHealthRecord(today, {
        water_ml: waterGlasses * 250,
        calories_consumed: calories
      }).catch(console.error);
    }, 1000);

    return () => clearTimeout(timer);
  }, [waterGlasses, calories]);

  const handleAddWater = () => {
    setWaterGlasses(prev => prev + 1);
  };

  const handleRemoveWater = () => {
    setWaterGlasses(prev => (prev > 0 ? prev - 1 : 0));
  };

  const handleLogFitness = async () => {
    setLogging(true);
    try {
      const waterMl = waterGlasses * 250;
      await api.logModuleProgress('fitness', {
        water_ml: waterMl,
        water_glasses: waterGlasses,
        calories_consumed: calories,
        workout_type: workoutType,
        workout_duration_min: duration,
        logged_date: new Date().toISOString()
      });
      alert("Fitness metrics saved in database!");
    } catch (err: any) {
      alert(err.message || "Failed to log progress.");
    } finally {
      setLogging(false);
    }
  };

  const handleGeneratePlan = async () => {
    setGeneratingPlan(true);
    try {
      const res = await api.getFitnessPlan();
      setAiPlan(res.plan);
    } catch (e: any) {
      if (e.message && e.message.includes('not found')) {
        alert("Please set up your fitness profile first (API route needs a settings page).");
      } else {
        alert("Failed to generate plan.");
      }
    } finally {
      setGeneratingPlan(false);
    }
  };

  const workoutOptions = [
    'Home Yoga / Stretching',
    'Bodyweight Strength Sequence',
    '30-minute Mindful Walk',
    'Jogging / Cardio Run',
    'Gym Session (Weight Training)',
    'Cycling / Swimming'
  ];

  return (
    <div className="space-y-8 z-10 relative text-left">
      <div className="border-b border-slate-200/40 dark:border-slate-800/40 pb-6 flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/25 flex items-center justify-center">
          <Activity className="w-5 h-5 text-teal-400" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Weight & Fitness</h1>
          <p className="text-xs text-muted-light dark:text-muted-dark mt-1 font-medium">
            Monitor hydration, log daily workouts, and audit calorie levels.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Water Counter & Calorie Slider */}
        <div className="lg:col-span-6 space-y-6">
          {/* Hydration Tracker */}
          <Card className="bg-slate-900/20 border-slate-800/40">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-bold flex items-center space-x-2">
                <Droplet className="w-5 h-5 text-teal-450" />
                <span>Hydration Intake</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Log glasses of water to maintain concentration. Target: 8 glasses.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-8 pt-2 flex flex-col items-center space-y-4">
              <div className="text-center">
                <span className="text-4xl font-extrabold text-white">{waterGlasses * 250} ml</span>
                <span className="text-xs text-muted-dark block mt-0.5">({waterGlasses} / 8 glasses)</span>
              </div>

              {/* Visual representation of cups */}
              <div className="flex flex-wrap justify-center gap-1.5 py-2">
                {Array.from({ length: 8 }).map((_, idx) => (
                  <motion.div 
                    key={idx} 
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    className={`w-6 h-9 rounded-b-md border transition-all duration-300 ${
                      idx < waterGlasses 
                        ? 'bg-teal-500/20 border-teal-400 text-teal-400' 
                        : 'border-slate-800 bg-slate-950/20'
                    }`} 
                  />
                ))}
              </div>

              <div className="flex space-x-3 w-full max-w-[250px] justify-center">
                <button
                  onClick={handleRemoveWater}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center justify-center shadow-md border border-slate-700 transition-colors"
                >
                  <Minus className="w-4 h-4 mr-1" />
                  <span>Remove</span>
                </button>
                <button
                  onClick={handleAddWater}
                  className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-white font-bold text-xs flex items-center justify-center shadow-md shadow-teal-500/20 border border-teal-500 transition-colors"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  <span>Drink +250ml</span>
                </button>
              </div>
            </CardContent>
          </Card>

          {/* AI EXERCISE COACH LINK */}
          <Card 
            className="bg-gradient-to-br from-slate-900/40 to-slate-950/40 border-slate-800/60 cursor-pointer hover:border-primary/50 transition-colors"
            onClick={() => window.location.href = '/modules/ai-coach'}
          >
            <CardContent className="p-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <span>AI Exercise Coach</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Start a workout with real-time camera posture tracking and rep counting.
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center">
                <Activity className="w-5 h-5 text-primary" />
              </div>
            </CardContent>
          </Card>

          {/* Caloric Slider */}
          <Card className="bg-slate-900/20 border-slate-800/40">
            <CardHeader>
              <CardTitle className="text-base font-bold flex items-center space-x-2">
                <Flame className="w-5 h-5 text-amber-500" />
                <span>Calorie Estimator</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 pt-0 space-y-4">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-350">Calories Logged:</span>
                <span className="text-teal-400 font-bold">{calories} kcal</span>
              </div>
              <input
                type="range" min="1000" max="4000" step="50" value={calories}
                onChange={(e) => setCalories(Number(e.target.value))}
                className="w-full accent-teal-500 bg-slate-950 h-1.5 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-muted-dark font-semibold">
                <span>1000 kcal (Deficit)</span>
                <span>2500 kcal (Average)</span>
                <span>4000 kcal (Surplus)</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT COLUMN: Workouts planner & Logger */}
        <div className="lg:col-span-6 space-y-6">
          <Card className="bg-slate-900/10 border-slate-800/40">
            <CardHeader className="pb-1">
              <CardTitle className="text-base font-bold">Activity Diary</CardTitle>
              <CardDescription className="text-xs">
                Log custom workouts and durations.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 pt-0 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 block">Workout Category</label>
                <select
                  value={workoutType}
                  onChange={(e) => setWorkoutType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/60 border border-slate-850 text-xs font-semibold focus:outline-none focus:border-teal-500/50 text-white"
                >
                  {workoutOptions.map((opt) => (
                    <option key={opt} value={opt} className="bg-slate-950 text-white">
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-300">Duration (Minutes)</span>
                  <span className="text-teal-400 font-bold">{duration} min</span>
                </div>
                <input
                  type="range" min="10" max="180" step="5" value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="w-full accent-teal-500 bg-slate-950 h-1.5 rounded-lg cursor-pointer"
                />
              </div>

              <button
                onClick={handleLogFitness}
                disabled={logging}
                className="w-full py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-teal-500/50 text-xs font-bold transition-all disabled:opacity-50 text-white"
              >
                {logging ? 'Saving log...' : 'Save Wellness Progress'}
              </button>
            </CardContent>
          </Card>

          {/* Advice card */}
          <Card className="bg-slate-900/10 border-slate-800/60 flex items-start space-x-3.5 p-5">
            <Sparkles className="w-5 h-5 text-teal-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-left">
              <h4 className="text-xs font-bold text-white">Fitness Reframing Advice</h4>
              <p className="text-[11px] text-slate-400 font-semibold leading-relaxed">
                Rather than forcing rigorous 2-hour workout shifts, focus on short 15-to-30 minute daily sequences. Micro-activities consistently maintain neural endorphins and combat physical burnout.
              </p>
            </div>
          </Card>

          {/* AI FITNESS PLAN */}
          <Card className="bg-slate-900/10 border-slate-800/40">
            <CardHeader className="pb-1">
              <CardTitle className="text-base font-bold flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-teal-400" />
                <span>Personalized AI Plan</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Generate a 7-day routine based on your body profile.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 pt-2 space-y-4">
              {!aiPlan ? (
                <button
                  onClick={handleGeneratePlan}
                  disabled={generatingPlan}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-600 hover:to-emerald-600 text-xs font-bold transition-all disabled:opacity-50 text-white shadow-lg shadow-teal-500/20"
                >
                  {generatingPlan ? 'Generating Plan...' : 'Generate AI Routine'}
                </button>
              ) : (
                <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800 text-xs text-slate-300 space-y-2 max-h-60 overflow-y-auto">
                  {aiPlan.split('\n').map((line, idx) => (
                    <p key={idx} className={line.startsWith('###') ? "text-teal-400 font-bold text-sm mb-2" : "leading-relaxed"}>
                      {line.replace(/\*\*/g, '')}
                    </p>
                  ))}
                  <button 
                    onClick={() => setAiPlan(null)}
                    className="w-full mt-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-bold text-white transition-colors"
                  >
                    Clear Plan
                  </button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
};

export default Fitness;
