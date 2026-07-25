import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, AlertCircle, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { GoogleLogin as GoogleLoginButton } from '@react-oauth/google';
import { api } from '../services/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await api.login(usernameOrEmail, password);
      localStorage.setItem('mindmate_token', response.access_token);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Incorrect credentials. Please verify and retry.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute inset-0 bg-glow-blue blur-3xl opacity-35 pointer-events-none" />
      <div className="absolute inset-0 grid-bg-dark opacity-10 pointer-events-none" />

      {/* Main card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md z-10"
      >
        {/* Brand logo */}
        <div className="flex justify-center items-center space-x-2 cursor-pointer mb-8" onClick={() => navigate('/')}>
          <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white font-extrabold shadow-md shadow-primary/20">
            M
          </div>
          <span className="font-extrabold text-xl bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent font-sans">
            MindMate AI
          </span>
        </div>

        <Card className="bg-slate-900/40 border-slate-800/80 shadow-2xl">
          <CardHeader className="text-center pb-2 border-0">
            <CardTitle className="text-2xl font-extrabold">Welcome Back</CardTitle>
            <CardDescription className="text-xs">
              Sign in to your personal mental wellness dashboard
            </CardDescription>
          </CardHeader>
          
          <CardContent className="p-6 pt-2">
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/25 flex items-start space-x-3 text-red-400 text-xs font-semibold">
                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Username Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 block">Username or Email</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={usernameOrEmail}
                    onChange={(e) => setUsernameOrEmail(e.target.value)}
                    placeholder="Enter your registered name or email"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-sm font-medium text-white placeholder-slate-500 focus:outline-none focus:border-primary/50 transition-colors"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-300 block">Password</label>
                  <span className="text-[10px] text-primary hover:text-accent font-semibold cursor-pointer">
                    Forgot password?
                  </span>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-950/60 border border-slate-800 text-sm font-medium text-white placeholder-slate-500 focus:outline-none focus:border-primary/50 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors focus:outline-none"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-primary to-accent hover:opacity-95 font-bold text-sm shadow-md shadow-primary/10 flex items-center justify-center space-x-2 transition-all mt-6 disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="relative flex items-center py-2">
                <div className="flex-grow border-t border-slate-700"></div>
                <span className="flex-shrink-0 mx-4 text-slate-500 text-xs">Or continue with</span>
                <div className="flex-grow border-t border-slate-700"></div>
              </div>

              <div className="flex justify-center">
                <GoogleLoginButton
                  onSuccess={async (credentialResponse) => {
                    try {
                      if (credentialResponse.credential) {
                        setLoading(true);
                        const res = await api.googleAuth(credentialResponse.credential);
                        localStorage.setItem('mindmate_token', res.access_token);
                        navigate('/dashboard');
                      }
                    } catch (e: any) {
                      setError(e.message || 'Google Login failed');
                      setLoading(false);
                    }
                  }}
                  onError={() => {
                    setError('Google Login was unsuccessful');
                  }}
                  useOneTap
                />
              </div>
            </form>

            <div className="mt-6 text-center">
              <p className="text-xs text-slate-400 font-medium">
                Don't have an account?{' '}
                <Link to="/register" className="text-primary hover:text-accent font-bold transition-colors">
                  Create one now
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default Login;
