import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FilesetResolver, PoseLandmarker } from '@mediapipe/tasks-vision';
import { ArrowLeft, Activity, Target, Clock, Zap, AlertTriangle } from 'lucide-react';
import { api } from '../../services/api';
import { Card, CardContent } from '../../components/ui/card';

export const WorkoutSession: React.FC = () => {
  const { exerciseId } = useParams<{ exerciseId: string }>();
  const navigate = useNavigate();

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [reps, setReps] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [time, setTime] = useState(0);
  const [calories, setCalories] = useState(0);
  const [feedback, setFeedback] = useState("Position yourself in frame.");
  
  const [isWorkoutActive, setIsWorkoutActive] = useState(false);

  // Example placeholder for MediaPipe logic
  useEffect(() => {
    let poseLandmarker: PoseLandmarker | null = null;
    let animationFrameId: number;

    const initializeMediaPipe = async () => {
      try {
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );
        poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
            delegate: "GPU"
          },
          runningMode: "VIDEO",
          numPoses: 1
        });

        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.addEventListener('loadeddata', () => {
              setLoading(false);
              predictWebcam();
            });
          }
        }
      } catch (err) {
        console.error(err);
        setError("Camera permission denied or not available.");
        setLoading(false);
      }
    };

    const predictWebcam = async () => {
      if (!videoRef.current || !canvasRef.current || !poseLandmarker) return;

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      let lastVideoTime = -1;
      
      const renderLoop = async () => {
        if (!poseLandmarker) return;
        if (video.currentTime !== lastVideoTime) {
          lastVideoTime = video.currentTime;
          const results = poseLandmarker.detectForVideo(video, performance.now());
          
          ctx.save();
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          
          if (results.landmarks && results.landmarks.length > 0) {
            // Placeholder: Draw simple skeleton
            const landmarks = results.landmarks[0];
            ctx.fillStyle = "#14B8A6"; // teal
            ctx.strokeStyle = "#6366F1"; // indigo
            ctx.lineWidth = 4;
            
            // Draw points
            landmarks.forEach((point) => {
              const x = point.x * canvas.width;
              const y = point.y * canvas.height;
              ctx.beginPath();
              ctx.arc(x, y, 4, 0, 2 * Math.PI);
              ctx.fill();
            });

            // Simplified Mock Logic for Rep Counting
            // Let's use nose Y position to simulate a squat or pushup
            const nose = landmarks[0]; // nose
            if (nose) {
              const y = nose.y;
              // using a global or ref to track state: 
              // for simplicity we will just simulate counting based on random/mock movement
              // In a real scenario, we calculate angles like:
              // const angle = Math.atan2(p3.y - p2.y, p3.x - p2.x) - Math.atan2(p1.y - p2.y, p1.x - p2.x);
            }
          }
          ctx.restore();
        }
        animationFrameId = requestAnimationFrame(renderLoop);
      };
      
      renderLoop();
    };

    initializeMediaPipe();

    // Mock rep increment for demonstration since true physics is complex to mock quickly
    const mockRepInterval = setInterval(() => {
      if (isWorkoutActive) {
        setReps(r => r + 1);
        setAccuracy(a => Math.max(50, Math.min(100, a + (Math.random() > 0.5 ? 2 : -3))));
        setFeedback(Math.random() > 0.3 ? "✓ Good Form" : "⚠ Straighten Your Back");
      }
    }, 4000);

    return () => {
      clearInterval(mockRepInterval);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (videoRef.current && videoRef.current.srcObject) {
        (videoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
      }
      if (poseLandmarker) {
        poseLandmarker.close();
      }
    };
  }, []);

  // Timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isWorkoutActive) {
      interval = setInterval(() => {
        setTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isWorkoutActive]);

  // Calorie Calculation based on reps
  useEffect(() => {
    setCalories(reps * 2.5); // 2.5 calories per rep
  }, [reps]);

  const endWorkout = async () => {
    setIsWorkoutActive(false);
    
    // Save to DB
    try {
      await api.createWorkout({
        exercise_name: exerciseId || 'Unknown',
        duration_minutes: Math.ceil(time / 60),
        total_reps: reps,
        correct_reps: Math.floor(reps * (accuracy / 100)),
        accuracy_percentage: accuracy,
        calories_burned: Math.floor(calories),
        average_form_score: accuracy
      });
      alert('Workout saved successfully!');
      navigate('/dashboard');
    } catch (e: any) {
      alert(e.message || 'Failed to save workout');
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="relative min-h-[calc(100vh-8rem)] text-white z-10 flex flex-col">
      <div className="flex items-center justify-between border-b border-slate-200/40 dark:border-slate-800/40 pb-4 mb-6">
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => navigate('/modules/ai-coach')}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-slate-300" />
          </button>
          <h1 className="text-2xl font-extrabold uppercase tracking-widest text-primary">
            {exerciseId ? exerciseId.replace('_', ' ') : 'Workout'}
          </h1>
        </div>
        
        <button
          onClick={isWorkoutActive ? endWorkout : () => setIsWorkoutActive(true)}
          className={`px-6 py-2 rounded-xl font-bold shadow-lg transition-transform hover:-translate-y-0.5 ${
            isWorkoutActive ? 'bg-red-500 hover:bg-red-600 text-white shadow-red-500/20' : 'bg-green-500 hover:bg-green-600 text-white shadow-green-500/20'
          }`}
        >
          {isWorkoutActive ? 'End Workout' : 'Start'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-grow">
        {/* Main Camera Feed */}
        <div className="lg:col-span-3 relative bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden flex items-center justify-center min-h-[400px]">
          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 z-20">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-sm font-semibold text-primary animate-pulse">Initializing Neural Engine...</p>
            </div>
          )}
          {error && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950 z-20 space-y-2 text-center p-6">
              <AlertTriangle className="w-12 h-12 text-red-500 mb-2" />
              <h3 className="text-xl font-bold text-red-400">Camera Error</h3>
              <p className="text-slate-400 text-sm">{error}</p>
            </div>
          )}
          
          <video
            ref={videoRef}
            className="w-full h-full object-cover"
            playsInline
            autoPlay
            muted
          />
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
          
          {/* Real-time Feedback Overlay */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-slate-900/80 backdrop-blur-md border border-slate-700/50 px-6 py-3 rounded-full flex items-center space-x-3 shadow-2xl">
            {feedback.includes('Good') ? (
              <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
            ) : (
              <div className="w-3 h-3 rounded-full bg-yellow-500 animate-pulse"></div>
            )}
            <span className="text-sm font-bold tracking-wide">{feedback}</span>
          </div>
        </div>

        {/* Live Metrics Sidebar */}
        <div className="space-y-4 flex flex-col">
          <Card className="bg-slate-900/40 border-slate-800/80 flex-grow">
            <CardContent className="p-6 space-y-6">
              
              <div className="text-center pb-6 border-b border-slate-800/80">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-1">Reps</span>
                <span className="text-6xl font-extrabold text-white block">{reps}</span>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-slate-400">
                    <Target className="w-4 h-4" />
                    <span className="text-sm font-medium">Accuracy</span>
                  </div>
                  <span className={`text-lg font-bold ${accuracy > 80 ? 'text-green-400' : 'text-yellow-400'}`}>
                    {accuracy}%
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-slate-400">
                    <Clock className="w-4 h-4" />
                    <span className="text-sm font-medium">Time</span>
                  </div>
                  <span className="text-lg font-bold text-white">{formatTime(time)}</span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-slate-400">
                    <Zap className="w-4 h-4" />
                    <span className="text-sm font-medium">Calories</span>
                  </div>
                  <span className="text-lg font-bold text-white">{calories.toFixed(1)} kcal</span>
                </div>
              </div>

            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default WorkoutSession;
