import React, { useState, useEffect, useRef } from 'react';
import { BookOpen, Play, Pause, RotateCcw, AlertCircle, Plus, Check } from 'lucide-react';
import { api } from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';

export const StudyPressure: React.FC = () => {
  // Pomodoro timer settings: 25 minutes
  const [timeLeft, setTimeLeft] = useState(1500); // 25 min in seconds
  const [isRunning, setIsRunning] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Focus Checklist tasks
  const [tasks, setTasks] = useState<{ id: number; text: string; done: boolean }[]>([
    { id: 1, text: 'Review lecture notes (concept clustering)', done: false },
    { id: 2, text: 'Outline report introduction', done: false }
  ]);
  const [newTask, setNewTask] = useState('');
  const [logging, setLogging] = useState(false);

  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            // End of Pomodoro
            setIsRunning(false);
            setSessionCount((c) => c + 1);
            alert("Pomodoro focus period completed! Take a 5-minute cognitive stretch break.");
            return 1500;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning]);

  const handleStartPause = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(1500);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    setTasks([...tasks, { id: Date.now(), text: newTask, done: false }]);
    setNewTask('');
  };

  const handleToggleTask = (id: number) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const handleLogStudyTime = async () => {
    setLogging(true);
    try {
      // Log focus time metrics to the progress API
      await api.logModuleProgress('study', {
        pomodoros_completed: sessionCount,
        total_focus_minutes: sessionCount * 25,
        remaining_tasks_count: tasks.filter(t => !t.done).length,
        logged_date: new Date().toISOString()
      });
      alert("Academic study progress variables saved to local database!");
    } catch (err: any) {
      alert(err.message || "Failed to log progress.");
    } finally {
      setLogging(false);
    }
  };

  return (
    <div className="space-y-8 z-10 relative text-left">
      <div className="border-b border-slate-200/40 dark:border-slate-800/40 pb-6 flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/25 flex items-center justify-center">
          <BookOpen className="w-5 h-5 text-purple-400" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Study Pressure</h1>
          <p className="text-xs text-muted-light dark:text-muted-dark mt-1 font-medium">
            Mitigate test anxiety, leverage Pomodoro blocks, and track study objectives.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Pomodoro Timer Visual */}
        <div className="lg:col-span-6 space-y-6">
          <Card className="bg-slate-900/20 border-slate-800/40 text-center flex flex-col items-center">
            <CardHeader className="w-full">
              <CardTitle className="text-lg font-bold">Pomodoro Focus Timer</CardTitle>
              <CardDescription className="text-xs">
                Maintain high productivity loops without cognitive overload.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-8 pt-0 flex flex-col items-center space-y-6">
              {/* Circular Outer Timer Dial */}
              <div className="w-48 h-48 rounded-full border-4 border-dashed border-purple-500/25 flex items-center justify-center bg-slate-950/40 relative shadow-inner">
                <div className="absolute inset-0 bg-glow-purple blur-xl opacity-20" />
                <span className="text-4xl font-extrabold text-white tracking-wider">{formatTime(timeLeft)}</span>
              </div>

              {/* Controls */}
              <div className="flex space-x-4">
                <button
                  onClick={handleStartPause}
                  className={`px-6 py-2.5 rounded-xl text-xs font-bold text-white flex items-center space-x-2 transition-all ${
                    isRunning ? 'bg-amber-500 hover:bg-amber-600' : 'bg-purple-600 hover:bg-purple-750 shadow-md shadow-purple-500/10'
                  }`}
                >
                  {isRunning ? (
                    <>
                      <Pause className="w-4 h-4" />
                      <span>Pause Session</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      <span>Start Session</span>
                    </>
                  )}
                </button>
                <button
                  onClick={handleReset}
                  className="px-4 py-2.5 rounded-xl border border-slate-700/60 hover:bg-slate-900 text-xs font-bold flex items-center space-x-1.5 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="text-xs text-muted-light dark:text-muted-dark font-semibold">
                Completed today: <span className="text-purple-400 font-extrabold">{sessionCount} focus blocks</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT COLUMN: Focus tasks checklist & Tips */}
        <div className="lg:col-span-6 space-y-6">
          {/* Study task manager */}
          <Card className="bg-slate-900/10 border-slate-800/40">
            <CardHeader className="pb-1">
              <CardTitle className="text-base font-bold">Study Tasks Checklist</CardTitle>
              <CardDescription className="text-xs">
                Log concepts and goals to track inside your session.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 pt-0 space-y-4">
              <form onSubmit={handleAddTask} className="flex space-x-2">
                <input
                  type="text"
                  required
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  placeholder="Review specific pages..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950/60 border border-slate-850 text-xs font-semibold focus:outline-none focus:border-primary/50 text-white"
                />
                <button
                  type="submit"
                  className="p-2.5 rounded-xl bg-purple-500 text-white hover:bg-purple-600 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>

              <div className="space-y-2 max-h-[140px] overflow-y-auto">
                {tasks.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => handleToggleTask(t.id)}
                    className="p-3 rounded-xl border border-slate-855 bg-slate-950/20 hover:border-slate-800 flex items-center space-x-3 cursor-pointer transition-colors"
                  >
                    <div className={`w-4.5 h-4.5 rounded border flex items-center justify-center transition-all ${
                      t.done ? 'bg-purple-500 border-purple-500 text-white' : 'border-slate-600 text-transparent'
                    }`}>
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                    <span className={`text-xs font-semibold ${t.done ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                      {t.text}
                    </span>
                  </div>
                ))}
              </div>

              <button
                onClick={handleLogStudyTime}
                disabled={logging}
                className="w-full py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-purple-500/50 text-xs font-bold transition-all disabled:opacity-50 text-white"
              >
                {logging ? 'Saving study log...' : 'Log Session Metrics'}
              </button>
            </CardContent>
          </Card>

          {/* Academic stress advice */}
          <Card className="bg-slate-900/10 border-slate-800/60 flex items-start space-x-3.5 p-5">
            <AlertCircle className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-left">
              <h4 className="text-xs font-bold text-white">Anxiety Mitigation Tip</h4>
              <p className="text-[11px] text-slate-400 font-semibold leading-relaxed">
                If exam variables feel overwhelming, reframe study tasks as basic "diagnostic quizzes". Testing yourself on active recall with low stakes triggers cognitive alignment and bypasses memory retrieval blocks.
              </p>
            </div>
          </Card>
        </div>

      </div>
    </div>
  );
};

export default StudyPressure;
