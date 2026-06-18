import React, { useState, useEffect, useRef } from 'react';
import { Moon, Play, Square, CheckSquare, Sparkles, Sliders } from 'lucide-react';
import { api } from '../../services/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';

export const SleepProblems: React.FC = () => {
  const [sleepHours, setSleepHours] = useState(7.5);
  const [sleepQuality, setSleepQuality] = useState(7);
  const [windDownTasks, setWindDownTasks] = useState([
    { id: 1, text: 'Embargo digital screens (phone/laptop/TV) 45 min before sleep', done: false },
    { id: 2, text: 'Limit hydration intake after 8:30 PM to avoid waking up', done: false },
    { id: 3, text: 'Do 3 minutes of deep muscle relaxation stretch', done: false },
    { id: 4, text: 'Ensure bedroom is dark, cool, and silent', done: false }
  ]);
  const [logging, setLogging] = useState(false);

  // Web Audio White Noise Generator state
  const [audioActive, setAudioActive] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const noiseNodeRef = useRef<AudioNode | null>(null);

  const handleToggleTask = (id: number) => {
    setWindDownTasks(windDownTasks.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const handleLogSleep = async () => {
    setLogging(true);
    try {
      const activeRoutineRate = Math.round((windDownTasks.filter(t => t.done).length / windDownTasks.length) * 100);
      await api.logModuleProgress('sleep', {
        sleep_hours: sleepHours,
        sleep_quality: sleepQuality,
        winddown_rate: activeRoutineRate,
        logged_date: new Date().toISOString()
      });
      alert("Sleep parameters saved successfully!");
    } catch (err: any) {
      alert(err.message || "Failed to log progress.");
    } finally {
      setLogging(false);
    }
  };

  // PROGRAMMATIC WHITE NOISE SYNTHESIZER
  const toggleAmbientAudio = () => {
    if (audioActive) {
      // stop audio
      if (noiseNodeRef.current) {
        noiseNodeRef.current.disconnect();
        noiseNodeRef.current = null;
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
      setAudioActive(false);
    } else {
      // play custom synthesis
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioContextClass();
        audioContextRef.current = ctx;

        // Generate Pink Noise (softer than White Noise, great for sleeping)
        const bufferSize = 2 * ctx.sampleRate;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);

        let b0, b1, b2, b3, b4, b5, b6;
        b0 = b1 = b2 = b3 = b4 = b5 = b6 = 0.0;

        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
          output[i] *= 0.11; // volume scale
          b6 = white * 0.115926;
        }

        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        // Lowpass filter to emulate ocean waves
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(400, ctx.currentTime);

        // Slow wave modulator
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.frequency.value = 0.08; // 12 seconds per wave period
        gainNode.gain.value = 150; // frequency swing

        osc.connect(gainNode);
        gainNode.connect(filter.frequency);
        
        whiteNoise.connect(filter);
        filter.connect(ctx.destination);

        osc.start();
        whiteNoise.start();

        noiseNodeRef.current = whiteNoise;
        setAudioActive(true);
      } catch (err) {
        console.error("Web Audio synthesis failed:", err);
      }
    }
  };

  useEffect(() => {
    return () => {
      // clean up audio on unmount
      if (noiseNodeRef.current) noiseNodeRef.current.disconnect();
      if (audioContextRef.current) audioContextRef.current.close();
    };
  }, []);

  return (
    <div className="space-y-8 z-10 relative text-left">
      <div className="border-b border-slate-200/40 dark:border-slate-800/40 pb-6 flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/25 flex items-center justify-center">
          <Moon className="w-5 h-5 text-blue-400" />
        </div>
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Sleep Recovery</h1>
          <p className="text-xs text-muted-light dark:text-muted-dark mt-1 font-medium">
            Align circadian clocks, log sleep values, and trigger ambient wave white noise.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Sleep log sliders & Ambient audio */}
        <div className="lg:col-span-6 space-y-6">
          <Card className="bg-slate-900/20 border-slate-800/40">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-bold">Sleep Logger</CardTitle>
              <CardDescription className="text-xs">
                Log duration and rating parameters below.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 pt-2 space-y-5">
              {/* Slider 1 */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-350">Sleep Duration:</span>
                  <span className="text-blue-400 font-bold">{sleepHours} hours</span>
                </div>
                <input
                  type="range" min="4" max="12" step="0.5" value={sleepHours}
                  onChange={(e) => setSleepHours(Number(e.target.value))}
                  className="w-full accent-blue-500 bg-slate-950 h-1.5 rounded-lg cursor-pointer"
                />
              </div>

              {/* Slider 2 */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-350">Sleep Quality:</span>
                  <span className="text-blue-400 font-bold">{sleepQuality}/10</span>
                </div>
                <input
                  type="range" min="1" max="10" value={sleepQuality}
                  onChange={(e) => setSleepQuality(Number(e.target.value))}
                  className="w-full accent-blue-500 bg-slate-950 h-1.5 rounded-lg cursor-pointer"
                />
              </div>

              <button
                onClick={handleLogSleep}
                disabled={logging}
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-750 text-white font-bold text-xs transition-all disabled:opacity-50 mt-2"
              >
                {logging ? 'Saving Sleep Variables...' : 'Save Sleep Parameters'}
              </button>
            </CardContent>
          </Card>

          {/* Ambient Wave Synthesizer */}
          <Card className="bg-slate-900/20 border-slate-800/40 text-center flex flex-col items-center">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-bold">Cognitive Wind-Down Sounds</CardTitle>
              <CardDescription className="text-xs">
                Play low-frequency ocean waves programmatically synthesized to relax neural load.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 pt-2 flex flex-col items-center space-y-4">
              <button
                onClick={toggleAmbientAudio}
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
                  audioActive ? 'bg-amber-500 text-white animate-pulse' : 'bg-blue-500 text-white'
                }`}
              >
                {audioActive ? <Square className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-1" />}
              </button>
              <span className="text-xs font-bold text-slate-300">
                {audioActive ? 'Ocean Waves Audio Active' : 'Sound Synthesizer Idle'}
              </span>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT COLUMN: Wind-down checklist */}
        <div className="lg:col-span-6 space-y-6">
          <Card className="bg-slate-900/10 border-slate-800/40">
            <CardHeader className="pb-1">
              <CardTitle className="text-base font-bold">Circadian Wind-Down Checklist</CardTitle>
            </CardHeader>
            <CardContent className="p-6 pt-0 space-y-3">
              {windDownTasks.map(task => (
                <div
                  key={task.id}
                  onClick={() => handleToggleTask(task.id)}
                  className="p-3.5 rounded-xl border border-slate-850 bg-slate-950/20 hover:border-slate-800 flex items-center space-x-3 cursor-pointer transition-colors"
                >
                  <CheckSquare className={`w-4 h-4 shrink-0 transition-colors ${task.done ? 'text-blue-400 fill-blue-400/10' : 'text-slate-600'}`} />
                  <span className={`text-xs font-semibold ${task.done ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                    {task.text}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="bg-slate-900/10 border-slate-800/60 flex items-start space-x-3.5 p-5">
            <Sparkles className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-left">
              <h4 className="text-xs font-bold text-white">Sleep Consistency Tip</h4>
              <p className="text-[11px] text-slate-400 font-semibold leading-relaxed">
                Consistency is more critical than raw sleep quantity. Waking up at the exact same hour every morning, regardless of bedtime, sets your circadian rhythm and stabilizes daily hormonal spikes.
              </p>
            </div>
          </Card>
        </div>

      </div>
    </div>
  );
};

export default SleepProblems;
