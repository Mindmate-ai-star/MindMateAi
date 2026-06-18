import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, Wind, AlertCircle, CheckCircle } from 'lucide-react';
import { api } from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';

export const AnxietyStress: React.FC = () => {
  // Breathing phases: 'Inhale' (4s), 'Hold' (4s), 'Exhale' (4s), 'Hold' (4s)
  const [breathPhase, setBreathPhase] = useState<'Inhale' | 'Hold (In)' | 'Exhale' | 'Hold (Out)' | 'Stopped'>('Stopped');
  const [secondsLeft, setSecondsLeft] = useState(4);
  const [cyclesCompleted, setCyclesCompleted] = useState(0);

  // Grounding technique checkoffs
  const [groundingCheck, setGroundingCheck] = useState({
    see: false, // 5 things you see
    touch: false, // 4 things you touch
    hear: false, // 3 things you hear
    smell: false, // 2 things you smell
    taste: false // 1 thing you taste
  });

  const [logging, setLogging] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (breathPhase !== 'Stopped') {
      interval = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            // transition to next phase
            setBreathPhase((current) => {
              switch (current) {
                case 'Inhale': return 'Hold (In)';
                case 'Hold (In)': return 'Exhale';
                case 'Exhale': return 'Hold (Out)';
                case 'Hold (Out)': 
                  setCyclesCompleted(c => c + 1);
                  return 'Inhale';
                default: return 'Stopped';
              }
            });
            return 4; // reset 4 second box counter
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [breathPhase]);

  const handleStartBreathing = () => {
    if (breathPhase === 'Stopped') {
      setBreathPhase('Inhale');
      setSecondsLeft(4);
      setCyclesCompleted(0);
    } else {
      setBreathPhase('Stopped');
    }
  };

  const handleLogBreathe = async () => {
    setLogging(true);
    try {
      await api.logModuleProgress('anxiety', {
        breathing_cycles: cyclesCompleted,
        grounding_completed: Object.values(groundingCheck).every(v => v),
        logged_date: new Date().toISOString()
      });
      alert("Stress variables logged!");
    } catch (err: any) {
      alert(err.message || "Failed to log progress.");
    } finally {
      setLogging(false);
    }
  };

  // Breathing circles expansion logic for Framer Motion
  const getCircleScale = () => {
    if (breathPhase === 'Inhale') return 1.4;
    if (breathPhase === 'Hold (In)') return 1.4;
    if (breathPhase === 'Exhale') return 0.95;
    if (breathPhase === 'Hold (Out)') return 0.95;
    return 1.0;
  };

  return (
    <div className="space-y-8 z-10 relative text-left">
      <div className="border-b border-slate-200/40 dark:border-slate-800/40 pb-6 flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/25 flex items-center justify-center">
          <ShieldAlert className="w-5 h-5 text-rose-400" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Anxiety & Stress</h1>
          <p className="text-xs text-muted-light dark:text-muted-dark mt-1 font-medium">
            Stabilize neural spikes, complete grounding check-offs, and run guided breathing.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Guided Box Breathing */}
        <div className="lg:col-span-6 space-y-6">
          <Card className="bg-slate-900/20 border-slate-800/40 text-center flex flex-col items-center">
            <CardHeader className="w-full">
              <CardTitle className="text-lg font-bold">Guided Box Breathing</CardTitle>
              <CardDescription className="text-xs">
                Inhale (4s) → Hold (4s) → Exhale (4s) → Hold (4s).
              </CardDescription>
            </CardHeader>
            <CardContent className="p-8 pt-0 flex flex-col items-center space-y-6">
              
              {/* Dynamic Breathing Circle */}
              <div className="w-52 h-52 flex items-center justify-center relative">
                <div className="absolute inset-0 bg-glow-purple blur-xl opacity-20 pointer-events-none" />
                
                <motion.div
                  animate={{ scale: getCircleScale() }}
                  transition={{ duration: 4, ease: "easeInOut" }}
                  className="w-32 h-32 rounded-full bg-gradient-to-tr from-rose-500/20 to-purple-500/30 border border-rose-500/30 flex items-center justify-center"
                >
                  <Wind className="w-10 h-10 text-rose-400 animate-pulse" />
                </motion.div>
                
                {/* State readout overlay */}
                <div className="absolute inset-0 flex flex-col items-center justify-center mt-24">
                  <span className="text-xs font-bold text-slate-350">{breathPhase}</span>
                  {breathPhase !== 'Stopped' && (
                    <span className="text-2xl font-extrabold text-white mt-1">{secondsLeft}s</span>
                  )}
                </div>
              </div>

              <button
                onClick={handleStartBreathing}
                className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center space-x-1.5 shadow-md shadow-rose-500/10"
              >
                <span>{breathPhase === 'Stopped' ? 'Start Breathing Loop' : 'Mute Breathing Loop'}</span>
              </button>

              <div className="text-[10px] text-muted-dark font-bold">
                Cycles completed: {cyclesCompleted}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT COLUMN: 5-4-3-2-1 Grounding exercises */}
        <div className="lg:col-span-6 space-y-6">
          <Card className="bg-slate-900/10 border-slate-800/40">
            <CardHeader className="pb-1">
              <CardTitle className="text-base font-bold">5-4-3-2-1 Cognitive Grounding</CardTitle>
              <CardDescription className="text-xs">
                Check off items to focus sensory details and mitigate panic indicators.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 pt-0 space-y-3">
              {/* Check 5 */}
              <div 
                onClick={() => setGroundingCheck(g => ({ ...g, see: !g.see }))}
                className="p-3 rounded-xl border border-slate-850 bg-slate-950/20 flex items-center space-x-3 cursor-pointer"
              >
                <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                  groundingCheck.see ? 'bg-rose-500 border-rose-500 text-white' : 'border-slate-600 text-transparent'
                }`}>
                  <CheckCircle className="w-3.5 h-3.5 fill-current" />
                </div>
                <span className="text-xs font-semibold text-slate-300">
                  Observe <span className="text-white font-extrabold">5 distinct visual objects</span> in your proximity.
                </span>
              </div>

              {/* Check 4 */}
              <div 
                onClick={() => setGroundingCheck(g => ({ ...g, touch: !g.touch }))}
                className="p-3 rounded-xl border border-slate-850 bg-slate-950/20 flex items-center space-x-3 cursor-pointer"
              >
                <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                  groundingCheck.touch ? 'bg-rose-500 border-rose-500 text-white' : 'border-slate-600 text-transparent'
                }`}>
                  <CheckCircle className="w-3.5 h-3.5 fill-current" />
                </div>
                <span className="text-xs font-semibold text-slate-300">
                  Touch <span className="text-white font-extrabold">4 distinct physical textures</span> (chair fabric, cold desk).
                </span>
              </div>

              {/* Check 3 */}
              <div 
                onClick={() => setGroundingCheck(g => ({ ...g, hear: !g.hear }))}
                className="p-3 rounded-xl border border-slate-850 bg-slate-950/20 flex items-center space-x-3 cursor-pointer"
              >
                <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                  groundingCheck.hear ? 'bg-rose-500 border-rose-500 text-white' : 'border-slate-600 text-transparent'
                }`}>
                  <CheckCircle className="w-3.5 h-3.5 fill-current" />
                </div>
                <span className="text-xs font-semibold text-slate-300">
                  Identify <span className="text-white font-extrabold">3 ambient audio sounds</span> (AC fan, distance car).
                </span>
              </div>

              {/* Check 2 */}
              <div 
                onClick={() => setGroundingCheck(g => ({ ...g, smell: !g.smell }))}
                className="p-3 rounded-xl border border-slate-850 bg-slate-950/20 flex items-center space-x-3 cursor-pointer"
              >
                <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                  groundingCheck.smell ? 'bg-rose-500 border-rose-500 text-white' : 'border-slate-600 text-transparent'
                }`}>
                  <CheckCircle className="w-3.5 h-3.5 fill-current" />
                </div>
                <span className="text-xs font-semibold text-slate-300">
                  Acknowledge <span className="text-white font-extrabold">2 distinct scents</span> near you.
                </span>
              </div>

              {/* Check 1 */}
              <div 
                onClick={() => setGroundingCheck(g => ({ ...g, taste: !g.taste }))}
                className="p-3 rounded-xl border border-slate-850 bg-slate-950/20 flex items-center space-x-3 cursor-pointer"
              >
                <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                  groundingCheck.taste ? 'bg-rose-500 border-rose-500 text-white' : 'border-slate-600 text-transparent'
                }`}>
                  <CheckCircle className="w-3.5 h-3.5 fill-current" />
                </div>
                <span className="text-xs font-semibold text-slate-300">
                  Focus on <span className="text-white font-extrabold">1 taste</span> (drink of water, coffee notes).
                </span>
              </div>

              <button
                onClick={handleLogBreathe}
                disabled={logging}
                className="w-full py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-rose-500/50 text-xs font-bold transition-all disabled:opacity-50 text-white mt-2"
              >
                {logging ? 'Saving progress...' : 'Save Stress Indicators'}
              </button>
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
};

export default AnxietyStress;
