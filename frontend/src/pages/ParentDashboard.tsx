import React, { useState, useEffect } from 'react';
import { Lock, Plus, UserPlus, AlertTriangle, Activity, Brain, Phone, Calendar, Target, TrendingUp, ShieldAlert, HeartPulse } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';

const API_BASE = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:8000' : '');

export default function ParentDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [contacts, setContacts] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContact, setNewContact] = useState({ name: '', relationship: '', phone_number: '', email: '', receive_sms_alerts: true, receive_whatsapp_alerts: true });

  // Mock data for charts
  const moodData = [
    { day: 'Mon', mood: 6, anxiety: 4 },
    { day: 'Tue', mood: 7, anxiety: 3 },
    { day: 'Wed', mood: 5, anxiety: 6 },
    { day: 'Thu', mood: 8, anxiety: 2 },
    { day: 'Fri', mood: 7, anxiety: 3 },
    { day: 'Sat', mood: 9, anxiety: 1 },
    { day: 'Sun', mood: 8, anxiety: 2 },
  ];

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === '2935') {
      setIsAuthenticated(true);
      fetchData();
    } else {
      alert('Incorrect password');
    }
  };

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      
      const contactsRes = await fetch(`${API_BASE}/api/parent/contacts`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (contactsRes.ok) {
        setContacts(await contactsRes.json());
      }

      const alertsRes = await fetch(`${API_BASE}/api/parent/alerts`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (alertsRes.ok) {
        setAlerts(await alertsRes.json());
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/api/parent/contacts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(newContact)
      });
      if (res.ok) {
        setShowAddContact(false);
        setNewContact({ name: '', relationship: '', phone_number: '', email: '', receive_sms_alerts: true, receive_whatsapp_alerts: true });
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] text-center">
        <div className="bg-white/5 border border-white/10 p-8 rounded-2xl max-w-md w-full backdrop-blur-xl">
          <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-2xl mx-auto flex items-center justify-center mb-6 shadow-lg shadow-purple-500/20">
            <Lock className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Parent / Doctor Access</h2>
          <p className="text-gray-400 mb-8">Enter the secure PIN to access monitoring tools and emergency settings.</p>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              placeholder="Enter passcode"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all text-center text-lg tracking-widest"
            />
            <button type="submit" className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-medium py-3 rounded-xl transition-all shadow-lg shadow-purple-500/25">
              Unlock Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Parent / Doctor Dashboard</h1>
          <p className="text-gray-400">Monitoring patient wellness, progress, and safety systems.</p>
        </div>
        <div className="flex gap-4">
          <div className="bg-emerald-500/10 border border-emerald-500/20 px-4 py-2 rounded-xl flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-emerald-400 font-medium">Live Monitoring Active</span>
          </div>
        </div>
      </header>

      {/* Live Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400">
              <Activity className="w-5 h-5" />
            </div>
            <h3 className="text-white font-medium">Current Status</h3>
          </div>
          <div className="text-3xl font-bold text-white">Stable</div>
          <p className="text-sm text-gray-400 mt-1">Last active: 5 mins ago</p>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-purple-500/20 rounded-lg text-purple-400">
              <Brain className="w-5 h-5" />
            </div>
            <h3 className="text-white font-medium">AI Wellness Score</h3>
          </div>
          <div className="text-3xl font-bold text-purple-400">82/100</div>
          <p className="text-sm text-gray-400 mt-1">+5% from last week</p>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-orange-500/20 rounded-lg text-orange-400">
              <HeartPulse className="w-5 h-5" />
            </div>
            <h3 className="text-white font-medium">Today's Emotion</h3>
          </div>
          <div className="text-3xl font-bold text-white">Optimistic</div>
          <p className="text-sm text-gray-400 mt-1">Based on recent chat</p>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-red-500/20 rounded-lg text-red-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <h3 className="text-white font-medium">Risk Level</h3>
          </div>
          <div className="text-3xl font-bold text-emerald-400">Safe</div>
          <p className="text-sm text-gray-400 mt-1">Last alert: None</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Charts */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
            <h3 className="text-xl font-bold text-white mb-6">Weekly Mental Health Report</h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={moodData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis dataKey="day" stroke="#ffffff50" />
                  <YAxis stroke="#ffffff50" />
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: '#1a1a2e', borderColor: '#ffffff20', color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="mood" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 4, fill: "#8b5cf6" }} name="Mood Score" />
                  <Line type="monotone" dataKey="anxiety" stroke="#ec4899" strokeWidth={3} dot={{ r: 4, fill: "#ec4899" }} name="Anxiety Level" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
            <h3 className="text-xl font-bold text-white mb-6">AI Progress Timeline</h3>
            <div className="space-y-6">
              {[
                { title: "Conversation Quality", desc: "User is exhibiting longer, more detailed responses indicating higher engagement.", icon: TrendingUp, color: "text-emerald-400", bg: "bg-emerald-500/20" },
                { title: "Behavior Changes", desc: "Consistent sleep patterns detected. Morning routines have improved.", icon: Activity, color: "text-blue-400", bg: "bg-blue-500/20" },
                { title: "Goals Completed", desc: "Achieved '30 min walk' goal 4 days this week.", icon: Target, color: "text-purple-400", bg: "bg-purple-500/20" }
              ].map((item, i) => (
                <div key={i} className="flex gap-4 items-start">
                  <div className={`p-3 rounded-xl ${item.bg} ${item.color}`}>
                    <item.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-white font-medium">{item.title}</h4>
                    <p className="text-gray-400 text-sm mt-1">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Emergency & Alerts */}
        <div className="space-y-8">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Emergency Contacts</h3>
              <button 
                onClick={() => setShowAddContact(!showAddContact)}
                className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-white transition-colors"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>

            {showAddContact && (
              <form onSubmit={handleAddContact} className="bg-black/20 p-4 rounded-xl border border-white/5 mb-6 space-y-3">
                <input type="text" placeholder="Name" required value={newContact.name} onChange={e => setNewContact({...newContact, name: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm" />
                <input type="text" placeholder="Relationship" required value={newContact.relationship} onChange={e => setNewContact({...newContact, relationship: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm" />
                <input type="text" placeholder="Phone (e.g. +1234567890)" required value={newContact.phone_number} onChange={e => setNewContact({...newContact, phone_number: e.target.value})} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm" />
                <button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white rounded-lg py-2 text-sm font-medium transition-colors">Save Contact</button>
              </form>
            )}

            <div className="space-y-3">
              {contacts.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-4">No emergency contacts added yet.</p>
              ) : (
                contacts.map((c: any) => (
                  <div key={c.id} className="bg-white/5 border border-white/10 p-3 rounded-xl flex items-center justify-between">
                    <div>
                      <h4 className="text-white font-medium text-sm">{c.name}</h4>
                      <p className="text-gray-400 text-xs">{c.relationship}</p>
                    </div>
                    <div className="flex gap-2 text-gray-400">
                      <Phone className="w-4 h-4" />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
            <div className="flex items-center gap-2 mb-6">
              <AlertTriangle className="w-5 h-5 text-red-400" />
              <h3 className="text-xl font-bold text-white">Alert History</h3>
            </div>
            
            <div className="space-y-4">
              {alerts.length === 0 ? (
                <p className="text-gray-400 text-sm text-center py-4">No alerts triggered.</p>
              ) : (
                alerts.map((alert: any) => (
                  <div key={alert.id} className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl">
                    <div className="flex justify-between items-start mb-2">
                      <span className="px-2 py-1 bg-red-500/20 text-red-400 text-xs rounded font-medium border border-red-500/20 uppercase">
                        {alert.risk_level} RISK
                      </span>
                      <span className="text-gray-400 text-xs">{new Date(alert.timestamp).toLocaleString()}</span>
                    </div>
                    <p className="text-white text-sm leading-relaxed">{alert.alert_summary}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
