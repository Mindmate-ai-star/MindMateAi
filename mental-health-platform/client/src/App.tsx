import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import ChatInterface from './pages/ChatInterface';
import AIFriend from './pages/AIFriend';
import AITalk from './pages/AITalk';
import Journal from './pages/Journal';
import Settings from './pages/Settings';
import Login from './pages/Login';
import Register from './pages/Register';
import { LayoutDashboard, MessageCircle, HeartHandshake, BookOpen, Settings as SettingsIcon, LogOut, Bot, Activity, Mic } from 'lucide-react';

// Authenticated Layout with Sidebar
const AppLayout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Mood Tracker', path: '/dashboard', icon: Activity }, // Assuming Mood Tracker points to dashboard for now
    { name: 'Therapist Chat', path: '/chat', icon: MessageCircle },
    { name: 'Journal', path: '/journal', icon: BookOpen },
    { name: 'AI Friend', path: '/ai-friend', icon: Bot },
    { name: 'AI Talk', path: '/ai-talk', icon: Mic },
    { name: 'Settings', path: '/settings', icon: SettingsIcon },
  ];

  return (
    <div className="min-h-screen flex font-sans text-slate-900 dark:text-slate-50 bg-slate-50 dark:bg-slate-950">
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col fixed h-full z-40">
        <div className="h-16 flex items-center px-6 border-b border-slate-200 dark:border-slate-800">
          <div className="text-xl font-bold text-indigo-600 dark:text-indigo-400">MindMate AI</div>
        </div>
        <nav className="flex-1 p-4 flex flex-col gap-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link 
                key={item.path} 
                to={item.path} 
                className={\`flex items-center gap-3 px-4 py-3 rounded-xl transition-all \${isActive ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300 font-semibold' : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400'}\`}
              >
                <Icon size={20} />
                {item.name}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-slate-200 dark:border-slate-800">
           <Link to="/" className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/30 dark:hover:text-red-400 text-slate-600 dark:text-slate-400 transition-all">
             <LogOut size={20} />
             Log Out
           </Link>
        </div>
      </aside>
      
      {/* Main Content Area */}
      <main className="flex-1 ml-64 min-h-screen overflow-x-hidden">
        {children}
      </main>
    </div>
  );
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<AppLayout><Dashboard /></AppLayout>} />
        <Route path="/chat" element={<AppLayout><ChatInterface /></AppLayout>} />
        <Route path="/ai-friend" element={<AppLayout><AIFriend /></AppLayout>} />
        <Route path="/ai-talk" element={<AppLayout><AITalk /></AppLayout>} />
        <Route path="/journal" element={<AppLayout><Journal /></AppLayout>} />
        <Route path="/settings" element={<AppLayout><Settings /></AppLayout>} />
      </Routes>
    </Router>
  );
}

export default App;
