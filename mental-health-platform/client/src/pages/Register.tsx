import React from 'react';
import { BackgroundGradientAnimation } from '../components/ui/background-gradient-animation';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Link } from 'react-router-dom';

const Register = () => {
  return (
    <div className="flex h-screen w-full relative">
      <div className="absolute inset-0 z-0">
        <BackgroundGradientAnimation />
      </div>
      <div className="relative z-10 flex flex-1 items-center justify-center">
        <Card className="w-full max-w-md mx-4 shadow-2xl">
          <CardHeader>
            <CardTitle className="text-center text-3xl font-bold">Create Account</CardTitle>
            <p className="text-center text-slate-500 mt-2">Start your mental wellness journey</p>
          </CardHeader>
          <CardContent>
            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Full Name</label>
                <input type="text" className="w-full p-3 border rounded-md focus:ring-2 focus:ring-indigo-500 outline-none dark:bg-slate-800 dark:border-slate-700" placeholder="John Doe" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Email</label>
                <input type="email" className="w-full p-3 border rounded-md focus:ring-2 focus:ring-indigo-500 outline-none dark:bg-slate-800 dark:border-slate-700" placeholder="you@example.com" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Password</label>
                <input type="password" className="w-full p-3 border rounded-md focus:ring-2 focus:ring-indigo-500 outline-none dark:bg-slate-800 dark:border-slate-700" placeholder="••••••••" />
              </div>
              <button type="button" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-md transition shadow-lg">
                Create Account
              </button>
            </form>
            <p className="text-center text-sm mt-6 text-slate-500">
              Already have an account? <Link to="/login" className="text-indigo-600 hover:underline font-medium">Login</Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Register;
