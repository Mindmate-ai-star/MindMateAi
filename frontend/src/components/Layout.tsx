import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  BookOpen, 
  BarChart3, 
  LogOut, 
  Sun, 
  Moon, 
  User, 
  Compass, 
  Menu, 
  X,
  Sparkles,
  ClipboardList,
  Bot,
  Mic,
  Shield
} from 'lucide-react';
import { api } from '../services/api';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [username, setUsername] = useState('User');

  useEffect(() => {
    const token = localStorage.getItem('mindmate_token');
    if (!token) {
      navigate('/login');
      return;
    }

    api.getMe().then(user => {
      setUsername(user.username);
    }).catch(err => {
      localStorage.removeItem('mindmate_token');
      navigate('/login');
    });

    // Determine active theme
    const savedTheme = localStorage.getItem('mindmate_theme') as 'light' | 'dark' | null;
    const initialTheme = savedTheme || 'dark';
    setTheme(initialTheme);
    document.documentElement.classList.toggle('dark', initialTheme === 'dark');
  }, [navigate]);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('mindmate_theme', nextTheme);
    document.documentElement.classList.toggle('dark', nextTheme === 'dark');
  };

  const handleLogout = () => {
    localStorage.removeItem('mindmate_token');
    navigate('/');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Reflection Journal', path: '/journal', icon: BookOpen },
    { name: 'Wellness Analytics', path: '/analytics', icon: BarChart3 },
    { name: 'Mental Health Test', path: '/mental-health-test', icon: ClipboardList },
    { name: 'AI Friend', path: '/ai-friend', icon: Bot },
    { name: 'AI Talk', path: '/ai-talk', icon: Mic },
    { name: 'Parent/Doctor Dashboard', path: '/parent-dashboard', icon: Shield },
    { name: 'Onboarding', path: '/onboarding', icon: Compass },
  ];

  const currentPath = location.pathname;

  return (
    <div className="min-h-screen flex bg-background-light dark:bg-background-dark text-text-light dark:text-text-dark font-sans transition-colors duration-300">
      {/* Background patterns */}
      <div className="absolute inset-0 grid-bg-light dark:grid-bg-dark pointer-events-none opacity-40 z-0" />
      
      {/* SIDEBAR - DESKTOP */}
      <aside className="hidden md:flex flex-col w-64 border-r border-slate-200/40 dark:border-slate-800/40 bg-slate-50/70 dark:bg-slate-950/40 backdrop-blur-md z-10 shrink-0">
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 border-b border-slate-200/40 dark:border-slate-800/40">
          <div className="flex items-center space-x-2 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white font-extrabold shadow-md shadow-primary/20">
              M
            </div>
            <span className="font-sans font-extrabold text-lg bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              MindMate AI
            </span>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {navItems.map((item) => {
            const isActive = currentPath === item.path;
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${
                  isActive 
                    ? 'bg-gradient-to-r from-primary/10 to-accent/10 text-primary dark:text-accent border border-primary/20 shadow-sm' 
                    : 'text-muted-light dark:text-muted-dark hover:bg-slate-100/50 dark:hover:bg-slate-900/50 hover:text-text-light dark:hover:text-text-dark'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-primary dark:text-accent' : 'text-slate-400'}`} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        {/* User Card & Settings */}
        <div className="p-4 border-t border-slate-200/40 dark:border-slate-800/40 space-y-3">
          <div className="flex items-center space-x-3 px-2">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-primary/30 to-accent/30 flex items-center justify-center text-sm font-semibold border border-primary/20">
              {username.charAt(0).toUpperCase()}
            </div>
            <div className="truncate">
              <p className="text-sm font-bold truncate">{username}</p>
              <span className="text-[10px] font-semibold tracking-wider text-primary dark:text-accent flex items-center">
                <Sparkles className="w-3 h-3 mr-0.5 animate-pulse" />
                PREMIUM
              </span>
            </div>
          </div>
          
          <div className="flex items-center justify-between px-2 pt-2">
            <button 
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-400 hover:text-text-light dark:hover:text-text-dark transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            
            <button 
              onClick={handleLogout}
              className="p-2 rounded-lg hover:bg-red-500/10 text-slate-400 hover:text-red-500 transition-colors flex items-center space-x-1"
            >
              <LogOut className="w-4 h-4" />
              <span className="text-xs font-semibold">Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* MOBILE HEADER BAR */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 flex items-center justify-between px-6 border-b border-slate-200/40 dark:border-slate-800/40 bg-slate-50/70 dark:bg-slate-950/40 backdrop-blur-md z-30">
        <div className="flex items-center space-x-2" onClick={() => navigate('/')}>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white font-extrabold">
            M
          </div>
          <span className="font-extrabold text-lg bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            MindMate
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <button 
            onClick={toggleTheme}
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-400"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-400"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* MOBILE ROUTING DRAWER */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="md:hidden fixed inset-x-0 top-16 bg-slate-50 dark:bg-slate-950 border-b border-slate-200/40 dark:border-slate-800/40 p-4 space-y-2 z-20 flex flex-col shadow-xl"
          >
            {navItems.map((item) => {
              const isActive = currentPath === item.path;
              const Icon = item.icon;
              return (
                <button
                  key={item.path}
                  onClick={() => {
                    navigate(item.path);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${
                    isActive 
                      ? 'bg-gradient-to-r from-primary/10 to-accent/10 text-primary dark:text-accent border border-primary/20' 
                      : 'text-muted-light dark:text-muted-dark hover:bg-slate-100/50 dark:hover:bg-slate-900/50'
                  }`}
                >
                  <Icon className="w-5 h-5 text-slate-400" />
                  <span>{item.name}</span>
                </button>
              );
            })}
            <div className="pt-2 border-t border-slate-200/40 dark:border-slate-800/40 flex items-center justify-between">
              <div className="flex items-center space-x-2 text-sm font-semibold">
                <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-primary/30 to-accent/30 flex items-center justify-center">
                  {username.charAt(0).toUpperCase()}
                </div>
                <span>{username}</span>
              </div>
              <button 
                onClick={handleLogout}
                className="text-xs font-semibold text-red-500 hover:bg-red-500/10 px-3 py-1.5 rounded-lg flex items-center space-x-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col pt-16 md:pt-0 min-w-0 relative z-10 overflow-x-hidden">
        <div className="flex-1 p-6 md:p-10 max-w-7xl w-full mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
