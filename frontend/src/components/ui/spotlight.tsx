import React, { useRef, useState } from 'react';

interface SpotlightProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
}

export const Spotlight: React.FC<SpotlightProps> = ({ 
  children, 
  className = "", 
  glowColor = "rgba(99, 102, 241, 0.15)" // defaults to primary indigo
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [isFocused, setIsFocused] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsFocused(true)}
      onMouseLeave={() => setIsFocused(false)}
      className={`relative overflow-hidden ${className}`}
    >
      {isFocused && (
        <div
          className="absolute pointer-events-none transition-opacity duration-300 rounded-full blur-[100px]"
          style={{
            width: '400px',
            height: '400px',
            background: `radial-gradient(circle, ${glowColor} 0%, transparent 70%)`,
            left: `${coords.x - 200}px`,
            top: `${coords.y - 200}px`,
            transform: 'translate3d(0, 0, 0)',
            zIndex: 1,
          }}
        />
      )}
      <div className="relative z-10 w-full h-full">
        {children}
      </div>
    </div>
  );
};

export default Spotlight;
