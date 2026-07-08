import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGoogleOneTapLogin } from '@react-oauth/google';
import { api } from '../services/api';
import { 
  Heart, BookOpen, 
  Brain, 
  Target, 
  LineChart, 
  Sparkles, 
  Compass, 
  ArrowRight,
  TrendingUp,
  Activity,
  Smile,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';

export const Landing: React.FC = () => {
  const navigate = useNavigate();

  // Try Auto-Login with Google One Tap
  useGoogleOneTapLogin({
    onSuccess: async (credentialResponse) => {
      try {
        if (credentialResponse.credential) {
          const res = await api.googleAuth(credentialResponse.credential);
          localStorage.setItem('mindmate_token', res.access_token);
          navigate('/dashboard');
        }
      } catch (e) {
        console.error('Google auto login failed:', e);
      }
    },
    onError: () => {
      console.log('Google One Tap error or closed');
    },
    auto_select: true // attempts automatic selection if possible
  });

  const handleGetStarted = () => {
    const token = localStorage.getItem('mindmate_token');
    if (token) {
      navigate('/onboarding');
    } else {
      navigate('/register');
    }
  };

  const navLinks = [
    { name: 'Features', href: '#features' },
    { name: 'How It Works', href: '#how-it-works' },
    { name: 'Dashboard', href: '/dashboard' },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans overflow-x-hidden">
      {/* Background gradients */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(99,102,241,0.12),transparent_40%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_60%,rgba(168,85,247,0.1),transparent_45%)]" />
      <div className="absolute inset-0 grid-bg-dark opacity-10 pointer-events-none" />

      {/* STICKY NAVBAR */}
      <nav className="fixed top-0 inset-x-0 h-16 glass-nav z-50 px-6 flex items-center justify-between">
        <div className="flex items-center space-x-2 cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-accent flex items-center justify-center font-extrabold shadow-md">
            M
          </div>
          <span className="font-extrabold text-lg bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            MindMate AI
          </span>
        </div>

        {/* Links */}
        <div className="hidden md:flex items-center space-x-8">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="text-sm font-medium text-slate-300 hover:text-white transition-colors duration-200"
            >
              {link.name}
            </a>
          ))}
        </div>

        <div className="flex items-center space-x-4">
          <button 
            onClick={() => navigate('/login')}
            className="text-sm font-semibold text-slate-300 hover:text-white transition-colors"
          >
            Log In
          </button>
          <button
            onClick={handleGetStarted}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-primary to-accent text-sm font-bold shadow-lg shadow-primary/20 hover:shadow-accent/30 hover:-translate-y-0.5 transition-all duration-300"
          >
            Get Started
          </button>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="relative pt-32 pb-20 px-6 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* Left column */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-6 text-left"
        >
          <div className="inline-flex items-center space-x-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5 text-xs text-primary font-bold tracking-wide">
            <Sparkles className="w-3.5 h-3.5 mr-1" />
            <span>The Future of Personal Emotional Wellness</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-none font-sans">
            Your Personal <br />
            <span className="bg-gradient-to-r from-primary via-accent to-tealAccent bg-clip-text text-transparent">
              AI Wellness Companion
            </span>
          </h1>

          <p className="text-lg text-slate-400 font-medium leading-relaxed max-w-lg">
            Track your emotions, overcome stress, improve productivity, achieve personal goals, and receive personalized AI-powered guidance.
          </p>

          <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4 pt-4">
            <button
              onClick={handleGetStarted}
              className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-primary to-accent text-base font-bold shadow-lg shadow-primary/25 hover:shadow-accent/40 flex items-center justify-center space-x-2 hover:-translate-y-0.5 transition-all duration-300"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-5 h-5" />
            </button>
            <a
              href="#how-it-works"
              className="px-6 py-3.5 rounded-xl border border-slate-700/60 hover:bg-slate-900/60 hover:border-slate-600/80 text-base font-bold flex items-center justify-center transition-all"
            >
              Learn More
            </a>
          </div>
        </motion.div>

        {/* Right column: premium glowing graphics */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1 }}
          className="relative flex justify-center items-center h-[400px] lg:h-[500px]"
        >
          {/* Main graphic container */}
          <div className="relative w-80 h-80 sm:w-96 sm:h-96 rounded-full bg-gradient-to-tr from-primary/30 to-accent/30 flex items-center justify-center border border-white/5 animate-floating">
            <div className="absolute inset-0 bg-glow-purple blur-2xl opacity-40 animate-pulse-glow" />
            <div className="w-[85%] h-[85%] rounded-full bg-slate-950 flex flex-col items-center justify-center border border-slate-800 shadow-inner">
              <Brain className="w-16 h-16 text-primary animate-pulse" />
              <div className="mt-4 text-center">
                <span className="text-sm font-semibold tracking-wider text-accent block">Cognitive Harmony</span>
                <span className="text-[10px] text-muted-dark font-medium mt-0.5 block">AI Neural Diagnostic Active</span>
              </div>
            </div>

            {/* Floating visual items */}
            <div className="absolute -top-4 -right-2 glass-card p-4 rounded-xl border border-slate-700/40 flex items-center space-x-3 shadow-2xl backdrop-blur-md animate-floating-fast">
              <Smile className="w-5 h-5 text-green-400" />
              <div>
                <span className="text-xs text-muted-dark block">Current Mood</span>
                <span className="text-xs font-bold text-white">Balanced (8.5)</span>
              </div>
            </div>

            <div className="absolute bottom-6 -left-12 glass-card p-4 rounded-xl border border-slate-700/40 flex items-center space-x-3 shadow-2xl backdrop-blur-md animate-floating-slow">
              <Activity className="w-5 h-5 text-tealAccent" />
              <div>
                <span className="text-xs text-muted-dark block">Stress Level</span>
                <span className="text-xs font-bold text-white">Low Risk</span>
              </div>
            </div>

            <div className="absolute top-1/2 -right-16 glass-card p-3 rounded-xl border border-slate-700/40 flex items-center justify-center shadow-2xl backdrop-blur-md">
              <TrendingUp className="w-5 h-5 text-accent animate-bounce" />
            </div>
          </div>
        </motion.div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="py-24 px-6 border-t border-slate-900 bg-slate-950 relative">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center space-y-4 max-w-2xl mx-auto">
            <span className="text-xs text-primary font-bold tracking-widest uppercase">Comprehensive Toolkit</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Designed to help you navigate your emotional universe
            </h2>
            <p className="text-sm text-slate-400 font-medium">
              We focus on continuous wellness loops—not just instant text input answers. Discover tools that align with your unique context.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feat, index) => {
              const Icon = feat.icon;
              return (
                <Card 
                  key={index}
                  className="bg-slate-900/40 border-slate-800/60 flex flex-col justify-between"
                >
                  <CardContent className="p-6 space-y-4">
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-tr from-primary/20 to-accent/20 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="font-bold text-lg text-white">{feat.title}</h3>
                      <p className="text-xs text-slate-400 font-medium leading-relaxed">{feat.desc}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section id="how-it-works" className="py-24 px-6 bg-slate-950 relative border-t border-slate-900">
        <div className="max-w-5xl mx-auto space-y-16">
          <div className="text-center space-y-4">
            <span className="text-xs text-accent font-bold tracking-widest uppercase">Methodology</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold">How MindMate AI Works</h2>
            <p className="text-sm text-slate-400 font-medium max-w-lg mx-auto">
              A structured cognitive journey designed by psychology and product design experts.
            </p>
          </div>

          {/* Timeline */}
          <div className="relative border-l-2 border-slate-800/80 ml-4 md:ml-0 md:border-l-0 md:grid md:grid-cols-5 md:gap-4 md:text-center">
            {steps.map((step, index) => {
              return (
                <div key={index} className="relative pl-8 pb-10 md:pl-0 md:pb-0 group">
                  {/* Step counter node */}
                  <div className="absolute -left-[13px] top-0 md:relative md:left-0 md:mx-auto w-6 h-6 rounded-full bg-slate-950 border-2 border-primary flex items-center justify-center font-bold text-xs text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-md">
                    {index + 1}
                  </div>
                  <div className="mt-2 space-y-1">
                    <h4 className="font-bold text-sm text-white md:mt-4">{step.title}</h4>
                    <p className="text-xs text-slate-400 font-medium leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="flex justify-center pt-6">
            <button
              onClick={handleGetStarted}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-primary to-accent font-bold shadow-lg shadow-primary/20 flex items-center space-x-2"
            >
              <span>Begin Your Journey</span>
              <ArrowRight className="w-4 h-4 animate-ping" />
            </button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-12 px-6 border-t border-slate-900 bg-slate-950/80 text-center text-xs text-slate-500 font-medium">
        <div className="flex justify-center items-center space-x-4 mb-4">
          <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
          <span>•</span>
          <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
          <span>•</span>
          <span className="hover:text-slate-400 cursor-pointer">Support</span>
        </div>
        <p>© 2026 MindMate AI Inc. All rights reserved. Designed to nurture human-centered cognitive growth.</p>
      </footer>
    </div>
  );
};

const features = [
  {
    title: 'Mood Tracking',
    desc: 'Deep analytical log grids measuring stress triggers and baseline mood fluctuations daily.',
    icon: Smile,
  },
  {
    title: 'Daily Journaling',
    desc: 'Express thoughts, issues, and wins. Our AI reads contextual semantics without storing chat logs.',
    icon: BookOpen,
  },
  {
    title: 'Career Guidance',
    desc: 'Workload checklist templates and emotional burnout scales indicating mental career flags.',
    icon: UserCheck,
  },
  {
    title: 'Stress Analysis',
    desc: 'Scikit-Learn multivariate correlation charts pointing out connection spikes between anxiety levels and stressors.',
    icon: Brain,
  },
  {
    title: 'Goal Tracking',
    desc: 'Structured dashboard widget circles illustrating micro-milestone completions.',
    icon: Target,
  },
  {
    title: 'Fitness Planning',
    desc: 'Caloric levels, steps trackers, and workout generators logging dynamic metrics in SQLite.',
    icon: Activity,
  },
  {
    title: 'Wellness Reports',
    desc: 'Aggregate analytics summaries calculating weekly scores and predicting regression trajectories.',
    icon: LineChart,
  },
  {
    title: 'AI Recommendations',
    desc: 'Contextual priority cards suggesting box breathing sessions, wind-down tasks, and cognitive breaks.',
    icon: Sparkles,
  }
];

const steps = [
  {
    title: 'Choose Concern',
    desc: 'Select from 8 categories on onboarding (career, anxiety, relationships).',
  },
  {
    title: 'Share Thoughts',
    desc: 'Write logs or enter daily scores indicating current situations.',
  },
  {
    title: 'AI Analysis',
    desc: 'FastAPI computes mental indicators using NLP models.',
  },
  {
    title: 'Personalized Guidance',
    desc: 'Access dedicated category modules designed for targeted help.',
  },
  {
    title: 'Track Progress',
    desc: 'Observe trends, regression forecasts, and achieve goals over time.',
  }
];

export default Landing;
