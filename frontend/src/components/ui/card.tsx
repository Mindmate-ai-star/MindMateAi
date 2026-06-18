import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'glass' | 'borderless';
  hoverEffect?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = "",
  variant = "glass",
  hoverEffect = true,
  ...props
}) => {
  const baseStyle = "rounded-2xl transition-all duration-300 overflow-hidden";
  
  // Theme styling based on variant
  const variants = {
    glass: "glass-card dark:glass-card light:glass-card-light",
    default: "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg",
    borderless: "bg-transparent border-0 shadow-none"
  };

  const hoverClass = hoverEffect 
    ? "hover:-translate-y-1 hover:shadow-[0_12px_40px_rgba(99,102,241,0.15)] dark:hover:shadow-[0_12px_40px_rgba(168,85,247,0.2)] hover:border-primary/30 dark:hover:border-accent/30" 
    : "";

  return (
    <div
      className={`${baseStyle} ${variants[variant]} ${hoverClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className = "",
  ...props
}) => (
  <div className={`p-6 border-b border-slate-100 dark:border-slate-800/40 flex items-center justify-between ${className}`} {...props}>
    {children}
  </div>
);

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  children,
  className = "",
  ...props
}) => (
  <div className={`p-6 ${className}`} {...props}>
    {children}
  </div>
);

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({
  children,
  className = "",
  ...props
}) => (
  <h3 className={`text-xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-200 bg-clip-text text-transparent font-sans ${className}`} {...props}>
    {children}
  </h3>
);

export const CardDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({
  children,
  className = "",
  ...props
}) => (
  <p className={`text-sm text-muted-light dark:text-muted-dark font-medium mt-1 ${className}`} {...props}>
    {children}
  </p>
);
