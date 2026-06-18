import React, { useState } from 'react';
import { HeartHandshake, FileText, Send, Sparkles, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';

export const Relationships: React.FC = () => {
  const [conflictText, setConflictText] = useState('');
  const [personInvolved, setPersonInvolved] = useState('Partner');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);

  const handleLogConflict = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!conflictText.trim()) return;
    setAnalyzing(true);
    setAnalysisResult(null);

    try {
      // Save conflict log into progress DB
      await api.logModuleProgress('relationship', {
        person: personInvolved,
        log: conflictText,
        logged_date: new Date().toISOString()
      });
      
      // Basic local empathy calculation
      setTimeout(() => {
        const textLower = conflictText.toLowerCase();
        let result = "";
        if (textLower.includes("you always") || textLower.includes("you never")) {
          result = "Warning: Accusatory triggers identified. Generalizations like 'always' or 'never' prompt immediate defensive responses. Try reframing into specific incidents and express how it made you feel (e.g. 'I felt unheard when X happened').";
        } else if (textLower.includes("i feel") || textLower.includes("i think")) {
          result = "Empathy Score: Optimal. You are phrasing interactions around personal perspectives using 'I' statements. This reduces conflict friction and prompts active listening.";
        } else {
          result = "Reframing Advice: Ensure your boundary parameters are clearly stated. Focus on the core objective issue rather than personal critiques, and suggest a cooperative next step.";
        }
        setAnalysisResult(result);
        setAnalyzing(false);
      }, 1200);

    } catch (err: any) {
      alert(err.message || "Failed to save conflict log.");
      setAnalyzing(false);
    }
  };

  const entities = ['Partner', 'Family Member', 'Friend', 'Manager / Coworker', 'Other'];

  return (
    <div className="space-y-8 z-10 relative text-left">
      <div className="border-b border-slate-200/40 dark:border-slate-800/40 pb-6 flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-pink-500/10 border border-pink-500/25 flex items-center justify-center">
          <HeartHandshake className="w-5 h-5 text-pink-400" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Relationship Issues</h1>
          <p className="text-xs text-muted-light dark:text-muted-dark mt-1 font-medium">
            Improve interpersonal dialogues, audit boundaries, and parse dialogue empathy.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Dialogue Input form */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="bg-slate-900/20 border-slate-800/40">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-bold">Dialogue Conflict Analyzer</CardTitle>
              <CardDescription className="text-xs">
                Write down what was said during a friction point.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 pt-2">
              <form onSubmit={handleLogConflict} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-350">Person Involved</label>
                  <select
                    value={personInvolved}
                    onChange={(e) => setPersonInvolved(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/60 border border-slate-850 text-xs font-semibold focus:outline-none focus:border-pink-500/50 text-white"
                  >
                    {entities.map(ent => (
                      <option key={ent} value={ent} className="bg-slate-950 text-white">{ent}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-350">Conflict Log / Dialogue Transcript</label>
                  <textarea
                    required
                    value={conflictText}
                    onChange={(e) => setConflictText(e.target.value)}
                    placeholder="Describe the dialogue or friction point in detail..."
                    rows={6}
                    className="w-full px-4 py-3 rounded-xl bg-slate-950/60 border border-slate-850 text-xs font-semibold focus:outline-none focus:border-pink-500/50 text-white placeholder-slate-650 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={analyzing || !conflictText.trim()}
                  className="w-full py-2.5 rounded-xl bg-pink-600 hover:bg-pink-700 text-white font-bold text-xs flex items-center justify-center space-x-1.5 shadow-md shadow-pink-500/10"
                >
                  {analyzing ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Log Conflict & Run Analysis</span>
                    </>
                  )}
                </button>
              </form>
            </CardContent>
          </Card>

          {/* AI Analysis response panel */}
          {analysisResult && (
            <Card className="bg-slate-900/20 border-slate-800/40 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-glow-purple blur-3xl opacity-20 pointer-events-none" />
              <CardContent className="p-6 space-y-3">
                <div className="flex items-center space-x-2 text-pink-400">
                  <Sparkles className="w-4 h-4 animate-pulse" />
                  <span className="text-xs font-bold uppercase tracking-wider">AI Dialogue Diagnostic</span>
                </div>
                <p className="text-xs font-semibold text-slate-200 leading-relaxed">
                  {analysisResult}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* RIGHT COLUMN: Empathy Checklist */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="bg-slate-900/10 border-slate-800/40">
            <CardHeader className="pb-1">
              <CardTitle className="text-base font-bold">Interpersonal Empathy Guides</CardTitle>
            </CardHeader>
            <CardContent className="p-6 pt-0 space-y-4">
              <div className="flex items-start space-x-3 text-left">
                <AlertCircle className="w-5 h-5 text-pink-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h5 className="text-xs font-bold text-white">Avoid Generalizations</h5>
                  <p className="text-[11px] text-slate-400 leading-relaxed font-semibold">
                    Never use sweeping terms like "you always ignore my calls". Specify a concrete event: "I felt concerned when I didn't receive a call back yesterday".
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3 text-left border-t border-slate-850 pt-4">
                <FileText className="w-5 h-5 text-pink-450 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h5 className="text-xs font-bold text-white">The 24-Hour Buffer</h5>
                  <p className="text-[11px] text-slate-400 leading-relaxed font-semibold">
                    If anger triggers are high, delay discussions by 24 hours. Inform the partner: "I want to solve this together, but I need time to calm down first".
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
};

export default Relationships;
