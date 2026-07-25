import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, VolumeX, ShieldAlert, PhoneCall, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { SplineScene } from "@/components/ui/splite";
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';

const API_BASE = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:8000' : '');

const AITalk = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [aiResponse, setAiResponse] = useState('I am here to listen. Speak whenever you are ready.');
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  // Crisis Alert State
  const [crisisAlert, setCrisisAlert] = useState(false);
  const [crisisStep, setCrisisStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;

      recognitionRef.current.onresult = (event: any) => {
        let currentTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            handleFinalTranscript(event.results[i][0].transcript);
          } else {
            currentTranscript += event.results[i][0].transcript;
            setTranscript(currentTranscript);
          }
        }
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
    
    // Initial greeting
    speakText(aiResponse);
  }, []);

  const handleFinalTranscript = async (text: string) => {
    setTranscript(text);
    setIsListening(false);
    
    try {
      setAiResponse('Thinking...');
      const token = localStorage.getItem('mindmate_token');
      const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await axios.post(`${API_BASE}/api/chat/message`, { 
        message: text,
      }, {
        headers: authHeaders
      });
      
      const { reply, languageDetected, isCrisis, risk_level } = res.data;
      if (isCrisis || risk_level === 'High' || risk_level === 'Critical') {
        setCrisisAlert(true);
        setCrisisStep(1);
      }
      setAiResponse(reply);
      speakText(reply, languageDetected);
    } catch (e) {
      console.error(e);
      setAiResponse('I am having trouble connecting. Could you please repeat that?');
      speakText('I am having trouble connecting. Could you please repeat that?');
    }
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setTranscript('');
      try {
        recognitionRef.current?.start();
        setIsListening(true);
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
      
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      window.speechSynthesis.speak(utterance);
    }
  };

  const notifyEmergencyContacts = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('mindmate_token');
      const authHeaders = token ? { Authorization: `Bearer ${token}` } : {};
      await axios.post(`${API_BASE}/api/emergency/notify`, {}, { headers: authHeaders });
      setCrisisStep(3);
    } catch (error: any) {
      console.error(error);
      alert("Unable to notify contacts automatically. Please use the helplines listed.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen w-full bg-slate-950 text-white relative overflow-hidden">
      
      {/* Crisis Overlay */}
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
                    <h3 className="text-2xl font-bold">Would you like us to notify your emergency contacts?</h3>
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

      {/* Background blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full mix-blend-screen filter blur-[100px] animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-600/20 rounded-full mix-blend-screen filter blur-[100px] animate-pulse" style={{ animationDelay: '2s' }}></div>

      <div className="z-10 flex flex-col items-center justify-center max-w-2xl w-full px-6 text-center space-y-12">
        
        {/* Visualizer / Avatar area */}
        <div className="relative flex items-center justify-center w-full h-80">
          <SplineScene 
            scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode"
            className="w-full h-full"
          />
        </div>

        {/* Text Display */}
        <div className="space-y-6 min-h-[160px] flex flex-col justify-center">
          <p className="text-2xl md:text-3xl font-light leading-relaxed text-slate-200">
            {aiResponse}
          </p>
          {transcript && (
            <p className="text-lg text-indigo-300 italic">
              "{transcript}"
            </p>
          )}
        </div>

        {/* Controls */}
        <div className="pt-8 flex flex-col items-center gap-4">
          <button
            onClick={toggleListening}
            className={`p-6 rounded-full shadow-2xl transition-all duration-300 ${
              isListening 
                ? 'bg-red-500 hover:bg-red-600 shadow-red-500/40 animate-pulse' 
                : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/40'
            }`}
          >
            {isListening ? <MicOff size={32} className="text-white" /> : <Mic size={32} className="text-white" />}
          </button>
          <span className="text-slate-400 text-sm font-medium uppercase tracking-widest">
            {isListening ? 'Tap to Stop' : 'Tap to Speak'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default AITalk;
