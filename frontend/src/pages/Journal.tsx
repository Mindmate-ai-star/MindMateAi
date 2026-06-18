import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  BookOpen, 
  Smile, 
  Tag, 
  Send, 
  Activity, 
  Brain, 
  CheckCircle2, 
  Plus, 
  FileText,
  Calendar
} from 'lucide-react';
import { api } from '../services/api';
import type { JournalResponse } from '../services/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';

export const Journal: React.FC = () => {
  const [journals, setJournals] = useState<JournalResponse[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Form state
  const [text, setText] = useState('');
  const [category, setCategory] = useState('Anxiety & Stress');
  const [moodScore, setMoodScore] = useState(7);
  const [submitting, setSubmitting] = useState(false);
  
  // Selected journal details for modal or panel view
  const [selectedJournal, setSelectedJournal] = useState<JournalResponse | null>(null);

  const categories = [
    'Career & Job Stress',
    'Study Pressure',
    'Weight & Fitness',
    'Anxiety & Stress',
    'Relationship Issues',
    'Sleep Problems',
    'Productivity Issues',
    'Other Personal Concerns'
  ];

  const fetchJournals = async () => {
    try {
      const logs = await api.getJournals();
      setJournals(logs);
      if (logs.length > 0 && !selectedJournal) {
        setSelectedJournal(logs[0]); // select latest by default
      }
    } catch (err) {
      console.error("Failed to fetch journals:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJournals();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSubmitting(true);
    try {
      const newLog = await api.createJournal(text, category, moodScore);
      setJournals([newLog, ...journals]);
      setSelectedJournal(newLog);
      setText(''); // clear input
      setMoodScore(7); // reset
    } catch (err: any) {
      alert(err.message || 'Failed to submit journal.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 z-10 relative">
      {/* Page Header */}
      <div className="border-b border-slate-200/40 dark:border-slate-800/40 pb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Reflection Journal</h1>
          <p className="text-xs text-muted-light dark:text-muted-dark mt-1 font-medium">
            Record logs, analyze stressors, and review instant AI coaching diagnostics.
          </p>
        </div>
      </div>

      {/* Grid Layout: Left is Entry Writer, Right is AI Feedback & History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT: Journal Writer Form (takes 5/12 space) */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="bg-slate-900/20 border-slate-800/40">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-extrabold flex items-center space-x-2">
                <BookOpen className="w-5 h-5 text-primary" />
                <span>Write Today's Entry</span>
              </CardTitle>
              <CardDescription className="text-xs">
                What happened today? List thoughts, conflicts, stress points, or accomplishments.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 pt-2">
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Category selector */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 flex items-center space-x-1.5">
                    <Tag className="w-3.5 h-3.5 text-slate-400" />
                    <span>Wellness Category</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/60 border border-slate-850 text-xs font-semibold focus:outline-none focus:border-primary/50 text-white"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat} className="bg-slate-950 text-white">
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Initial Mood score */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-slate-300">
                    <span className="flex items-center space-x-1.5">
                      <Smile className="w-3.5 h-3.5 text-slate-400" />
                      <span>Initial Mood Score</span>
                    </span>
                    <span className="text-primary font-bold">{moodScore}/10</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={moodScore}
                    onChange={(e) => setMoodScore(Number(e.target.value))}
                    className="w-full accent-primary bg-slate-950 h-1.5 rounded-lg outline-none cursor-pointer"
                  />
                  <div className="flex justify-between text-[9px] text-muted-dark font-bold px-1">
                    <span>1 (Struggling)</span>
                    <span>5 (Neutral)</span>
                    <span>10 (Wonderful)</span>
                  </div>
                </div>

                {/* Journal Textarea */}
                <div className="space-y-1.5">
                  <textarea
                    required
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Describe your thoughts in detail..."
                    rows={8}
                    className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-slate-850 text-sm font-medium text-white placeholder-slate-600 focus:outline-none focus:border-primary/50 transition-colors resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting || !text.trim()}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-primary to-accent hover:opacity-95 text-xs font-bold shadow-md shadow-primary/15 flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
                >
                  {submitting ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Submit & Analyze Entry</span>
                    </>
                  )}
                </button>
              </form>
            </CardContent>
          </Card>

          {/* Historical Logs List */}
          <Card className="bg-slate-900/10 border-slate-800/40">
            <CardHeader className="pb-1">
              <CardTitle className="text-base font-extrabold">Journal Archive</CardTitle>
            </CardHeader>
            <CardContent className="p-6 pt-0 max-h-[300px] overflow-y-auto space-y-2.5">
              {loading ? (
                <p className="text-center text-xs text-muted-dark animate-pulse py-4">Syncing logs...</p>
              ) : journals.length > 0 ? (
                journals.map((j) => {
                  const isSelected = selectedJournal?.id === j.id;
                  return (
                    <div
                      key={j.id}
                      onClick={() => setSelectedJournal(j)}
                      className={`p-3.5 rounded-xl border cursor-pointer text-left transition-all ${
                        isSelected 
                          ? 'border-primary bg-primary/5 dark:bg-primary/5 shadow-sm' 
                          : 'border-slate-850 bg-slate-950/20 hover:border-slate-700/50'
                      }`}
                    >
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-white truncate max-w-[150px]">{j.category}</span>
                        <span className="text-[10px] text-muted-dark font-medium">
                          {new Date(j.date).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-1 mt-1">"{j.text}"</p>
                    </div>
                  );
                })
              ) : (
                <p className="text-center text-xs text-muted-dark py-6">Your archive is empty. Write your first log!</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* RIGHT: AI Analysis Panel (takes 7/12 space) */}
        <div className="lg:col-span-7 space-y-6">
          {selectedJournal ? (
            <motion.div
              key={selectedJournal.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="space-y-6"
            >
              {/* Main Analysis Card */}
              <Card className="bg-slate-900/20 border-slate-800/40">
                <CardHeader>
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div>
                      <span className="text-xs text-accent font-extrabold uppercase tracking-wide">AI Reflection Engine</span>
                      <CardTitle className="text-lg font-extrabold mt-0.5">Emotional Matrix Diagnostic</CardTitle>
                    </div>
                    <div className="flex items-center space-x-2 text-[10px] font-bold text-slate-400">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{new Date(selectedJournal.date).toLocaleString()}</span>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="p-6 pt-0 space-y-6">
                  {/* Score Grid Indicators */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-850 text-center space-y-1">
                      <span className="text-[9px] text-muted-dark font-bold uppercase tracking-wider block">Wellness Index</span>
                      <span className="text-xl font-extrabold text-primary">{selectedJournal.wellness_score}%</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-850 text-center space-y-1">
                      <span className="text-[9px] text-muted-dark font-bold uppercase tracking-wider block">Stress Index</span>
                      <span className="text-xl font-extrabold text-accent">{selectedJournal.stress_level}/10</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-850 text-center space-y-1">
                      <span className="text-[9px] text-muted-dark font-bold uppercase tracking-wider block">Anxiety Level</span>
                      <span className="text-xl font-extrabold text-tealAccent">{selectedJournal.anxiety_level}/10</span>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-850 text-center space-y-1">
                      <span className="text-[9px] text-muted-dark font-bold uppercase tracking-wider block">Burnout Risk</span>
                      <span className={`text-xl font-extrabold ${selectedJournal.burnout_risk > 6 ? 'text-red-400' : 'text-slate-200'}`}>
                        {selectedJournal.burnout_risk}/10
                      </span>
                    </div>
                  </div>

                  {/* Deep Analysis */}
                  <div className="space-y-2 text-left">
                    <span className="text-xs font-extrabold text-primary flex items-center space-x-1.5 uppercase tracking-wider">
                      <Brain className="w-4 h-4" />
                      <span>Emotional Semantic Analysis</span>
                    </span>
                    <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/20 text-xs font-semibold leading-relaxed text-slate-300">
                      {selectedJournal.emotional_analysis || "Core variables processing..."}
                    </div>
                  </div>

                  {/* Personalized Advice */}
                  <div className="space-y-2 text-left">
                    <span className="text-xs font-extrabold text-accent flex items-center space-x-1.5 uppercase tracking-wider">
                      <Activity className="w-4 h-4" />
                      <span>Therapeutic Advice</span>
                    </span>
                    <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/20 text-xs font-semibold leading-relaxed text-slate-300">
                      {selectedJournal.personalized_advice || "Extracting coping mechanisms..."}
                    </div>
                  </div>

                  {/* Actionable Plan */}
                  <div className="space-y-3 text-left">
                    <span className="text-xs font-extrabold text-tealAccent flex items-center space-x-1.5 uppercase tracking-wider">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Actionable Steps Today</span>
                    </span>
                    <div className="space-y-2">
                      {selectedJournal.improvement_plan && selectedJournal.improvement_plan.length > 0 ? (
                        selectedJournal.improvement_plan.map((step, index) => (
                          <div key={index} className="flex items-start space-x-3 p-3.5 rounded-xl border border-slate-850 bg-slate-950/40">
                            <span className="w-5 h-5 rounded-full bg-tealAccent/10 border border-tealAccent/20 flex items-center justify-center text-[10px] font-bold text-tealAccent shrink-0 mt-0.5">
                              {index + 1}
                            </span>
                            <p className="text-xs font-semibold text-slate-200 leading-relaxed">{step}</p>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-muted-dark">No specific actions compiled.</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* original diary transcript wrapper */}
              <Card className="bg-slate-900/10 border-slate-800/60">
                <CardContent className="p-6 text-left space-y-2">
                  <span className="text-xs text-muted-dark font-bold uppercase tracking-wider block">Your Journal Log</span>
                  <p className="text-xs font-semibold text-slate-300 italic whitespace-pre-wrap leading-relaxed">
                    "{selectedJournal.text}"
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <Card className="bg-slate-900/20 border-slate-800/40 h-full flex items-center justify-center p-12 text-center">
              <div className="max-w-xs space-y-3">
                <FileText className="w-12 h-12 text-slate-600 mx-auto animate-pulse" />
                <h3 className="font-bold text-slate-300">Select an entry</h3>
                <p className="text-xs text-muted-dark leading-relaxed font-semibold">
                  Select a past log from the archive list to view immediate AI metrics, or compose a new journal reflection today.
                </p>
              </div>
            </Card>
          )}
        </div>

      </div>
    </div>
  );
};

export default Journal;
