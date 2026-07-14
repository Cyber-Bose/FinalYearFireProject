import React, { useState } from 'react';
import { ShieldAlert, User, Shield, Lock, Eye, EyeOff, Loader2, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Auth({ onLogin }) {
  const [activeTab, setActiveTab] = useState('user'); // 'user' or 'admin'
  
  // Credentials for Normal User
  const [userEmail, setUserEmail] = useState('user@ignisguard.com');
  const [userPassword, setUserPassword] = useState('user123');
  
  // Credentials for Admin
  const [adminEmail, setAdminEmail] = useState('admin@ignisguard.com');
  const [adminPassword, setAdminPassword] = useState('admin123');

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const email = activeTab === 'user' ? userEmail : adminEmail;
    const password = activeTab === 'user' ? userPassword : adminPassword;

    // Simulated network delay for authentication
    setTimeout(() => {
      setLoading(false);
      
      if (activeTab === 'user') {
        if (email.trim() && password === 'user123') {
          onLogin({ email, role: 'user', name: email.split('@')[0] });
        } else {
          setError('Invalid user credentials. Hint: Password is "user123"');
        }
      } else {
        if (email === 'admin@ignisguard.com' && password === 'admin123') {
          onLogin({ email, role: 'admin', name: 'Ignis Admin' });
        } else {
          setError('Invalid administrator credentials. Hint: Use default credentials');
        }
      }
    }, 1200);
  };

  const handleQuickLogin = (role) => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      if (role === 'user') {
        onLogin({ email: 'user@ignisguard.com', role: 'user', name: 'user' });
      } else {
        onLogin({ email: 'admin@ignisguard.com', role: 'admin', name: 'Ignis Admin' });
      }
    }, 500);
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-[#080B13] text-white p-4 font-sans overflow-hidden">
      
      {/* Background Animated Gradient Mesh */}
      <div className="absolute inset-0 bg-mesh opacity-80" />
      
      {/* Glow Rings background */}
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-orange-600/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-red-600/10 rounded-full blur-[100px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md z-10"
      >
        {/* Main Logo Header */}
        <div className="text-center mb-8">
          <div className="inline-flex bg-gradient-to-tr from-orange-500 to-red-600 p-3 rounded-2xl text-white shadow-xl shadow-red-950/20 mb-4 animate-pulse">
            <ShieldAlert size={36} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-orange-500 via-red-500 to-amber-500 bg-clip-text text-transparent">
            IGNIS-GUARD
          </h1>
          <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold mt-1">
            Emergency Command & Telemetry Center
          </p>
        </div>

        {/* Auth Glassmorphism Container */}
        <div className="glass rounded-3xl p-6 sm:p-8 border border-white/10 shadow-2xl relative overflow-hidden">
          
          {/* Top Tabs */}
          <div className="flex bg-slate-950/40 rounded-2xl p-1 mb-6 border border-white/5">
            <button
              onClick={() => {
                setActiveTab('user');
                setError('');
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold rounded-xl transition-all duration-300 ${
                activeTab === 'user'
                  ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <User size={16} />
              Normal Login
            </button>
            <button
              onClick={() => {
                setActiveTab('admin');
                setError('');
              }}
              className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold rounded-xl transition-all duration-300 ${
                activeTab === 'admin'
                  ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Shield size={16} />
              Admin Portal
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: activeTab === 'user' ? -15 : 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: activeTab === 'user' ? 15 : -15 }}
              transition={{ duration: 0.2 }}
            >
              <h2 className="text-lg font-bold mb-1 text-slate-200">
                {activeTab === 'user' ? 'Emergency Responder Access' : 'Administrator Control panel'}
              </h2>
              <p className="text-xs text-slate-400 mb-5">
                {activeTab === 'user' 
                  ? 'Access live fire data feeds and submit crowdfunded reports.'
                  : 'Configure emergency alerts, manage contacts and toggle telemetry simulator.'}
              </p>

              {/* Login Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                
                {/* Email Input */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                      <User size={16} />
                    </span>
                    <input
                      type="email"
                      required
                      value={activeTab === 'user' ? userEmail : adminEmail}
                      onChange={(e) => activeTab === 'user' ? setUserEmail(e.target.value) : setAdminEmail(e.target.value)}
                      placeholder={activeTab === 'user' ? 'user@ignisguard.com' : 'admin@ignisguard.com'}
                      className="w-full pl-10 pr-4 py-3 bg-slate-950/50 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-orange-500 transition-all font-medium placeholder:text-slate-600"
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                      <Lock size={16} />
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={activeTab === 'user' ? userPassword : adminPassword}
                      onChange={(e) => activeTab === 'user' ? setUserPassword(e.target.value) : setAdminPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-10 py-3 bg-slate-950/50 border border-white/10 rounded-xl text-white text-sm focus:outline-none focus:border-orange-500 transition-all font-medium placeholder:text-slate-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Error Banner */}
                {error && (
                  <motion.div 
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-xs text-red-400 font-semibold"
                  >
                    {error}
                  </motion.div>
                )}

                {/* Login Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center py-3 px-4 bg-gradient-to-r from-orange-500 via-red-500 to-amber-500 text-white rounded-xl font-bold text-sm shadow-lg shadow-orange-500/15 hover:opacity-95 disabled:opacity-50 transition-all active:scale-[0.98]"
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="animate-spin mr-2" />
                      Authenticating Command Space...
                    </>
                  ) : (
                    activeTab === 'user' ? 'Secure Login as User' : 'Sign In as Administrator'
                  )}
                </button>
              </form>
            </motion.div>
          </AnimatePresence>

          {/* Quick Demo Info Alert */}
          <div className="mt-6 pt-5 border-t border-white/5 flex flex-col gap-3">
            <div className="flex gap-2 text-[11px] text-slate-400 bg-white/[0.02] border border-white/5 rounded-xl p-2.5">
              <Info size={14} className="text-orange-500 shrink-0 mt-0.5" />
              <span>
                <strong>Demo Mode Active:</strong> Standard credentials are pre-configured. Select a tab and click Login directly, or use the quick access options below.
              </span>
            </div>

            {/* Quick Login Buttons */}
            <div className="grid grid-cols-2 gap-3 mt-1">
              <button
                onClick={() => handleQuickLogin('user')}
                className="py-2 px-3 text-xs bg-slate-900/60 hover:bg-slate-900 border border-white/5 rounded-lg text-slate-300 font-semibold hover:border-slate-800 transition-all text-center"
              >
                Quick User Access
              </button>
              <button
                onClick={() => handleQuickLogin('admin')}
                className="py-2 px-3 text-xs bg-slate-900/60 hover:bg-slate-900 border border-white/5 rounded-lg text-slate-300 font-semibold hover:border-slate-800 transition-all text-center"
              >
                Quick Admin Access
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
