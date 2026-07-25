import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Send, Globe, Mic, Volume2, MicOff, PhoneCall, ShieldAlert, CheckCircle2, VolumeX } from 'lucide-react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { SplineScene as SplineRobot } from '../components/ui/splite';
import { BackgroundGradientAnimation } from '../components/ui/background-gradient-animation';

const API_BASE = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:8000' : '');

interface Message {
  role: 'user' | 'assistant';
  content: string;
  emotionDetected?: string;
  intentDetected?: string;
  languageDetected?: string;
  risk_level?: string;
  confidence_score?: number;
  timestamp: Date;
}

const languages = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'Hindi' },
  { code: 'pa', name: 'Punjabi' },
  { code: 'ur', name: 'Urdu' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'ar', name: 'Arabic' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ja', name: 'Japanese' }
];

const getLanguageName = (code: string) => {
  if (!code) return 'English';
  const lang = languages.find(l => l.code === code.toLowerCase());
  return lang ? lang.name : code.toUpperCase();
};

const personalityModes = [
  { id: 'Friendly Friend', label: 'Friendly Friend', desc: 'Warm & Supportive' },
  { id: 'Strict Mentor', label: 'Strict Mentor', desc: 'Honest & Direct' },
  { id: 'Motivational Coach', label: 'Motivational Coach', desc: 'Energetic & Positive' },
  { id: 'Calm Listener', label: 'Calm Listener', desc: 'Gentle & Thoughtful' }
];

declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

const AIFriend = () => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hey! I'm here. How was your day today?", timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [crisisAlert, setCrisisAlert] = useState(false);
  const [crisisStep, setCrisisStep] = useState(1);
  const [crisisNotified, setCrisisNotified] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [autoPlayVoice, setAutoPlayVoice] = useState(true);
  const [personalityMode, setPersonalityMode] = useState('Friendly Friend');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Fetch user's personality mode preference
    const token = localStorage.getItem('mindmate_token');
    const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};
    axios.get(`${API_BASE}/api/user/personality`, { headers: authHeaders })
      .then(res => {
        if (res.data?.personalityMode) {
          setPersonalityMode(res.data.personalityMode);
        }
      })
      .catch(err => console.error("Could not fetch personality mode:", err));

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => (prev ? prev + ' ' : '') + transcript);
        setIsRecording(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsRecording(false);
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
      };
    }
  }, []);

  const handlePersonalityChange = async (mode: string) => {
    setPersonalityMode(mode);
    try {
      const token = localStorage.getItem('mindmate_token');
      const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};
      await axios.put(`${API_BASE}/api/user/personality`, { personalityMode: mode }, {
        headers: authHeaders
      });
    } catch (e) {
      console.error("Could not update personality mode", e);
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
    } else {
      try {
        recognitionRef.current?.start();
        setIsRecording(true);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const speakText = (text: string, langCode: string = 'en') => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = langCode === 'en' ? 'en-US' : langCode;
      window.speechSynthesis.speak(utterance);
    }
  };

  const sendMessage = async () => {
    if (!input.trim()) return;
    
    const userMsg: Message = { role: 'user', content: input.trim(), timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const token = localStorage.getItem('mindmate_token');
      const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await axios.post(`${API_BASE}/api/chat/message`, { 
        message: userMsg.content,
        personalityMode
      }, {
        headers: authHeaders
      });
      
      const { reply, emotion, intent, isCrisis, risk_level, confidence_score, languageDetected } = res.data;
      
      if (isCrisis || risk_level === 'High' || risk_level === 'Critical') {
        setCrisisAlert(true);
        setCrisisStep(1);
        setCrisisNotified(false);
      }
      
      const aiMsg: Message = { 
        role: 'assistant', 
        content: reply, 
        emotionDetected: emotion,
        intentDetected: intent,
        languageDetected: languageDetected,
        risk_level: risk_level,
        confidence_score: confidence_score,
        timestamp: new Date() 
      };

      setMessages(prev => [...prev, aiMsg]);
      setIsLoading(false);

      if (autoPlayVoice) {
        speakText(reply, languageDetected);
      }

    } catch (error) {
      console.error(error);
      setIsLoading(false);
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I lost my connection for a second. Can you repeat that?", timestamp: new Date() }]);
    }
  };

  const notifyEmergencyContacts = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('mindmate_token');
      const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};
      await axios.post(`${API_BASE}/api/emergency/notify`, {}, {
        headers: authHeaders
      });
      setCrisisNotified(true);
      setCrisisStep(3);
    } catch (error: any) {
      console.error(error);
      if (error.response?.status === 403) {
         alert("Emergency monitoring is currently disabled in your Settings. Please contact someone directly.");
      } else {
         alert("Unable to notify contacts automatically. Please use the helplines listed.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen w-full bg-slate-950 overflow-hidden">
      {/* Crisis Flow Overlay */}
      <AnimatePresence>
        {crisisAlert && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <Card className="max-w-lg w-full border-red-500 shadow-2xl bg-slate-900/90 text-white">
              <CardHeader className="bg-red-950/50 border-b border-red-900 pb-4">
                <CardTitle className="text-red-500 flex items-center gap-2 text-xl font-bold">
                  <ShieldAlert size={24} /> Support & Safety
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                {crisisStep === 1 && (
                  <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="space-y-4">
                    <p className="text-lg">It sounds like you are going through an incredibly difficult time. You don't have to face this alone.</p>
                    <div className="bg-slate-800 p-4 rounded-xl space-y-3">
                      <div className="font-bold text-lg">Emergency Helpline</div>
                      <div className="text-2xl text-indigo-400 font-extrabold">8968547783</div>
                      <p className="text-sm text-slate-400">Available 24/7. Free and confidential.</p>
                    </div>
                    <div className="bg-slate-800 p-4 rounded-xl space-y-3">
                      <div className="font-bold text-lg">Crisis Text Line</div>
                      <div className="text-xl font-bold">Text HOME to 741741</div>
                    </div>
                    <div className="flex gap-4 pt-4">
                      <button onClick={() => setCrisisAlert(false)} className="flex-1 px-4 py-3 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-xl transition">
                        I'm Okay
                      </button>
                      <button onClick={() => setCrisisStep(2)} className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg transition-all">
                        Get More Help
                      </button>
                    </div>
                  </motion.div>
                )}

                {crisisStep === 2 && (
                  <motion.div initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="space-y-6 py-4 text-center">
                    <PhoneCall size={48} className="mx-auto text-indigo-500 mb-4" />
                    <h3 className="text-2xl font-bold">Would you like us to notify your emergency contacts or doctor?</h3>
                    <p className="text-slate-400">If you have enabled Emergency Monitoring, we will securely send an alert to your trusted contacts via WhatsApp and SMS.</p>
                    <div className="flex gap-4 pt-4">
                      <button onClick={() => setCrisisAlert(false)} className="flex-1 px-4 py-3 bg-slate-700 hover:bg-slate-600 text-white font-medium rounded-xl transition">
                        No, skip this
                      </button>
                      <button onClick={notifyEmergencyContacts} disabled={isLoading} className="flex-1 bg-red-600 disabled:opacity-50 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg transition-all">
                        Yes, Notify Them
                      </button>
                    </div>
                  </motion.div>
                )}

                {crisisStep === 3 && (
                  <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="space-y-6 py-4 text-center">
                    <CheckCircle2 size={48} className="mx-auto text-emerald-500 mb-4" />
                    <h3 className="text-2xl font-bold text-emerald-500">Notifications Sent</h3>
                    <p className="text-slate-300">Your trusted contacts have been alerted. Please stay safe and keep talking to me if it helps.</p>
                    <button onClick={() => setCrisisAlert(false)} className="w-full mt-4 bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 px-4 rounded-xl transition">
                      Return to Chat
                    </button>
                  </motion.div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Left/Top: Spline Robot Animation */}
      <div className="lg:w-1/2 h-[40vh] lg:h-full relative overflow-hidden bg-slate-950 flex flex-col justify-between">
        <BackgroundGradientAnimation 
          containerClassName="absolute inset-0 z-0" 
          gradientBackgroundStart="rgb(31, 10, 89)"
          gradientBackgroundEnd="rgb(0, 5, 26)"
        />
        
        {/* Floating overlays for the robot to feel alive */}
        <div className="absolute inset-0 z-10 pointer-events-none bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />
        
        <div className="absolute inset-0 z-10">
          <SplineRobot scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode" />
        </div>

        {/* Personality Selector Overlay */}
        <div className="absolute top-4 left-4 right-4 z-20">
          <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/50 p-2 rounded-2xl flex gap-1 overflow-x-auto hide-scrollbar">
            {personalityModes.map((mode) => (
              <button
                key={mode.id}
                onClick={() => handlePersonalityChange(mode.id)}
                className={`flex-1 whitespace-nowrap px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  personalityMode === mode.id 
                    ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right/Bottom: Glassmorphism Chat Interface */}
      <div className="lg:w-1/2 flex-1 flex flex-col bg-slate-900/90 backdrop-blur-3xl border-l border-slate-800 relative z-20 shadow-2xl">
        <div className="flex-1 overflow-y-auto p-6 space-y-6 hide-scrollbar">
          <div className="text-center py-6">
            <h2 className="text-2xl font-bold text-white bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400">
              Your Companion
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              Currently acting as a <strong className="text-indigo-300">{personalityMode.toLowerCase()}</strong>.
            </p>
          </div>

          <AnimatePresence>
            {messages.map((msg, i) => (
              <motion.div 
                key={i} 
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[85%] rounded-3xl p-5 shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-gradient-to-br from-indigo-600 to-indigo-700 text-white rounded-br-sm' 
                    : 'bg-slate-800/80 backdrop-blur-md border border-slate-700/50 text-slate-100 rounded-bl-sm shadow-xl shadow-black/10'
                }`}>
                  <p className="whitespace-pre-wrap leading-relaxed text-[15px]">{msg.content}</p>
                  
                  {msg.role === 'assistant' && (msg.languageDetected || msg.emotionDetected || msg.intentDetected) && (
                    <div className="mt-4 flex gap-2 flex-wrap">
                      {msg.languageDetected && (
                        <span className="text-xs font-medium bg-slate-900/50 text-slate-300 px-3 py-1.5 rounded-full flex items-center gap-1.5 border border-slate-700">
                          <Globe size={12} className="text-indigo-400" />
                          {getLanguageName(msg.languageDetected)}
                        </span>
                      )}
                      {msg.emotionDetected && (
                        <span className="text-xs font-medium bg-indigo-900/40 text-indigo-300 px-3 py-1.5 rounded-full capitalize border border-indigo-500/30">
                          Mood: {msg.emotionDetected}
                        </span>
                      )}
                      {msg.intentDetected && (
                        <span className="text-xs font-medium bg-emerald-900/40 text-emerald-300 px-3 py-1.5 rounded-full capitalize border border-emerald-500/30">
                          Intent: {msg.intentDetected}
                        </span>
                      )}
                      {msg.risk_level && msg.risk_level !== 'Safe' && (
                        <span className={`text-xs font-medium px-3 py-1.5 rounded-full capitalize border ${
                          msg.risk_level === 'High' || msg.risk_level === 'Critical' ? 'bg-red-900/40 text-red-300 border-red-500/30' :
                          msg.risk_level === 'Moderate' ? 'bg-orange-900/40 text-orange-300 border-orange-500/30' :
                          'bg-blue-900/40 text-blue-300 border-blue-500/30'
                        }`}>
                          Risk: {msg.risk_level} {msg.confidence_score ? `(${(msg.confidence_score * 100).toFixed(0)}%)` : ''}
                        </span>
                      )}
                    </div>
                  )}

                  <div className={`flex items-center gap-2 mt-3 ${msg.role === 'user' ? 'justify-end' : 'justify-between'}`}>
                    {msg.role === 'assistant' && (
                      <button 
                        onClick={() => speakText(msg.content, msg.languageDetected)}
                        className="text-slate-400 hover:text-white transition p-1 rounded-full hover:bg-slate-700"
                        title="Read aloud"
                      >
                        <Volume2 size={14} />
                      </button>
                    )}
                    <span className="text-[10px] opacity-50 block">
                      {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isLoading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
              <div className="bg-slate-800/80 backdrop-blur-md border border-slate-700/50 rounded-3xl rounded-bl-sm p-4 shadow-sm flex gap-2 items-center">
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce delay-75"></div>
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce delay-150"></div>
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} className="h-4" />
        </div>

        {/* Input Area */}
        <div className="p-4 lg:p-6 bg-slate-900/80 backdrop-blur-xl border-t border-slate-800">
          <div className="flex gap-3 relative w-full bg-slate-950/50 p-1.5 rounded-full border border-slate-700/50 shadow-inner">
            <button
              onClick={toggleRecording}
              className={`p-3.5 rounded-full transition-all flex items-center justify-center z-10 ${
                isRecording 
                  ? 'bg-red-500/20 text-red-400 shadow-[0_0_15px_rgba(239,68,68,0.3)] animate-pulse' 
                  : 'text-slate-400 hover:text-indigo-400 hover:bg-slate-800'
              }`}
              title={isRecording ? "Stop Recording" : "Start Voice Input"}
            >
              {isRecording ? <MicOff size={20} /> : <Mic size={20} />}
            </button>

            <input 
              type="text" 
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendMessage()}
              placeholder={isRecording ? "Listening..." : "Share what's on your mind..."}
              className="flex-1 bg-transparent border-none focus:outline-none text-white text-[15px] placeholder:text-slate-500"
            />
            
            <button 
              onClick={sendMessage}
              disabled={isLoading || !input.trim()}
              className="bg-gradient-to-r from-indigo-500 to-cyan-500 disabled:opacity-50 hover:from-indigo-600 hover:to-cyan-600 text-white p-3.5 rounded-full shadow-lg shadow-indigo-500/25 transition-all flex items-center justify-center"
            >
              <Send size={20} className="ml-1" />
            </button>
          </div>
          <div className="text-center mt-4">
             <button
               onClick={() => setAutoPlayVoice(!autoPlayVoice)}
               className={`inline-flex items-center gap-2 text-xs transition-colors ${autoPlayVoice ? 'text-indigo-400' : 'text-slate-500'}`}
             >
               {autoPlayVoice ? <Volume2 size={14} /> : <VolumeX size={14} />}
               Auto-play Voice Responses {autoPlayVoice ? '(On)' : '(Off)'}
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIFriend;
