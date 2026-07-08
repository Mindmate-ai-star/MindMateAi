import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Send, AlertTriangle, Globe, Mic, Volume2, MicOff } from 'lucide-react';
import axios from 'axios';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  emotionDetected?: string;
  intentDetected?: string;
  languageDetected?: string;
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

// Add Web Speech API type support
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

const ChatInterface = () => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hello! I'm your Mental Wellness Assistant. How are you feeling today?", timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [crisisAlert, setCrisisAlert] = useState(false);
  const [currentEmotion, setCurrentEmotion] = useState('neutral');
  const [isRecording, setIsRecording] = useState(false);
  const [autoPlayVoice, setAutoPlayVoice] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Initialize speech recognition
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
      window.speechSynthesis.cancel(); // Cancel any ongoing speech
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
      const res = await axios.post('http://localhost:5000/api/chat/message', { 
        message: userMsg.content
        // language is no longer sent, backend auto-detects it
      }, {
        headers: { 'user-id': '1' } // Mock auth
      });
      
      const { reply, emotion, intent, isCrisis, languageDetected } = res.data;
      
      if (isCrisis) setCrisisAlert(true);
      if (emotion) setCurrentEmotion(emotion);
      
      const aiMsg: Message = { 
        role: 'assistant', 
        content: reply, 
        emotionDetected: emotion,
        intentDetected: intent,
        languageDetected: languageDetected,
        timestamp: new Date() 
      };

      setMessages(prev => [...prev, aiMsg]);
      setIsLoading(false);

      // Auto speak the response if enabled
      if (autoPlayVoice) {
        speakText(reply, languageDetected);
      }

    } catch (error) {
      console.error(error);
      setIsLoading(false);
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I'm having trouble connecting right now. Please try again later.", timestamp: new Date() }]);
    }
  };

  return (
    <div className="flex h-[calc(100vh-73px)] w-full">
      {/* Left: Chat History Mock */}
      <div className="w-64 border-r bg-slate-50 dark:bg-slate-900 hidden md:flex flex-col p-4">
        <h3 className="font-bold mb-4">Past Sessions</h3>
        <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400 flex-1">
          <div className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded cursor-pointer">Yesterday - Feeling Anxious</div>
          <div className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded cursor-pointer">Monday - Work Stress</div>
        </div>
        <div className="mt-auto border-t pt-4">
          <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
            <input 
              type="checkbox" 
              checked={autoPlayVoice}
              onChange={(e) => setAutoPlayVoice(e.target.checked)}
              className="rounded"
            />
            Auto-play Voice Output
          </label>
        </div>
      </div>

      {/* Center: Chat Window */}
      <div className="flex-1 flex flex-col relative bg-white dark:bg-slate-950">
        {crisisAlert && (
          <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <Card className="max-w-lg w-full border-red-500 shadow-2xl">
              <CardHeader className="bg-red-50 dark:bg-red-950/30 border-b border-red-100 dark:border-red-900 pb-4">
                <CardTitle className="text-red-600 dark:text-red-500 flex items-center gap-2 text-xl font-bold">
                  <AlertTriangle size={24} /> Emergency Support Needed
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <p className="text-lg">It sounds like you are going through an incredibly difficult time. You don't have to face this alone.</p>
                <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-xl space-y-3">
                  <div className="font-bold text-lg">National Suicide Prevention Lifeline</div>
                  <div className="text-2xl text-indigo-600 font-extrabold">988</div>
                  <p className="text-sm text-slate-500">Available 24/7. Free and confidential.</p>
                </div>
                <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-xl space-y-3">
                  <div className="font-bold text-lg">Crisis Text Line</div>
                  <div className="text-xl font-bold">Text HOME to 741741</div>
                </div>
                <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-xl space-y-3">
                  <div className="font-bold text-lg">Emergency Contacts</div>
                  <div className="text-md font-semibold text-slate-700 dark:text-slate-300">Mom: (555) 123-4567</div>
                  <div className="text-md font-semibold text-slate-700 dark:text-slate-300">Best Friend: (555) 987-6543</div>
                </div>
                <button className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2">
                  <AlertTriangle size={20} />
                  Contact Your Counselor Now
                </button>
                <div className="flex justify-end pt-4">
                  <button onClick={() => setCrisisAlert(false)} className="px-4 py-2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200">
                    Close this alert
                  </button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[70%] rounded-2xl p-4 shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-indigo-600 text-white rounded-br-none' 
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-bl-none'
              }`}>
                <p className="whitespace-pre-wrap">{msg.content}</p>
                
                {/* Badges for AI Responses */}
                {msg.role === 'assistant' && (msg.languageDetected || msg.emotionDetected || msg.intentDetected) && (
                  <div className="mt-3 flex gap-2 flex-wrap">
                    {msg.languageDetected && (
                      <span className="text-[10px] font-medium bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 px-2 py-1 rounded-full flex items-center gap-1">
                        <Globe size={10} />
                        {getLanguageName(msg.languageDetected)}
                      </span>
                    )}
                    {msg.emotionDetected && (
                      <span className="text-[10px] font-medium bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-2 py-1 rounded-full capitalize">
                        Mood: {msg.emotionDetected}
                      </span>
                    )}
                    {msg.intentDetected && (
                      <span className="text-[10px] font-medium bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 px-2 py-1 rounded-full capitalize">
                        Intent: {msg.intentDetected}
                      </span>
                    )}
                    {/* Read Message Button */}
                    <button 
                      onClick={() => speakText(msg.content, msg.languageDetected)}
                      className="text-[10px] font-medium bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 px-2 py-1 rounded-full flex items-center gap-1 hover:bg-slate-300"
                    >
                      <Volume2 size={10} /> Read
                    </button>
                  </div>
                )}

                <span className="text-[10px] opacity-70 mt-2 block">
                  {msg.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </span>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl rounded-bl-none p-4 flex gap-1 items-center">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-75"></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-150"></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 border-t bg-white dark:bg-slate-950">
          <div className="flex gap-2 relative">
            <button
              onClick={toggleRecording}
              className={`p-3 rounded-full transition absolute left-2 top-2 bottom-2 flex items-center justify-center z-10 ${
                isRecording ? 'bg-red-100 text-red-600 animate-pulse' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              title={isRecording ? "Stop Recording" : "Start Voice Input"}
            >
              {isRecording ? <MicOff size={18} /> : <Mic size={18} />}
            </button>

            <input 
              type="text" 
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendMessage()}
              placeholder={isRecording ? "Listening..." : "Type how you're feeling..."}
              className="flex-1 py-4 pl-14 pr-14 bg-slate-50 dark:bg-slate-900 border rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            
            <button 
              onClick={sendMessage}
              disabled={isLoading || !input.trim()}
              className="bg-indigo-600 disabled:opacity-50 hover:bg-indigo-700 text-white p-3 rounded-full transition absolute right-2 top-2 bottom-2 flex items-center justify-center"
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Right: Mood Insights */}
      <div className="w-80 border-l bg-slate-50 dark:bg-slate-900 p-4 hidden lg:flex flex-col gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Current Mood</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl capitalize font-bold text-indigo-600">{currentEmotion}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Recommended</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc pl-4 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>Consider practicing 10 minutes of mindfulness meditation.</li>
              <li>A short walk outside might help clear your mind.</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ChatInterface;
