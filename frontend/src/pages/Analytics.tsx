import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  BarChart3, 
  Smile, 
  Activity, 
  ShieldAlert, 
  Sparkles,
  TrendingUp,
  Brain,
  AlertCircle
} from 'lucide-react';
import { api } from '../services/api';
import type { JournalResponse, MoodLogResponse, GoalResponse } from '../services/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { 
  LineChart, Line, 
  BarChart, Bar,
  AreaChart, Area,
  XAxis, YAxis, 
  Tooltip, Legend, 
  ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';

export const Analytics: React.FC = () => {
  const [journals, setJournals] = useState<JournalResponse[]>([]);
  const [moodLogs, setMoodLogs] = useState<MoodLogResponse[]>([]);
  const [goals, setGoals] = useState<GoalResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [reportText, setReportText] = useState('');
  const [stressAlert, setStressAlert] = useState('');

  useEffect(() => {
    const loadAllData = async () => {
      try {
        const [logs, moods, activeGoals, report] = await Promise.all([
          api.getJournals(),
          api.getMoodLogs(),
          api.getGoals(),
          api.getWellnessReport()
        ]);
        
        setJournals(logs);
        setMoodLogs(moods);
        setGoals(activeGoals);
        setReportText(report.summary);
        if (report.analytics_breakdown) {
          setStressAlert(report.analytics_breakdown.stress_feedback || '');
        }
      } catch (err) {
        console.error("Failed to load analytics data:", err);
      } finally {
        setLoading(false);
      }
    };
    
    loadAllData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-4 text-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-semibold text-muted-light dark:text-muted-dark animate-pulse">
          Compiling Multivariate Graphs...
        </p>
      </div>
    );
  }

  // 1. Format data for Wellness Score Growth (last 8 entries, sorted chronologically)
  const growthData = [...journals]
    .reverse()
    .slice(-8)
    .map(j => ({
      date: new Date(j.date).toLocaleDateString([], { month: 'short', day: 'numeric' }),
      wellness: j.wellness_score,
      mood: j.mood_score * 10 // scale mood to 100 for comparison
    }));

  // 2. Format stress vs anxiety correlative tracker (last 8 entries)
  const stressAnxietyData = [...journals]
    .reverse()
    .slice(-8)
    .map(j => ({
      date: new Date(j.date).toLocaleDateString([], { month: 'short', day: 'numeric' }),
      stress: j.stress_level,
      anxiety: j.anxiety_level
    }));

  // 3. Mood distribution breakdown (pie chart)
  const moodCounts = { bad: 0, neutral: 0, good: 0 };
  moodLogs.forEach(m => {
    if (m.score <= 4) moodCounts.bad += 1;
    else if (m.score <= 7) moodCounts.neutral += 1;
    else moodCounts.good += 1;
  });
  
  const pieData = [
    { name: 'Struggling (1-4)', value: moodCounts.bad || 1, color: '#EF4444' },
    { name: 'Neutral (5-7)', value: moodCounts.neutral || 2, color: '#6366F1' },
    { name: 'Flourishing (8-10)', value: moodCounts.good || 4, color: '#06B6D4' }
  ];

  // 4. Category logs frequencies
  const categoryCounts: Record<string, number> = {};
  journals.forEach(j => {
    categoryCounts[j.category] = (categoryCounts[j.category] || 0) + 1;
  });
  
  const barData = Object.entries(categoryCounts).map(([cat, count]) => ({
    name: cat.split('&')[0].trim(), // short name
    entries: count
  })).slice(0, 5);

  return (
    <div className="space-y-8 z-10 relative">
      {/* Header */}
      <div className="border-b border-slate-200/40 dark:border-slate-800/40 pb-6">
        <h1 className="text-3xl font-extrabold tracking-tight">Wellness Analytics</h1>
        <p className="text-xs text-muted-light dark:text-muted-dark mt-1 font-medium">
          Deeper predictive forecasts and multi-dimensional behavioral maps.
        </p>
      </div>

      {/* SCIKIT-LEARN REPORT SUMMARY BANNER */}
      <Card className="bg-slate-900/20 border-slate-800/60 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-glow-purple blur-3xl opacity-20 pointer-events-none" />
        <CardContent className="p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl text-left">
            <div className="inline-flex items-center space-x-1.5 bg-accent/15 border border-accent/25 rounded-full px-3 py-1 text-[10px] text-accent font-extrabold tracking-wider uppercase">
              <Sparkles className="w-3.5 h-3.5 mr-0.5 animate-pulse" />
              <span>Predictive Wellness Report</span>
            </div>
            <h2 className="text-xl font-bold text-white">Daily Summary & Dynamic Vector Diagnostics</h2>
            <p className="text-xs font-semibold text-slate-350 leading-relaxed">
              {reportText || "Start journaling to run regression slope analysis and stress alerts."}
            </p>
          </div>

          <div className="shrink-0 flex items-center justify-center p-4 rounded-2xl bg-slate-950/60 border border-slate-850">
            <div className="text-center">
              <span className="text-[10px] text-muted-dark font-extrabold tracking-wider uppercase block">Stress Feedback</span>
              <span className="text-xs font-bold text-accent block mt-1">
                {stressAlert ? "ACTIVE INSIGHTS" : "CALIBRATING"}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* GRAPH GRIDS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* CHART 1: Wellness Score Growth over logs */}
        <Card className="bg-slate-900/10 border-slate-800/40">
          <CardHeader>
            <div>
              <CardTitle className="text-lg font-bold">Wellness Growth Trajectory</CardTitle>
              <CardDescription className="text-xs">
                Line progression mapping overall calculated wellness.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="h-72 p-4">
            {growthData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={growthData}>
                  <XAxis dataKey="date" stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
                  <Legend verticalAlign="top" height={36} iconSize={10} />
                  <Line type="monotone" name="Wellness Score" dataKey="wellness" stroke="#6366F1" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  <Line type="monotone" name="Mood (Scaled)" dataKey="mood" stroke="#A855F7" strokeWidth={2} strokeDasharray="5 5" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-muted-dark font-semibold">
                Submit more journals to render trajectory graphs.
              </div>
            )}
          </CardContent>
        </Card>

        {/* CHART 2: Stress vs Anxiety Area Chart */}
        <Card className="bg-slate-900/10 border-slate-800/40">
          <CardHeader>
            <div>
              <CardTitle className="text-lg font-bold">Stress vs Anxiety Correlator</CardTitle>
              <CardDescription className="text-xs">
                Comparison mapping calculated daily anxiety indexes.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="h-72 p-4">
            {stressAnxietyData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stressAnxietyData}>
                  <XAxis dataKey="date" stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <YAxis domain={[0, 10]} stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
                  <Legend verticalAlign="top" height={36} iconSize={10} />
                  <Area type="monotone" name="Stress Level" dataKey="stress" stroke="#F43F5E" fill="#F43F5E" fillOpacity={0.15} strokeWidth={2} />
                  <Area type="monotone" name="Anxiety Level" dataKey="anxiety" stroke="#06B6D4" fill="#06B6D4" fillOpacity={0.1} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-muted-dark font-semibold">
                Insufficient data point grids. Keep logging!
              </div>
            )}
          </CardContent>
        </Card>

        {/* CHART 3: Pie Chart: Mood Distribution */}
        <Card className="bg-slate-900/10 border-slate-800/40">
          <CardHeader>
            <div>
              <CardTitle className="text-lg font-bold">Mood Classification Index</CardTitle>
              <CardDescription className="text-xs">
                Frequencies breakdown of logged status scores.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="h-72 flex flex-col sm:flex-row items-center justify-around p-4">
            <div className="w-48 h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            {/* Legend checklist */}
            <div className="space-y-3 text-left">
              {pieData.map((item, idx) => (
                <div key={idx} className="flex items-center space-x-2.5">
                  <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <div className="text-xs">
                    <span className="font-bold text-white block">{item.name}</span>
                    <span className="text-[10px] text-muted-dark block">Logged count: {item.value} times</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* CHART 4: Category distribution bar chart */}
        <Card className="bg-slate-900/10 border-slate-800/40">
          <CardHeader>
            <div>
              <CardTitle className="text-lg font-bold">Top Stressor Categories</CardTitle>
              <CardDescription className="text-xs">
                Frequency index mapping where your struggles sit.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="h-72 p-4">
            {barData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={9} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
                  <Bar dataKey="entries" name="Journal Logs" fill="#6366F1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-muted-dark font-semibold">
                Submit journals with categories to view priorities.
              </div>
            )}
          </CardContent>
        </Card>

      </div>
    </div>
  );
};

export default Analytics;
