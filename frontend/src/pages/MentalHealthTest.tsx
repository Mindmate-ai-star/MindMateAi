import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ClipboardList, 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle,
  AlertTriangle,
  Activity
} from 'lucide-react';
import { Card, CardContent } from '../components/ui/card';
import { api } from '../services/api';

const questions = [
  {
    id: 'q1',
    category: 'stress',
    text: "In the last month, how often have you felt that you were unable to control the important things in your life?",
    options: [
      { text: "Never", score: 0 },
      { text: "Almost Never", score: 1 },
      { text: "Sometimes", score: 2 },
      { text: "Fairly Often", score: 3 },
      { text: "Very Often", score: 4 }
    ]
  },
  {
    id: 'q2',
    category: 'stress',
    text: "In the last month, how often have you felt difficulties were piling up so high that you could not overcome them?",
    options: [
      { text: "Never", score: 0 },
      { text: "Almost Never", score: 1 },
      { text: "Sometimes", score: 2 },
      { text: "Fairly Often", score: 3 },
      { text: "Very Often", score: 4 }
    ]
  },
  {
    id: 'q3',
    category: 'anxiety',
    text: "Over the last 2 weeks, how often have you been bothered by feeling nervous, anxious or on edge?",
    options: [
      { text: "Not at all", score: 0 },
      { text: "Several days", score: 1 },
      { text: "More than half the days", score: 2 },
      { text: "Nearly every day", score: 3 }
    ]
  },
  {
    id: 'q4',
    category: 'anxiety',
    text: "Over the last 2 weeks, how often have you been bothered by not being able to stop or control worrying?",
    options: [
      { text: "Not at all", score: 0 },
      { text: "Several days", score: 1 },
      { text: "More than half the days", score: 2 },
      { text: "Nearly every day", score: 3 }
    ]
  },
  {
    id: 'q5',
    category: 'depression',
    text: "Over the last 2 weeks, how often have you been bothered by having little interest or pleasure in doing things?",
    options: [
      { text: "Not at all", score: 0 },
      { text: "Several days", score: 1 },
      { text: "More than half the days", score: 2 },
      { text: "Nearly every day", score: 3 }
    ]
  },
  {
    id: 'q6',
    category: 'depression',
    text: "Over the last 2 weeks, how often have you been bothered by feeling down, depressed, or hopeless?",
    options: [
      { text: "Not at all", score: 0 },
      { text: "Several days", score: 1 },
      { text: "More than half the days", score: 2 },
      { text: "Nearly every day", score: 3 }
    ]
  }
];

export const MentalHealthTest: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [results, setResults] = useState<any>(null);

  const handleSelect = (score: number) => {
    const questionId = questions[currentStep].id;
    setAnswers(prev => ({ ...prev, [questionId]: score }));
  };

  const handleNext = () => {
    if (currentStep < questions.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      submitTest();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const submitTest = async () => {
    setIsSubmitting(true);
    try {
      // Calculate individual scores
      let stressScore = 0;
      let anxietyScore = 0;
      let depressionScore = 0;

      questions.forEach(q => {
        const score = answers[q.id] || 0;
        if (q.category === 'stress') stressScore += score;
        if (q.category === 'anxiety') anxietyScore += score;
        if (q.category === 'depression') depressionScore += score;
      });

      // Max possible scores: Stress=8, Anxiety=6, Depression=6
      const metrics = {
        stress_score: stressScore,
        anxiety_score: anxietyScore,
        depression_score: depressionScore,
        total_score: stressScore + anxietyScore + depressionScore,
        timestamp: new Date().toISOString()
      };

      // Submit to backend
      await api.logModuleProgress('mental_health_test', metrics);

      // Determine feedback based on scores
      setResults({
        stress: stressScore,
        anxiety: anxietyScore,
        depression: depressionScore,
        total: metrics.total_score
      });
    } catch (error) {
      console.error("Failed to submit test", error);
      alert("Failed to submit test. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderResults = () => {
    if (!results) return null;

    let severity = 'Low';
    let colorClass = 'text-green-400 bg-green-500/10 border-green-500/20';
    let Icon = CheckCircle;
    
    // Total max is 20
    if (results.total > 14) {
      severity = 'High';
      colorClass = 'text-red-400 bg-red-500/10 border-red-500/20';
      Icon = AlertTriangle;
    } else if (results.total > 8) {
      severity = 'Moderate';
      colorClass = 'text-accent bg-accent/10 border-accent/20';
      Icon = Activity;
    }

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="space-y-6 w-full max-w-2xl mx-auto"
      >
        <Card className="bg-slate-900/40 border-slate-800/80">
          <CardContent className="p-8 flex flex-col items-center text-center space-y-4">
            <div className={`p-4 rounded-full border ${colorClass}`}>
              <Icon className="w-12 h-12" />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-white">Assessment Complete</h2>
              <p className="text-sm text-slate-400 mt-2">
                Based on your answers, your current emotional distress indicator is <strong className={colorClass.split(' ')[0]}>{severity}</strong>.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 w-full mt-6 pt-6 border-t border-slate-800/60">
              <div className="flex flex-col space-y-1">
                <span className="text-[10px] uppercase font-bold text-muted-dark">Stress</span>
                <span className="text-xl font-extrabold text-white">{results.stress}/8</span>
              </div>
              <div className="flex flex-col space-y-1 border-l border-slate-800/60 pl-4">
                <span className="text-[10px] uppercase font-bold text-muted-dark">Anxiety</span>
                <span className="text-xl font-extrabold text-white">{results.anxiety}/6</span>
              </div>
              <div className="flex flex-col space-y-1 border-l border-slate-800/60 pl-4">
                <span className="text-[10px] uppercase font-bold text-muted-dark">Depression</span>
                <span className="text-xl font-extrabold text-white">{results.depression}/6</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-center">
          <button 
            onClick={() => window.location.href = '/dashboard'}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-primary to-accent text-sm font-bold shadow-lg hover:opacity-90 transition-opacity"
          >
            Return to Dashboard
          </button>
        </div>
      </motion.div>
    );
  };

  const progress = ((currentStep) / questions.length) * 100;

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <div className="flex items-center space-x-3 mb-6 border-b border-slate-200/40 dark:border-slate-800/40 pb-6">
        <div className="p-2 rounded-xl bg-gradient-to-tr from-primary/20 to-accent/20">
          <ClipboardList className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Mental Health Assessment</h1>
          <p className="text-xs text-muted-light dark:text-muted-dark mt-1 font-medium">
            A standardized check-in to evaluate your baseline stress, anxiety, and general mood.
          </p>
        </div>
      </div>

      {!results ? (
        <div className="space-y-8">
          {/* Progress Bar */}
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-primary to-accent h-full rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="text-right text-xs text-muted-dark font-semibold">
            Question {currentStep + 1} of {questions.length}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              <Card className="bg-slate-900/20 border-slate-800/40">
                <CardContent className="p-8 space-y-6">
                  <h3 className="text-xl font-bold text-white leading-relaxed">
                    {questions[currentStep].text}
                  </h3>
                  
                  <div className="space-y-3">
                    {questions[currentStep].options.map((opt, idx) => {
                      const isSelected = answers[questions[currentStep].id] === opt.score;
                      return (
                        <button
                          key={idx}
                          onClick={() => handleSelect(opt.score)}
                          className={`w-full text-left p-4 rounded-xl border transition-all duration-200 ${
                            isSelected 
                              ? 'bg-primary/10 border-primary text-white shadow-sm shadow-primary/20' 
                              : 'bg-slate-900/50 border-slate-800/80 text-slate-300 hover:border-slate-600 hover:bg-slate-800'
                          }`}
                        >
                          <span className="font-medium text-sm">{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </AnimatePresence>

          <div className="flex justify-between items-center pt-4">
            <button
              onClick={handlePrev}
              disabled={currentStep === 0 || isSubmitting}
              className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed flex items-center"
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Previous
            </button>
            <button
              onClick={handleNext}
              disabled={answers[questions[currentStep].id] === undefined || isSubmitting}
              className="px-6 py-2.5 rounded-xl bg-primary text-white text-sm font-bold disabled:opacity-50 hover:bg-primary/90 transition-colors flex items-center"
            >
              {isSubmitting ? 'Submitting...' : currentStep === questions.length - 1 ? 'Finish Assessment' : 'Next Question'}
              {!isSubmitting && currentStep < questions.length - 1 && <ChevronRight className="w-4 h-4 ml-1" />}
            </button>
          </div>
        </div>
      ) : (
        renderResults()
      )}
    </div>
  );
};

export default MentalHealthTest;
