import React, { Suspense, useState } from 'react';
import Spline from '@splinetool/react-spline';

interface SplineRobotProps {
  className?: string;
  scene?: string;
}

export const SplineRobot: React.FC<SplineRobotProps> = ({ 
  className = "", 
  scene = "https://prod.spline.design/kZiFR70CrciMmE5q/scene.splinecode" 
}) => {
  const [loadError, setLoadError] = useState(false);
  const [loading, setLoading] = useState(true);

  const handleLoad = () => {
    setLoading(false);
  };

  const handleError = () => {
    setLoadError(true);
    setLoading(false);
  };

  return (
    <div className={`relative w-full h-full min-h-[400px] flex items-center justify-center ${className}`}>
      {/* Glow Effects Behind the Robot */}
      <div className="absolute w-[300px] h-[300px] bg-glow-purple opacity-70 animate-pulse-glow rounded-full blur-3xl pointer-events-none" />
      <div className="absolute w-[200px] h-[200px] bg-glow-blue opacity-50 animate-floating rounded-full blur-3xl pointer-events-none" />

      {loading && (
        <div className="absolute flex flex-col items-center justify-center space-y-4 text-center z-10">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-medium text-muted-dark animate-pulse">
            Calibrating Wellness Assistant...
          </p>
        </div>
      )}

      {!loadError ? (
        <Suspense fallback={null}>
          <Spline 
            scene={scene}
            onLoad={handleLoad}
            onError={handleError}
            className="w-full h-full pointer-events-auto"
          />
        </Suspense>
      ) : (
        /* Visual Backup Canvas-Based 3D Hologram (interactive and extremely premium) */
        <Local3DOrbFallback />
      )}
    </div>
  );
};

// Beautiful Interactive fallback if Spline connection fails
const Local3DOrbFallback: React.FC = () => {
  const [hovered, setHovered] = useState(false);

  return (
    <div 
      className="flex flex-col items-center justify-center p-8 text-center cursor-pointer transition-all duration-500"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="relative w-64 h-64 flex items-center justify-center">
        {/* Holographic Glowing Rings */}
        <div className={`absolute w-full h-full border border-dashed rounded-full border-primary/30 transition-transform duration-1000 ${hovered ? 'scale-110 rotate-185' : 'animate-spin'}`} style={{ animationDuration: '20s' }} />
        <div className={`absolute w-[80%] h-[80%] border border-accent/40 rounded-full transition-transform duration-1000 ${hovered ? 'scale-95 -rotate-90' : 'animate-spin'}`} style={{ animationDuration: '10s', animationDirection: 'reverse' }} />
        <div className="absolute w-[60%] h-[60%] border border-dashed border-tealAccent/30 rounded-full animate-pulse" />
        
        {/* Inner Glowing Hologram Core */}
        <div className={`w-36 h-36 rounded-full bg-gradient-to-tr from-primary via-accent to-tealAccent opacity-85 blur-[2px] shadow-[0_0_50px_rgba(168,85,247,0.6)] flex flex-col items-center justify-center transition-transform duration-500 ${hovered ? 'scale-105 rotate-12' : 'animate-floating'}`}>
          {/* Eyes/Face of the virtual backup assistant */}
          <div className="flex space-x-6 mb-2">
            <div className="w-3 h-3 rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,1)] animate-ping" />
            <div className="w-3 h-3 rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,1)] animate-ping" />
          </div>
          <div className="w-10 h-1 rounded-full bg-white/80" />
        </div>

        {/* Ambient floating particles */}
        <div className="absolute top-8 left-12 w-2 h-2 rounded-full bg-tealAccent animate-ping" />
        <div className="absolute bottom-12 right-8 w-3 h-3 rounded-full bg-accent opacity-60 animate-bounce" />
      </div>

      <div className="mt-6">
        <h4 className="text-lg font-semibold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          MindMate AI Assistant Active
        </h4>
        <p className="text-xs text-muted-dark max-w-xs mt-1">
          Holographic core engaged. Click elements to interact with the dashboard!
        </p>
      </div>
    </div>
  );
};

export default SplineRobot;
