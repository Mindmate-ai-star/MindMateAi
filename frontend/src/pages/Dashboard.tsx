import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Sparkles, 
  Smile, 
  Target, 
  Activity, 
  TrendingUp, 
  AlertTriangle,
  BookOpen,
  CheckCircle,
  Clock,
  ArrowRight
} from 'lucide-react';
import { api } from '../services/api';
import type { DashboardSummary, AIRecommendationResponse } from '../services/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Health Records Chart State
  const [healthData, setHealthData] = useState<any[]>([]);
  const [timeRange, setTimeRange] = useState<number>(7);
  const [activeMetric, setActiveMetric] = useState<'water_ml' | 'calories_consumed' | 'exercise_minutes' | 'weight' | 'sleep_hours'>('water_ml');
  const [todayWorkout, setTodayWorkout] = useState<any | null>(null);
  
  // Mood Logger fields
  const [quickScore, setQuickScore] = useState(7);
  const [quickStress, setQuickStress] = useState(3);
  const [quickAnxiety, setQuickAnxiety] = useState(2);
  const [submittingMood, setSubmittingMood] = useState(false);
  const [moodSuccess, setMoodSuccess] = useState(false);

  const fetchDashboardData = async () => {
    try {
      const summary = await api.getDashboardSummary();
      setData(summary);
      
      const records = await api.getHealthRecords(timeRange);
      setHealthData(records);

      const workout = await api.getTodayWorkout();
      setTodayWorkout(workout);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [timeRange]);

  const handleQuickMoodLog = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingMood(true);
    setMoodSuccess(false);
    try {
      await api.logMood(quickScore, quickStress, quickAnxiety, "Quick dashboard status update");
      setMoodSuccess(true);
      // reload
      await fetchDashboardData();
      setTimeout(() => setMoodSuccess(false), 3000);
    } catch (err: any) {
      alert(err.message || "Failed to log mood.");
    } finally {
      setSubmittingMood(false);
    }
  };

  const handleCompleteRecommendation = async (recId: number) => {
    try {
      await api.completeRecommendation(recId);
      // remove from list or reload
      await fetchDashboardData();
    } catch (err: any) {
      alert(err.message || "Failed to complete recommendation.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-4 text-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-semibold text-muted-light dark:text-muted-dark animate-pulse">
          Retrieving Wellness Matrix...
        </p>
      </div>
    );
  }

  const wellness = data?.wellness_score || 75;
  const predictedWellness = data?.predicted_wellness_score || 78;
  const trend = data?.prediction_trend || 'stable';

  // Circular gauge calculations
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (wellness / 100) * circumference;

  return (
    <div className="space-y-8 z-10 relative">
      {/* HEADER SUMMARY SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/40 dark:border-slate-800/40 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Your Core Dashboard</h1>
          <p className="text-xs text-muted-light dark:text-muted-dark mt-1 font-medium">
            Overview of emotional analytics, AI logs, and daily targets.
          </p>
        </div>
        
        <button
          onClick={() => navigate('/journal')}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary to-accent hover:opacity-95 text-xs font-bold shadow-md shadow-primary/10 flex items-center justify-center space-x-2 transition-all self-start md:self-center"
        >
          <BookOpen className="w-4 h-4" />
          <span>Write Daily Journal</span>
        </button>
      </div>

      {/* STATS HIGHLIGHT GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* STAT 1: Wellness Score circular visual */}
        <Card className="bg-slate-900/20 border-slate-800/40 hover:border-slate-700/40">
          <CardContent className="p-6 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs text-muted-light dark:text-muted-dark font-bold uppercase tracking-wider block">Wellness Score</span>
              <span className="text-3xl font-extrabold text-white block">{wellness}%</span>
              <span className="text-[10px] text-muted-light dark:text-muted-dark font-medium block">
                Calculated from weekly logs
              </span>
            </div>

            {/* Circular SVG Gauge */}
            <div className="relative w-20 h-20">
              <svg className="w-full h-full transform -rotate-90">
                {/* Background Track */}
                <circle
                  cx="40"
                  cy="40"
                  r={radius}
                  className="stroke-slate-200 dark:stroke-slate-800"
                  strokeWidth="6"
                  fill="transparent"
                />
                {/* Foreground Track */}
                <circle
                  cx="40"
                  cy="40"
                  r={radius}
                  className="stroke-primary"
                  strokeWidth="6"
                  fill="transparent"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <Smile className="w-6 h-6 text-primary animate-pulse" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* STAT 2: Scikit-learn Wellness Forecast */}
        <Card className="bg-slate-900/20 border-slate-800/40">
          <CardContent className="p-6 space-y-2">
            <div className="flex justify-between items-start">
              <span className="text-xs text-muted-light dark:text-muted-dark font-bold uppercase tracking-wider block">AI Trend Forecast</span>
              <TrendingUp className="w-4 h-4 text-accent" />
            </div>
            <span className="text-3xl font-extrabold text-white block">{predictedWellness}%</span>
            <div className="flex items-center space-x-1.5 mt-2">
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wide ${
                trend === 'positive' ? 'bg-green-500/10 text-green-400 border border-green-500/25' :
                trend === 'risk' ? 'bg-red-500/10 text-red-400 border border-red-500/25' :
                'bg-blue-500/10 text-blue-400 border border-blue-500/25'
              }`}>
                {trend === 'positive' ? 'Improving' : trend === 'risk' ? 'Regression Warning' : 'Stable'}
              </span>
              <span className="text-[10px] text-muted-light dark:text-muted-dark font-medium">
                (3-day prediction)
              </span>
            </div>
          </CardContent>
        </Card>

        {/* STAT 3: Averages */}
        <Card className="bg-slate-900/20 border-slate-800/40">
          <CardContent className="p-6 space-y-2">
            <div className="flex justify-between items-start">
              <span className="text-xs text-muted-light dark:text-muted-dark font-bold uppercase tracking-wider block">Stress vs Burnout</span>
              <Activity className="w-4 h-4 text-tealAccent" />
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div>
                <span className="text-[10px] text-muted-light dark:text-muted-dark font-semibold block">Avg Mood</span>
                <span className="text-lg font-bold text-white">{data?.mood_score_avg}/10</span>
              </div>
              <div>
                <span className="text-[10px] text-muted-light dark:text-muted-dark font-semibold block">Burnout Index</span>
                <span className="text-lg font-bold text-white">{data?.burnout_risk_avg}/10</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* STAT 4: Goals Progress */}
        <Card className="bg-slate-900/20 border-slate-800/40">
          <CardContent className="p-6 space-y-2">
            <div className="flex justify-between items-start">
              <span className="text-xs text-muted-light dark:text-muted-dark font-bold uppercase tracking-wider block">Goals Completion</span>
              <Target className="w-4 h-4 text-primary" />
            </div>
            <span className="text-3xl font-extrabold text-white block">
              {Math.round(data?.goals_progress || 0)}%
            </span>
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden mt-2">
              <div 
                className="bg-gradient-to-r from-primary to-accent h-full rounded-full"
                style={{ width: `${data?.goals_progress || 0}%` }}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* CORE COLUMNS: Left: Chart & Recommendations, Right: Quick Mood Logger & Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Columns (takes 2/3 space) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Chart Card */}
          <Card className="bg-slate-900/10 border-slate-800/40">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg font-extrabold">Health Progress Log</CardTitle>
                <CardDescription className="text-xs">
                  Long-term tracking of key physical and emotional metrics.
                </CardDescription>
              </div>
              <div className="flex space-x-2">
                {[7, 30, 90].map((days) => (
                  <button
                    key={days}
                    onClick={() => setTimeRange(days)}
                    className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
                      timeRange === days ? 'bg-primary text-white' : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {days}D
                  </button>
                ))}
              </div>
            </CardHeader>
            <CardContent className="space-y-4 p-4">
              <div className="flex flex-wrap gap-2 pb-2">
                {[
                  { id: 'water_ml', label: 'Water (ml)' },
                  { id: 'calories_consumed', label: 'Calories' },
                  { id: 'exercise_minutes', label: 'Exercise (min)' },
                  { id: 'weight', label: 'Weight (kg)' },
                  { id: 'sleep_hours', label: 'Sleep (hrs)' }
                ].map(metric => (
                  <button
                    key={metric.id}
                    onClick={() => setActiveMetric(metric.id as any)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                      activeMetric === metric.id 
                        ? 'border-primary/50 bg-primary/20 text-white' 
                        : 'border-slate-800 bg-transparent text-slate-400 hover:bg-slate-900'
                    }`}
                  >
                    {metric.label}
                  </button>
                ))}
              </div>

              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={healthData.length > 0 ? healthData : data?.weekly_mood_trend || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#14B8A6" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#14B8A6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis 
                      dataKey={healthData.length > 0 ? "date" : "name"} 
                      stroke="#94A3B8" 
                      fontSize={11} 
                      tickLine={false} 
                      tickFormatter={(val) => {
                        if (!val) return '';
                        if (val.includes('-')) {
                          const parts = val.split('-');
                          return `${parts[1]}/${parts[2]}`;
                        }
                        return val;
                      }}
                    />
                    <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(15, 23, 42, 0.95)', 
                        borderColor: '#334155',
                        borderRadius: '12px',
                        color: '#fff',
                        fontSize: '12px'
                      }} 
                    />
                    <Area 
                      type="monotone" 
                      dataKey={healthData.length > 0 ? activeMetric : "mood"} 
                      stroke="#14B8A6" 
                      strokeWidth={2.5} 
                      fillOpacity={1} 
                      fill="url(#colorMetric)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* AI Recommendations */}
          <Card className="bg-slate-900/10 border-slate-800/40">
            <CardHeader>
              <div>
                <CardTitle className="text-lg font-extrabold">Personalized AI Action Items</CardTitle>
                <CardDescription className="text-xs">
                  Dynamic recommendations derived from your mood log history.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-6 pt-0 space-y-3">
              {data?.recommendations && data.recommendations.length > 0 ? (
                data.recommendations.map((rec) => (
                  <div 
                    key={rec.id} 
                    className="p-4 rounded-xl border border-slate-800 bg-slate-950/40 hover:border-slate-700/50 flex justify-between items-center space-x-4 transition-colors"
                  >
                    <div className="flex items-start space-x-3">
                      <div className={`mt-1 inline-flex items-center px-1.5 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-wide ${
                        rec.priority === 'high' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {rec.priority}
                      </div>
                      <div className="space-y-0.5 text-left">
                        <p className="text-xs font-semibold text-white leading-relaxed">{rec.content}</p>
                        <span className="text-[10px] text-muted-dark block">Category: {rec.category}</span>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleCompleteRecommendation(rec.id)}
                      className="p-2 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-green-400 border border-slate-800 transition-colors shrink-0"
                      title="Mark complete"
                    >
                      <CheckCircle className="w-4 h-4" />
                    </button>
                  </div>
                ))
              ) : (
                <div className="py-6 text-center text-xs text-muted-dark">
                  No active recommendations. Keep logging details to receive suggestions!
                </div>
              )}
            </CardContent>
          </Card>

          {/* Today's Workout Integration */}
          <Card className="bg-slate-900/10 border-slate-800/40">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-extrabold flex items-center space-x-2">
                <Activity className="w-5 h-5 text-accent" />
                <span>Today's Workout</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 pt-0 space-y-4">
              {todayWorkout ? (
                <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/40">
                  <div className="flex justify-between items-center mb-4 border-b border-slate-800/60 pb-3">
                    <span className="font-bold text-white text-lg uppercase tracking-wide">{todayWorkout.exercise_name.replace('_', ' ')}</span>
                    <span className="text-xs px-2 py-1 rounded bg-green-500/20 text-green-400 font-bold">Completed</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-[10px] text-slate-400 font-semibold block uppercase">Reps</span>
                      <span className="font-bold text-white text-base">{todayWorkout.total_reps} ({todayWorkout.correct_reps} correct)</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-semibold block uppercase">Accuracy</span>
                      <span className="font-bold text-accent text-base">{todayWorkout.accuracy_percentage}%</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-semibold block uppercase">Duration</span>
                      <span className="font-bold text-white text-base">{todayWorkout.duration_minutes} min</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-semibold block uppercase">Calories</span>
                      <span className="font-bold text-white text-base">{todayWorkout.calories_burned} kcal</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-6 text-center text-xs text-muted-dark">
                  No AI workouts logged today. Let's get moving!
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column (takes 1/3 space) */}
        <div className="space-y-6">
          {/* Quick Mood Log Widget */}
          <Card className="bg-slate-900/20 border-slate-800/40">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-extrabold flex items-center space-x-2">
                <Smile className="w-5 h-5 text-primary" />
                <span>Quick Mood Log</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Log quick variables directly below.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 pt-2">
              <form onSubmit={handleQuickMoodLog} className="space-y-4">
                {moodSuccess && (
                  <div className="p-2 rounded-lg bg-green-500/10 border border-green-500/25 text-green-400 text-[10px] font-bold text-center">
                    Mood updated successfully!
                  </div>
                )}
                
                {/* Score slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-300">Mood Score:</span>
                    <span className="text-primary font-bold">{quickScore}/10</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={quickScore}
                    onChange={(e) => setQuickScore(Number(e.target.value))}
                    className="w-full accent-primary bg-slate-950 h-1 rounded-lg outline-none cursor-pointer"
                  />
                </div>

                {/* Stress Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-300">Stress Level:</span>
                    <span className="text-accent font-bold">{quickStress}/10</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={quickStress}
                    onChange={(e) => setQuickStress(Number(e.target.value))}
                    className="w-full accent-accent bg-slate-950 h-1 rounded-lg outline-none cursor-pointer"
                  />
                </div>

                {/* Anxiety Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-300">Anxiety:</span>
                    <span className="text-tealAccent font-bold">{quickAnxiety}/10</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={quickAnxiety}
                    onChange={(e) => setQuickAnxiety(Number(e.target.value))}
                    className="w-full accent-tealAccent bg-slate-950 h-1 rounded-lg outline-none cursor-pointer"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingMood}
                  className="w-full py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-primary/40 text-xs font-bold transition-all disabled:opacity-50 mt-2"
                >
                  {submittingMood ? 'Updating...' : 'Log Current State'}
                </button>
              </form>
            </CardContent>
          </Card>

          {/* Activity / Journal History Feed */}
          <Card className="bg-slate-900/10 border-slate-800/40">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-extrabold flex items-center space-x-2">
                <Clock className="w-5 h-5 text-accent" />
                <span>Journal History</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Your recent reflections and AI outputs.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 pt-2 space-y-4">
              {data?.recent_journals && data.recent_journals.length > 0 ? (
                data.recent_journals.map((j) => (
                  <div 
                    key={j.id} 
                    className="border-b border-slate-800/50 pb-3 last:border-b-0 last:pb-0 text-left space-y-1.5 cursor-pointer hover:opacity-85"
                    onClick={() => navigate('/journal')}
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-white truncate max-w-[120px]">{j.category}</span>
                      <span className="text-[9px] text-muted-dark">{new Date(j.date).toLocaleDateString()}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">"{j.text}"</p>
                    <div className="flex items-center space-x-2 text-[9px] font-bold text-primary">
                      <span>Score: {j.wellness_score}%</span>
                      <span>•</span>
                      <span className="text-accent">Stress: {j.stress_level}/10</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-4 text-center text-xs text-muted-dark">
                  No journals recorded. Start writing!
                </div>
              )}
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
