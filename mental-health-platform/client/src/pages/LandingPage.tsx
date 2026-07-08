import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Brain, HeartPulse, Shield, MessageCircle, Activity, BookOpen, Star } from 'lucide-react';
import { BackgroundGradientAnimation } from '../components/ui/background-gradient-animation';
import { SplineScene } from '../components/ui/SplineScene';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 relative w-full overflow-x-hidden">
      
      {/* Hero Section with Spline and Gradient */}
      <section className="relative w-full min-h-screen flex items-center overflow-hidden">
        <BackgroundGradientAnimation
          gradientBackgroundStart="rgb(79, 70, 229)" // Primary: #4F46E5
          gradientBackgroundEnd="rgb(6, 182, 212)"   // Secondary: #06B6D4
          firstColor="79, 70, 229"
          secondColor="6, 182, 212"
          thirdColor="34, 197, 94" // Accent: #22C55E
          fourthColor="255, 255, 255"
          fifthColor="100, 100, 255"
          className="absolute inset-0 z-0"
        />

        <div className="container mx-auto px-6 lg:px-12 relative z-10 flex flex-col-reverse lg:flex-row items-center justify-between mt-20 lg:mt-0">
          <div className="w-full lg:w-1/2 text-center lg:text-left text-white mt-10 lg:mt-0 glassmorphism p-8 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl">
            <h1 className="text-5xl lg:text-7xl font-extrabold mb-6 leading-tight drop-shadow-md">
              Your AI Companion for <span className="text-green-300">Mental Wellness</span>
            </h1>
            <p className="text-xl mb-10 text-white/90 leading-relaxed font-medium">
              MindMate uses advanced AI to understand your emotions, provide empathetic support across multiple languages, and help you track your mental health journey.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
              <Link 
                to="/register" 
                className="bg-white text-indigo-600 hover:bg-gray-100 font-bold py-4 px-8 rounded-full transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center gap-2 w-full sm:w-auto justify-center"
              >
                Get Started Free <ArrowRight size={20} />
              </Link>
              <Link 
                to="/login" 
                className="bg-transparent border-2 border-white text-white hover:bg-white/20 font-bold py-4 px-8 rounded-full transition-all duration-300 w-full sm:w-auto text-center"
              >
                Log In
              </Link>
            </div>
          </div>
          <div className="w-full lg:w-1/2 h-[500px] lg:h-[700px] flex items-center justify-center drop-shadow-2xl">
             <SplineScene scene="https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode" className="w-full h-full" />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-gray-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Comprehensive Mental Health Support</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">Everything you need to monitor and improve your emotional well-being in one secure platform.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow border border-gray-100">
              <div className="w-14 h-14 bg-indigo-100 rounded-xl flex items-center justify-center mb-6 text-indigo-600">
                <MessageCircle size={28} />
              </div>
              <h3 className="text-2xl font-bold mb-3">Multilingual AI Chat</h3>
              <p className="text-gray-600">Converse naturally in 10+ languages. Our AI detects emotions and provides empathetic, culturally-aware responses.</p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow border border-gray-100">
              <div className="w-14 h-14 bg-cyan-100 rounded-xl flex items-center justify-center mb-6 text-cyan-600">
                <Shield size={28} />
              </div>
              <h3 className="text-2xl font-bold mb-3">Crisis Detection</h3>
              <p className="text-gray-600">Real-time monitoring for crisis indicators with immediate routing to professional emergency support.</p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow border border-gray-100">
              <div className="w-14 h-14 bg-green-100 rounded-xl flex items-center justify-center mb-6 text-green-600">
                <Activity size={28} />
              </div>
              <h3 className="text-2xl font-bold mb-3">Mood Tracking</h3>
              <p className="text-gray-600">Visualize your emotional journey with daily mood logs and intuitive dashboard analytics.</p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow border border-gray-100">
              <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center mb-6 text-purple-600">
                <BookOpen size={28} />
              </div>
              <h3 className="text-2xl font-bold mb-3">Journal Analyzer</h3>
              <p className="text-gray-600">Write freely. Our AI analyzes your journal entries to track stress levels and provide personalized wellness tips.</p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow border border-gray-100">
              <div className="w-14 h-14 bg-pink-100 rounded-xl flex items-center justify-center mb-6 text-pink-600">
                <Brain size={28} />
              </div>
              <h3 className="text-2xl font-bold mb-3">Hugging Face Powered</h3>
              <p className="text-gray-600">Driven by 5 state-of-the-art NLP models for translation, semantic understanding, and emotion classification.</p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-shadow border border-gray-100">
              <div className="w-14 h-14 bg-orange-100 rounded-xl flex items-center justify-center mb-6 text-orange-600">
                <HeartPulse size={28} />
              </div>
              <h3 className="text-2xl font-bold mb-3">Secure & Private</h3>
              <p className="text-gray-600">Your data is stored securely using enterprise-grade Microsoft SQL Server with strict privacy protocols.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Previews Section */}
      <section className="py-24 bg-white relative overflow-hidden">
        <div className="container mx-auto px-6 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-16 mb-24">
            <div className="w-full lg:w-1/2">
              <h2 className="text-4xl font-bold mb-6">Understand Your Emotions</h2>
              <p className="text-xl text-gray-600 mb-8">Our AI chat preview analyzes the sentiment of your conversation instantly, adapting its tone to provide the best comfort.</p>
              <ul className="space-y-4">
                <li className="flex items-center gap-3"><div className="w-2 h-2 rounded-full bg-indigo-600"></div> Emotional Intelligence</li>
                <li className="flex items-center gap-3"><div className="w-2 h-2 rounded-full bg-indigo-600"></div> Language Agnostic</li>
                <li className="flex items-center gap-3"><div className="w-2 h-2 rounded-full bg-indigo-600"></div> 24/7 Availability</li>
              </ul>
            </div>
            <div className="w-full lg:w-1/2 bg-gray-100 p-8 rounded-3xl shadow-inner border border-gray-200">
               <div className="bg-white rounded-2xl shadow-lg p-6 max-w-md mx-auto relative transform rotate-2">
                 <div className="flex gap-4 mb-4">
                   <div className="w-10 h-10 rounded-full bg-gray-200 flex-shrink-0"></div>
                   <div className="bg-gray-100 p-3 rounded-2xl rounded-tl-none text-gray-700">Je me sens vraiment stressé aujourd'hui...</div>
                 </div>
                 <div className="flex gap-4 mb-4 flex-row-reverse">
                   <div className="w-10 h-10 rounded-full bg-indigo-600 flex-shrink-0 flex items-center justify-center text-white"><Brain size={20} /></div>
                   <div className="bg-indigo-600 p-3 rounded-2xl rounded-tr-none text-white">Je suis désolé d'entendre ça. Prenons une grande respiration ensemble. Qu'est-ce qui vous préoccupe?</div>
                 </div>
                 <div className="absolute -right-6 -bottom-6 bg-white shadow-xl rounded-xl p-3 border border-gray-100 flex items-center gap-2 transform -rotate-6">
                   <span className="text-xl">😰</span> <span className="font-bold text-gray-700">Stress Detected</span>
                 </div>
               </div>
            </div>
          </div>

          <div className="flex flex-col-reverse lg:flex-row items-center gap-16">
            <div className="w-full lg:w-1/2 bg-gradient-to-br from-indigo-50 to-cyan-50 p-8 rounded-3xl border border-indigo-100">
               <div className="bg-white rounded-2xl shadow-lg p-6 max-w-md mx-auto">
                 <h4 className="font-bold text-gray-800 mb-4">Weekly Mood Trend</h4>
                 <div className="flex items-end gap-2 h-32 mb-2">
                   <div className="w-1/7 bg-indigo-200 h-[40%] rounded-t-md"></div>
                   <div className="w-1/7 bg-indigo-300 h-[60%] rounded-t-md"></div>
                   <div className="w-1/7 bg-indigo-400 h-[30%] rounded-t-md"></div>
                   <div className="w-1/7 bg-indigo-500 h-[80%] rounded-t-md"></div>
                   <div className="w-1/7 bg-indigo-400 h-[50%] rounded-t-md"></div>
                   <div className="w-1/7 bg-indigo-600 h-[90%] rounded-t-md relative">
                     <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs py-1 px-2 rounded">Peak</div>
                   </div>
                   <div className="w-1/7 bg-indigo-500 h-[70%] rounded-t-md"></div>
                 </div>
                 <div className="flex justify-between text-xs text-gray-500">
                   <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                 </div>
               </div>
            </div>
            <div className="w-full lg:w-1/2">
              <h2 className="text-4xl font-bold mb-6">Track Your Progress</h2>
              <p className="text-xl text-gray-600 mb-8">Log your daily mood and anxiety levels. Watch your progress over time with beautiful, interactive charts.</p>
              <Link to="/register" className="text-indigo-600 font-bold flex items-center gap-2 hover:text-indigo-800">
                Start tracking now <ArrowRight size={20} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-indigo-900 text-white">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold text-center mb-16">Stories of Growth</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white/10 p-8 rounded-2xl backdrop-blur-sm border border-white/20">
              <div className="flex text-yellow-400 mb-4"><Star fill="currentColor" /><Star fill="currentColor" /><Star fill="currentColor" /><Star fill="currentColor" /><Star fill="currentColor" /></div>
              <p className="italic mb-6">"MindMate has completely changed how I manage my anxiety. Being able to chat in Spanish and have it truly understand my feelings is incredible."</p>
              <p className="font-bold">- Maria G.</p>
            </div>
            <div className="bg-white/10 p-8 rounded-2xl backdrop-blur-sm border border-white/20">
              <div className="flex text-yellow-400 mb-4"><Star fill="currentColor" /><Star fill="currentColor" /><Star fill="currentColor" /><Star fill="currentColor" /><Star fill="currentColor" /></div>
              <p className="italic mb-6">"The journal analyzer helps me see patterns I didn't notice before. It gives me tangible advice based exactly on what I wrote that day."</p>
              <p className="font-bold">- David T.</p>
            </div>
            <div className="bg-white/10 p-8 rounded-2xl backdrop-blur-sm border border-white/20">
              <div className="flex text-yellow-400 mb-4"><Star fill="currentColor" /><Star fill="currentColor" /><Star fill="currentColor" /><Star fill="currentColor" /><Star fill="currentColor" /></div>
              <p className="italic mb-6">"When I hit a low point, the crisis detection stepped in and helped me find a hotline immediately. It's a lifesaver, literally."</p>
              <p className="font-bold">- Anonymous</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ & Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 border-b border-gray-800 pb-8">
            <div className="col-span-1 md:col-span-2">
              <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2"><Brain className="text-indigo-500" /> MindMate</h3>
              <p className="max-w-xs">Your AI-powered mental health companion. Empathetic, secure, and always here for you.</p>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Features</h4>
              <ul className="space-y-2">
                <li><Link to="#" className="hover:text-white transition-colors">AI Chat</Link></li>
                <li><Link to="#" className="hover:text-white transition-colors">Mood Tracking</Link></li>
                <li><Link to="#" className="hover:text-white transition-colors">Journal Analyzer</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-bold mb-4">Legal</h4>
              <ul className="space-y-2">
                <li><Link to="#" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link to="#" className="hover:text-white transition-colors">Terms of Service</Link></li>
                <li><Link to="#" className="hover:text-white transition-colors">Emergency Info</Link></li>
              </ul>
            </div>
          </div>
          <div className="text-center">
            <p>&copy; {new Date().getFullYear()} MindMate. All rights reserved. This is not a replacement for professional medical advice.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
