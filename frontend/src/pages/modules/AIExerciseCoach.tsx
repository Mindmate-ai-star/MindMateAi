import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, Play, Info, ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';

const exercises = [
  { id: 'pushups', name: 'Push-ups', difficulty: 'Medium', target: 'Chest, Triceps, Shoulders', desc: 'A classic bodyweight exercise for upper body strength.', tips: ['Go lower.', 'Straighten your back.', 'Fully extend your elbows.'] },
  { id: 'squats', name: 'Squats', difficulty: 'Medium', target: 'Quads, Glutes, Hamstrings', desc: 'Builds lower body strength and core stability.', tips: ['Knees should not cross toes.', 'Lower your hips more.', 'Keep your chest upright.'] },
  { id: 'lunges', name: 'Lunges', difficulty: 'Medium', target: 'Quads, Glutes', desc: 'Unilateral leg exercise for balance and strength.', tips: ['Keep your front knee at 90°.', 'Maintain balance.', 'Keep your torso upright.'] },
  { id: 'plank', name: 'Plank', difficulty: 'Hard', target: 'Core, Shoulders', desc: 'Static hold to build core endurance.', tips: ['Keep your back straight.', 'Raise your hips.', 'Lower your shoulders.'] },
  { id: 'jumping_jacks', name: 'Jumping Jacks', difficulty: 'Easy', target: 'Full Body, Cardio', desc: 'Cardiovascular exercise that works the whole body.', tips: ['Keep a steady pace', 'Extend arms fully'] },
  { id: 'bicep_curls', name: 'Bicep Curls', difficulty: 'Easy', target: 'Biceps', desc: 'Isolation exercise for the upper arm.', tips: ['Keep elbows tucked', 'Do not swing back'] }
];

export const AIExerciseCoach: React.FC = () => {
  const navigate = useNavigate();
  const [selectedExercise, setSelectedExercise] = useState(exercises[0]);

  return (
    <div className="space-y-8 z-10 relative text-left">
      <div className="flex items-center space-x-4 border-b border-slate-200/40 dark:border-slate-800/40 pb-6">
        <button 
          onClick={() => navigate('/dashboard')}
          className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-slate-300" />
        </button>
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/25 flex items-center justify-center">
            <Activity className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">AI Exercise Coach</h1>
            <p className="text-xs text-muted-light dark:text-muted-dark mt-1 font-medium">
              Real-time posture detection and rep counting using your camera.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Exercise Selection */}
        <div className="lg:col-span-4 space-y-4">
          <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-2">Select Exercise</h2>
          {exercises.map((ex) => (
            <div 
              key={ex.id}
              onClick={() => setSelectedExercise(ex)}
              className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 ${
                selectedExercise.id === ex.id 
                  ? 'bg-primary/20 border-primary/50 shadow-lg shadow-primary/10' 
                  : 'bg-slate-900/40 border-slate-800/80 hover:border-slate-700'
              }`}
            >
              <div className="flex justify-between items-center mb-1">
                <span className="font-bold text-white text-base">{ex.name}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded uppercase font-bold tracking-wider ${
                  ex.difficulty === 'Easy' ? 'bg-green-500/20 text-green-400' :
                  ex.difficulty === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-red-500/20 text-red-400'
                }`}>
                  {ex.difficulty}
                </span>
              </div>
              <span className="text-xs text-slate-400">{ex.target}</span>
            </div>
          ))}
        </div>

        {/* Right: Exercise Details & Start */}
        <div className="lg:col-span-8">
          <Card className="bg-slate-900/20 border-slate-800/40 h-full flex flex-col">
            <CardHeader className="pb-4 border-b border-slate-800/40">
              <CardTitle className="text-2xl font-extrabold flex items-center space-x-2">
                <span>{selectedExercise.name}</span>
              </CardTitle>
              <CardDescription className="text-sm text-slate-400 mt-2">
                {selectedExercise.desc}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6 flex-grow flex flex-col">
              
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                  <Info className="w-4 h-4 text-accent" />
                  <span>AI Coaching Points</span>
                </h3>
                <ul className="space-y-2 text-sm text-slate-300 ml-6 list-disc marker:text-primary">
                  {selectedExercise.tips.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>
              
              <div className="mt-auto pt-8 flex justify-center">
                <button
                  onClick={() => navigate(`/workout/${selectedExercise.id}`)}
                  className="px-8 py-4 w-full md:w-auto rounded-2xl bg-gradient-to-r from-primary to-accent hover:opacity-95 text-white font-extrabold text-lg shadow-xl shadow-primary/20 flex items-center justify-center space-x-3 transition-transform hover:-translate-y-1"
                >
                  <Play className="w-6 h-6 fill-white" />
                  <span>Start Workout</span>
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AIExerciseCoach;
