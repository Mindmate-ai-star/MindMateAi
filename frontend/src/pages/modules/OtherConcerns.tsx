import React, { useState } from 'react';
import { Sparkles, Calendar, Clipboard, Plus, Trash2 } from 'lucide-react';
import { api } from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';

export const OtherConcerns: React.FC = () => {
  const [note, setNote] = useState('');
  const [goalsList, setGoalsList] = useState<string[]>([
    'Integrate 15-minute screen breaks',
    'Log water target of 2 liters'
  ]);
  const [newGoalText, setNewGoalText] = useState('');
  const [logging, setLogging] = useState(false);

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalText.trim()) return;
    setGoalsList([...goalsList, newGoalText]);
    setNewGoalText('');
  };

  const handleDeleteGoal = (idx: number) => {
    setGoalsList(goalsList.filter((_, i) => i !== idx));
  };

  const handleLogProgress = async () => {
    setLogging(true);
    try {
      await api.logModuleProgress('other', {
        custom_notes: note,
        custom_targets: goalsList,
        logged_date: new Date().toISOString()
      });
      alert("Custom wellness metrics stored successfully!");
    } catch (err: any) {
      alert(err.message || "Failed to log progress.");
    } finally {
      setLogging(false);
    }
  };

  return (
    <div className="space-y-8 z-10 relative text-left">
      <div className="border-b border-slate-200/40 dark:border-slate-800/40 pb-6 flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-amber-400" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Other Concerns</h1>
          <p className="text-xs text-muted-light dark:text-muted-dark mt-1 font-medium">
            Customize target parameters, write wellness reflections, and audit daily actions.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Custom Notes compiler */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="bg-slate-900/20 border-slate-800/40">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-bold flex items-center space-x-2">
                <Clipboard className="w-5 h-5 text-amber-500" />
                <span>Custom Notes Logger</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Draft private logs detailing custom wellness points.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 pt-2 space-y-4">
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Log reflections or targets..."
                rows={6}
                className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-slate-850 text-xs font-semibold focus:outline-none focus:border-amber-500/50 text-white placeholder-slate-650 resize-none"
              />

              <button
                onClick={handleLogProgress}
                disabled={logging}
                className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition-all disabled:opacity-50"
              >
                {logging ? 'Saving Metrics...' : 'Save Notes Matrix'}
              </button>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT COLUMN: Custom Targets compiler */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="bg-slate-900/10 border-slate-800/40">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-bold flex items-center space-x-2">
                <Calendar className="w-5 h-5 text-amber-450" />
                <span>Custom Targets Checker</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 pt-0 space-y-4">
              <form onSubmit={handleAddGoal} className="flex space-x-2">
                <input
                  type="text"
                  required
                  value={newGoalText}
                  onChange={(e) => setNewGoalText(e.target.value)}
                  placeholder="Set custom task..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950/60 border border-slate-850 text-xs font-semibold focus:outline-none focus:border-amber-500/50 text-white"
                />
                <button
                  type="submit"
                  className="p-2.5 rounded-xl bg-amber-500 text-white hover:bg-amber-600 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>

              <div className="space-y-2 max-h-[200px] overflow-y-auto">
                {goalsList.map((g, idx) => (
                  <div 
                    key={idx} 
                    className="p-3.5 rounded-xl border border-slate-850 bg-slate-950/20 flex justify-between items-center space-x-3"
                  >
                    <span className="text-xs font-semibold text-slate-300">{g}</span>
                    <button
                      onClick={() => handleDeleteGoal(idx)}
                      className="text-slate-500 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
};

export default OtherConcerns;
