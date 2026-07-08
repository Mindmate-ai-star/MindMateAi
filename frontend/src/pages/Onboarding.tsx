import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Briefcase, 
  BookOpen, 
  Activity, 
  ShieldAlert, 
  HeartHandshake, 
  Moon, 
  TrendingUp, 
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { SplineScene as SplineRobot } from '../components/ui/splite';
import { Card, CardContent } from '../components/ui/card';
import { Spotlight } from '../components/ui/spotlight';

export const Onboarding: React.FC = () => {
  const navigate = useNavigate();

  const categories = [
    {
      id: 'career',
      title: 'Career & Job Stress',
      desc: 'Burnout tracking, workload management, and professional alignment plans.',
      icon: Briefcase,
      path: '/modules/career',
      color: 'rgba(99, 102, 241, 0.15)', // Indigo
    },
    {
      id: 'study',
      title: 'Study Pressure',
      desc: 'Academic stress mitigation, study tips, and custom Pomodoro timers.',
      icon: BookOpen,
      path: '/modules/study',
      color: 'rgba(168, 85, 247, 0.15)', // Purple
    },
    {
      id: 'fitness',
      title: 'Weight & Fitness',
      desc: 'Goal trackers, activity progress logging, and nutritional water checklists.',
      icon: Activity,
      path: '/modules/fitness',
      color: 'rgba(6, 182, 212, 0.15)', // Teal
    },
    {
      id: 'anxiety',
      title: 'Anxiety & Stress',
      desc: 'Guided box-breathing visuals, grounding techniques, and stress diaries.',
      icon: ShieldAlert,
      path: '/modules/anxiety',
      color: 'rgba(239, 68, 68, 0.12)', // Red/Amber
    },
    {
      id: 'relationships',
      title: 'Relationship Issues',
      desc: 'Interpersonal boundary builders, conversation guides, and empathy logs.',
      icon: HeartHandshake,
      path: '/modules/relationships',
      color: 'rgba(236, 72, 153, 0.15)', // Pink
    },
    {
      id: 'sleep',
      title: 'Sleep Problems',
      desc: 'Wind-down task lists, circadian sync tools, and rest logs.',
      icon: Moon,
      path: '/modules/sleep',
      color: 'rgba(59, 130, 246, 0.15)', // Blue
    },
    {
      id: 'productivity',
      title: 'Productivity Issues',
      desc: 'Blocker lists, weekly schedules, and daily focus score trackers.',
      icon: TrendingUp,
      path: '/modules/productivity',
      color: 'rgba(16, 185, 129, 0.15)', // Green
    },
    {
      id: 'other',
      title: 'Other Personal Concerns',
      desc: 'Generalized goal setting, tracking, and customized AI guidance.',
      icon: Sparkles,
      path: '/modules/other',
      color: 'rgba(251, 191, 36, 0.15)', // Yellow
    }
  ];

  const handleCategorySelect = (path: string) => {
    navigate(path);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col lg:flex-row overflow-hidden relative">
      {/* Background spotlights */}
      <div className="absolute inset-0 bg-glow-purple blur-3xl opacity-20 pointer-events-none" />
      <div className="absolute inset-0 grid-bg-dark opacity-10 pointer-events-none" />

      {/* LEFT COLUMN: Categories & Headings */}
      <div className="flex-1 overflow-y-auto px-6 py-12 lg:p-16 xl:p-20 z-10 flex flex-col justify-center max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-4 mb-10"
        >
          <div className="inline-flex items-center space-x-1 bg-accent/10 border border-accent/20 rounded-full px-3 py-1 text-[10px] text-accent font-extrabold uppercase tracking-widest">
            <span>Onboarding Portal</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
            How Can I Help You Today?
          </h1>
          <p className="text-sm text-slate-400 font-medium leading-relaxed max-w-lg">
            Choose the area where you need support and MindMate AI will create a personalized wellness journey for you.
          </p>
        </motion.div>

        {/* Categories Grid */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          {categories.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <div key={cat.id} className="relative group">
                <Card
                  onClick={() => handleCategorySelect(cat.path)}
                  className="cursor-pointer bg-slate-900/40 border-slate-800/80 hover:border-slate-700/80 transition-all h-full"
                >
                  <CardContent className="p-5 flex items-start space-x-4 h-full relative group">
                    <div className="p-3 rounded-xl bg-slate-850 border border-slate-800 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-primary group-hover:text-accent transition-colors" />
                    </div>
                    <div className="flex-1 space-y-1 pr-4">
                      <h3 className="font-bold text-sm text-white group-hover:text-primary transition-colors flex items-center">
                        <span>{cat.title}</span>
                      </h3>
                      <p className="text-[11px] text-slate-400 leading-relaxed font-medium">
                        {cat.desc}
                      </p>
                    </div>
                    <div className="absolute right-4 bottom-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <ChevronRight className="w-4 h-4 text-accent animate-pulse" />
                    </div>
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </motion.div>
      </div>

      {/* RIGHT COLUMN: 3D Robot Display */}
      <div className="hidden lg:flex flex-1 justify-center items-center relative border-l border-slate-900/80 bg-slate-950/40">
        <div className="absolute inset-0 bg-glow-blue blur-3xl opacity-30 pointer-events-none" />
        <div className="w-full h-full max-w-2xl flex flex-col items-center justify-center">
          {/* Headline over robot */}
          <div className="text-center mb-8 px-6">
            <span className="text-xs font-semibold tracking-wider text-accent block uppercase">Neural Core Online</span>
            <h2 className="text-xl font-bold mt-1 text-slate-200">Meet Your AI Wellness Assistant</h2>
          </div>

          <div className="w-full h-[550px] relative">
            <SplineRobot scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode" />
          </div>

          <div className="text-center px-8 max-w-sm">
            <p className="text-[11px] text-muted-dark leading-relaxed font-medium">
              Click and drag the robot above to adjust camera angle. The assistant tracks active selections to contextualize personalized report cards.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
