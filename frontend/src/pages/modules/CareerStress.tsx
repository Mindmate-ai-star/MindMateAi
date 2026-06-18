import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, AlertOctagon, CheckSquare, Plus, BrainCircuit } from 'lucide-react';
import { api } from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';

export const CareerStress: React.FC = () => {
  // Burnout scale sliders
  const [workload, setWorkload] = useState(5);
  const [control, setControl] = useState(5);
  const [reward, setReward] = useState(5);
  const [support, setSupport] = useState(5);
  
  // Workload manager tasks
  const [tasks, setTasks] = useState<{ id: number; text: string; done: boolean }[]>([
    { id: 1, text: 'Audit task lists to remove redundant emails', done: false },
    { id: 2, text: 'Decline one non-essential committee meeting invite', done: false },
    { id: 3, text: 'Establish screen shutdown buffer at 6:30 PM', done: false }
  ]);
  const [newTaskText, setNewTaskText] = useState('');
  const [submittingProgress, setSubmittingProgress] = useState(false);

  // Compute Burnout Index: high workload, low control/reward/support increases burnout
  const burnoutIndex = Math.round(((workload + (10 - control) + (10 - reward) + (10 - support)) / 40) * 100);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    setTasks([...tasks, { id: Date.now(), text: newTaskText, done: false }]);
    setNewTaskText('');
  };

  const handleToggleTask = (id: number) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const handleLogProgress = async () => {
    setSubmittingProgress(true);
    try {
      const completionRate = Math.round((tasks.filter(t => t.done).length / tasks.length) * 100);
      await api.logModuleProgress('career', {
        burnout_index: burnoutIndex,
        workload_score: workload,
        completed_tasks: tasks.filter(t => t.done).map(t => t.text),
        completion_rate: completionRate
      });
      alert("Career progress variables saved successfully!");
    } catch (err: any) {
      alert(err.message || "Failed to log progress.");
    } finally {
      setSubmittingProgress(false);
    }
  };

  return (
    <div className="space-y-8 z-10 relative text-left">
      <div className="border-b border-slate-200/40 dark:border-slate-800/40 pb-6 flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/25 flex items-center justify-center">
          <Briefcase className="w-5 h-5 text-indigo-400" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Career Guidance</h1>
          <p className="text-xs text-muted-light dark:text-muted-dark mt-1 font-medium">
            Optimize work structure, map career burnout, and manage backlogs.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Burnout Audit & Recommendations */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="bg-slate-900/20 border-slate-800/40">
            <CardHeader>
              <div>
                <CardTitle className="text-lg font-bold">Burnout Audit Scale</CardTitle>
                <CardDescription className="text-xs">
                  Rate your workplace variables to calculate risk coordinates.
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="p-6 pt-0 space-y-5">
              {/* Slider 1 */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-350">Workload Demands:</span>
                  <span className="text-indigo-400 font-bold">{workload}/10</span>
                </div>
                <input
                  type="range" min="1" max="10" value={workload}
                  onChange={(e) => setWorkload(Number(e.target.value))}
                  className="w-full accent-indigo-500 bg-slate-950 h-1.5 rounded-lg cursor-pointer"
                />
              </div>

              {/* Slider 2 */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-350">Autonomy & Control:</span>
                  <span className="text-indigo-400 font-bold">{control}/10</span>
                </div>
                <input
                  type="range" min="1" max="10" value={control}
                  onChange={(e) => setControl(Number(e.target.value))}
                  className="w-full accent-indigo-500 bg-slate-950 h-1.5 rounded-lg cursor-pointer"
                />
              </div>

              {/* Slider 3 */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-350">Reward & Recognition:</span>
                  <span className="text-indigo-400 font-bold">{reward}/10</span>
                </div>
                <input
                  type="range" min="1" max="10" value={reward}
                  onChange={(e) => setReward(Number(e.target.value))}
                  className="w-full accent-indigo-500 bg-slate-950 h-1.5 rounded-lg cursor-pointer"
                />
              </div>

              {/* Slider 4 */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-350">Peer Support & Culture:</span>
                  <span className="text-indigo-400 font-bold">{support}/10</span>
                </div>
                <input
                  type="range" min="1" max="10" value={support}
                  onChange={(e) => setSupport(Number(e.target.value))}
                  className="w-full accent-indigo-500 bg-slate-950 h-1.5 rounded-lg cursor-pointer"
                />
              </div>
            </CardContent>
          </Card>

          {/* AI Career Coaching Tips */}
          <Card className="bg-slate-900/10 border-slate-800/60 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-glow-purple blur-3xl opacity-20 pointer-events-none" />
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center space-x-2 text-accent">
                <BrainCircuit className="w-5 h-5 animate-pulse" />
                <span className="text-xs font-bold uppercase tracking-wider">AI Workplace Recovery Protocol</span>
              </div>
              <div className="text-xs font-semibold text-slate-300 space-y-3 leading-relaxed">
                {burnoutIndex > 60 ? (
                  <p className="text-red-400">
                    ⚠️ Burnout risk has entered warning sectors. Urgent action needed. Try scheduling a dedicated rest day, declare a digital screen embargo after hours, and request clarification on workload targets from superiors.
                  </p>
                ) : (
                  <p>
                    ✓ Work metrics remain in stable buffers. Keep practicing daily task audits and setting structural limits between work hours and relaxation.
                  </p>
                )}
                <div className="pt-2 border-t border-slate-800 space-y-2">
                  <span className="font-extrabold text-white block">Action Plan:</span>
                  <ul className="list-disc pl-4 space-y-1 text-slate-400 font-semibold">
                    <li>Group task categories together to limit context-switching.</li>
                    <li>Utilize email automation tools to mute alerts outside core hours.</li>
                    <li>Take 5-minute movement sessions after every 60 minutes of focus.</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT COLUMN: Burnout gauge display & Tasks Manager */}
        <div className="lg:col-span-5 space-y-6">
          {/* Burnout Score Gauge */}
          <Card className="bg-slate-900/20 border-slate-800/40 text-center">
            <CardContent className="p-6 space-y-3 flex flex-col items-center">
              <span className="text-[10px] text-muted-dark font-extrabold tracking-wider uppercase block">Calculated Burnout Index</span>
              <div className="relative w-32 h-32 flex items-center justify-center">
                <div className="absolute inset-0 bg-glow-purple blur-xl opacity-20" />
                <span className="text-4xl font-extrabold text-white">{burnoutIndex}%</span>
              </div>
              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wide ${
                burnoutIndex > 60 ? 'bg-red-500/10 text-red-400 border border-red-500/25' : 'bg-green-500/10 text-green-400 border border-green-500/25'
              }`}>
                {burnoutIndex > 60 ? 'High Burnout Warning' : 'Optimal Resilience'}
              </span>
            </CardContent>
          </Card>

          {/* Workload Task Manager */}
          <Card className="bg-slate-900/10 border-slate-800/40">
            <CardHeader className="pb-1">
              <CardTitle className="text-base font-extrabold">Workplace Task Deflector</CardTitle>
              <CardDescription className="text-xs">
                Audit and cross off items today to release workload strain.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 pt-0 space-y-4">
              <form onSubmit={handleAddTask} className="flex space-x-2">
                <input
                  type="text"
                  required
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  placeholder="Create career boundaries task..."
                  className="flex-1 px-3.5 py-2 rounded-xl bg-slate-950/60 border border-slate-850 text-xs font-semibold focus:outline-none focus:border-primary/50 text-white"
                />
                <button
                  type="submit"
                  className="p-2.5 rounded-xl bg-indigo-500 text-white hover:bg-indigo-600 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>

              <div className="space-y-2.5 max-h-[160px] overflow-y-auto">
                {tasks.map((task) => (
                  <div 
                    key={task.id} 
                    onClick={() => handleToggleTask(task.id)}
                    className="p-3 rounded-xl border border-slate-850 bg-slate-950/20 hover:border-slate-800 flex items-center space-x-3 cursor-pointer transition-colors"
                  >
                    <CheckSquare className={`w-4 h-4 shrink-0 transition-colors ${task.done ? 'text-indigo-400 fill-indigo-400/10' : 'text-slate-500'}`} />
                    <span className={`text-xs font-semibold transition-all ${task.done ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                      {task.text}
                    </span>
                  </div>
                ))}
              </div>

              <button
                onClick={handleLogProgress}
                disabled={submittingProgress}
                className="w-full py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 text-xs font-bold transition-all disabled:opacity-50 mt-2 text-white"
              >
                {submittingProgress ? 'Logging variables...' : 'Log Progress'}
              </button>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
};

export default CareerStress;
