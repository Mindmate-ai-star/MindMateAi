import React, { useState } from 'react';
import { TrendingUp, Plus, Trash2, CheckCircle2, ShieldAlert } from 'lucide-react';
import { api } from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';

export const Productivity: React.FC = () => {
  const [blockers, setBlockers] = useState<{ id: number; text: string; action: string }[]>([
    { id: 1, text: 'Context-switching between email threads and coding', action: 'Set specific 30-min mail check windows' },
    { id: 2, text: 'Social media notifications on phone', action: 'Put phone in another room during focus blocks' }
  ]);
  const [newBlocker, setNewBlocker] = useState('');
  const [newAction, setNewAction] = useState('');
  
  const [focusRating, setFocusRating] = useState(7);
  const [logging, setLogging] = useState(false);

  const handleAddBlocker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlocker.trim()) return;
    setBlockers([...blockers, { id: Date.now(), text: newBlocker, action: newAction }]);
    setNewBlocker('');
    setNewAction('');
  };

  const handleDeleteBlocker = (id: number) => {
    setBlockers(blockers.filter(b => b.id !== id));
  };

  const handleLogProductivity = async () => {
    setLogging(true);
    try {
      await api.logModuleProgress('productivity', {
        focus_rating: focusRating,
        blockers_list: blockers.map(b => `${b.text} -> Mitigation: ${b.action}`),
        blockers_count: blockers.length,
        logged_date: new Date().toISOString()
      });
      alert("Productivity metrics saved successfully!");
    } catch (err: any) {
      alert(err.message || "Failed to log progress.");
    } finally {
      setLogging(false);
    }
  };

  return (
    <div className="space-y-8 z-10 relative text-left">
      <div className="border-b border-slate-200/40 dark:border-slate-800/40 pb-6 flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center">
          <TrendingUp className="w-5 h-5 text-emerald-400" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Productivity Issues</h1>
          <p className="text-xs text-muted-light dark:text-muted-dark mt-1 font-medium">
            Identify blockers, prioritize tasks, and optimize focus duration.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Focus rating & Blocker logger */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="bg-slate-900/20 border-slate-800/40">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-bold">Focus Rating Matrix</CardTitle>
              <CardDescription className="text-xs">
                Log your average daily focus level to audit improvements.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 pt-2 space-y-4">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-350">Focus Score:</span>
                <span className="text-emerald-400 font-bold">{focusRating}/10</span>
              </div>
              <input
                type="range" min="1" max="10" value={focusRating}
                onChange={(e) => setFocusRating(Number(e.target.value))}
                className="w-full accent-emerald-500 bg-slate-950 h-1.5 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-muted-dark font-bold">
                <span>Distracted</span>
                <span>Average</span>
                <span>Laser Focused</span>
              </div>

              <button
                onClick={handleLogProductivity}
                disabled={logging}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-all disabled:opacity-50 mt-2"
              >
                {logging ? 'Saving Metrics...' : 'Save Focus Metrics'}
              </button>
            </CardContent>
          </Card>

          {/* Add blocker logs */}
          <Card className="bg-slate-900/20 border-slate-800/40">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-bold">Blocker Auditor</CardTitle>
              <CardDescription className="text-xs">
                Log active distractions and compile concrete mitigation plans.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 pt-2">
              <form onSubmit={handleAddBlocker} className="space-y-3">
                <div className="space-y-1">
                  <input
                    type="text"
                    required
                    value={newBlocker}
                    onChange={(e) => setNewBlocker(e.target.value)}
                    placeholder="Describe what blocks your productivity..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/60 border border-slate-850 text-xs font-semibold focus:outline-none focus:border-emerald-500/50 text-white"
                  />
                </div>
                <div className="space-y-1">
                  <input
                    type="text"
                    required
                    value={newAction}
                    onChange={(e) => setNewAction(e.target.value)}
                    placeholder="How will you mitigate this block?"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/60 border border-slate-850 text-xs font-semibold focus:outline-none focus:border-emerald-500/50 text-white"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/50 text-xs font-bold text-white flex items-center justify-center space-x-1"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Blocker</span>
                </button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT COLUMN: Active blockers display */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="bg-slate-900/10 border-slate-800/40">
            <CardHeader className="pb-1">
              <CardTitle className="text-base font-bold">Active Blockers List</CardTitle>
            </CardHeader>
            <CardContent className="p-6 pt-0 space-y-3 max-h-[300px] overflow-y-auto">
              {blockers.map(b => (
                <div key={b.id} className="p-3.5 rounded-xl border border-slate-850 bg-slate-950/20 text-left space-y-1.5 relative group">
                  <div className="flex justify-between items-start pr-6">
                    <span className="text-xs font-bold text-white">{b.text}</span>
                    <button
                      onClick={() => handleDeleteBlocker(b.id)}
                      className="absolute right-3.5 top-3.5 text-slate-500 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="p-2.5 rounded-lg bg-emerald-500/5 border border-emerald-500/10 text-[10px] text-emerald-400 font-semibold leading-relaxed">
                    Action: {b.action}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="bg-slate-900/10 border-slate-800/60 flex items-start space-x-3.5 p-5">
            <ShieldAlert className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-left">
              <h4 className="text-xs font-bold text-white">Focus Tip</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed font-semibold">
                Multitasking is a cognitive myth. Switching between tasks drains mental reserves. Block out single 60-90 minute chunks for high priority tasks and close all other background tabs.
              </p>
            </div>
          </Card>
        </div>

      </div>
    </div>
  );
};

export default Productivity;
