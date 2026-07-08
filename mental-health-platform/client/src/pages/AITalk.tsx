import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';

const AITalk = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [aiResponse, setAiResponse] = useState('I am here to listen. Speak whenever you are ready.');
  const [isSpeaking, setIsSpeaking] = useState(false);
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
      const res = await axios.post('http://localhost:5000/api/chat/message', { 
        message: text,
      }, {
        headers: { 'user-id': '1' }
      });
      
      const reply = res.data.reply;
      setAiResponse(reply);
      speakText(reply, res.data.languageDetected);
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

  return (
    <div className="flex flex-col items-center justify-center h-screen w-full bg-slate-950 text-white relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full mix-blend-screen filter blur-[100px] animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-600/20 rounded-full mix-blend-screen filter blur-[100px] animate-pulse" style={{ animationDelay: '2s' }}></div>

      <div className="z-10 flex flex-col items-center justify-center max-w-2xl w-full px-6 text-center space-y-12">
        
        {/* Visualizer / Avatar area */}
        <div className="relative flex items-center justify-center w-64 h-64">
          {/* Ripple effects when speaking */}
          {isSpeaking && (
            <>
              <motion.div 
                animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }} 
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 rounded-full bg-indigo-500/30"
              />
              <motion.div 
                animate={{ scale: [1, 1.8, 1], opacity: [0.3, 0, 0.3] }} 
                transition={{ duration: 2.5, repeat: Infinity, ease: "linear", delay: 0.5 }}
                className="absolute inset-0 rounded-full bg-cyan-500/20"
              />
            </>
          )}
          
          <div className={\`w-40 h-40 rounded-full flex items-center justify-center shadow-2xl transition-all duration-700 \${isSpeaking ? 'bg-gradient-to-tr from-indigo-500 to-cyan-400 shadow-indigo-500/50' : 'bg-slate-800'}\`}>
             <Volume2 size={48} className={\`\${isSpeaking ? 'text-white' : 'text-slate-500'}\`} />
          </div>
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
            className={\`p-6 rounded-full shadow-2xl transition-all duration-300 \${
              isListening 
                ? 'bg-red-500 hover:bg-red-600 shadow-red-500/40 animate-pulse' 
                : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/40'
            }\`}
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
