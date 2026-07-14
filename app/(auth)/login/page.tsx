'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/firebase/auth';
import { GlassCard } from '@/components/ui/glass-card';
import { Flame, AlertCircle, Eye, EyeOff, ShieldCheck, UserCheck } from 'lucide-react';
import Link from 'next/link';

function LoginFormContent() {
  const { user, role, loading, signIn, signUp } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // Default selected role from routing context
  const targetRole = (searchParams.get('role') || 'user') as 'admin' | 'user';

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  // Automatically redirect user to respective dashboard if already authenticated
  useEffect(() => {
    if (!loading && user && role && role !== 'guest') {
      if (role === 'admin') {
        router.replace('/admin');
      } else {
        router.replace('/user');
      }
    }
  }, [user, role, loading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setFormError('Please enter both email and password.');
      return;
    }
    if (password.length < 6) {
      setFormError('Password must be at least 6 characters long.');
      return;
    }

    setFormError('');
    setFormLoading(true);

    try {
      if (isSignUp) {
        // Register user and set role in Firestore
        await signUp(email, password, targetRole);
        // Auth state listener handles redirect
      } else {
        // Sign in
        const loggedInRole = await signIn(email, password);
        if (loggedInRole === 'admin') {
          router.replace('/admin');
        } else {
          router.replace('/user');
        }
      }
    } catch (err: any) {
      console.error(err);
      let errMsg = 'Authentication failed. Please verify credentials.';
      if (err.code === 'auth/email-already-in-use') {
        errMsg = 'This email is already registered in the directory.';
      } else if (err.code === 'auth/invalid-credential' || err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found') {
        errMsg = 'Invalid credentials. Please verify your email and password.';
      } else if (err.message) {
        errMsg = err.message;
      }
      setFormError(errMsg);
      setFormLoading(false);
    }
  };

  return (
    <GlassCard className="w-full max-w-md p-8 border-slate-700/20 shadow-2xl relative z-10" delay={0.1}>
      {/* Station Logo & Titles */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center p-3 bg-gradient-to-tr from-orange-500 to-red-600 rounded-2xl text-slate-950 shadow-lg mb-4">
          <Flame size={28} className="animate-pulse" />
        </div>
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center justify-center gap-1.5">
          IGNIS-GUARD <span className="text-orange-500 font-light text-xs tracking-widest border border-orange-500/20 rounded px-1.5 uppercase bg-orange-500/5">Command Center</span>
        </h2>
        
        {/* Selected target role indicator */}
        <div className="inline-flex items-center gap-1.5 mt-3 px-3 py-1 rounded-md bg-white/5 border border-slate-800 text-[10px] font-mono tracking-wider text-slate-350 uppercase">
          {targetRole === 'admin' ? (
            <>
              <ShieldCheck size={11} className="text-orange-500" />
              <span>Target: Admin Clearance</span>
            </>
          ) : (
            <>
              <UserCheck size={11} className="text-emerald-400" />
              <span>Target: Standard User</span>
            </>
          )}
        </div>
        
        <p className="text-xs text-slate-400 mt-3 font-medium">
          {isSignUp 
            ? 'Register security credentials to access Ignis-Guard SOC'
            : 'Authorize email and credentials to enter live monitoring'
          }
        </p>
      </div>

      {formError && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl flex items-center gap-2 mb-6 font-semibold">
          <AlertCircle size={16} className="shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email Field */}
        <div className="space-y-1 text-left">
          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1">Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={formLoading}
            placeholder="operator@ignisguard.com"
            className="w-full px-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-orange-500 font-medium placeholder-slate-600 transition"
          />
        </div>

        {/* Password Field */}
        <div className="space-y-1 text-left">
          <div className="flex justify-between items-center pl-1">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Password</label>
            {!isSignUp && (
              <Link href="/forgot-password" className="text-[9px] font-bold text-orange-450 hover:text-orange-400 uppercase tracking-wider">
                Forgot?
              </Link>
            )}
          </div>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={formLoading}
              placeholder="••••••••"
              className="w-full px-4 py-3 bg-slate-950/60 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-orange-500 font-medium placeholder-slate-600 transition"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-350 cursor-pointer"
            >
              {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
        </div>

        {/* Submit Action */}
        <button
          type="submit"
          disabled={formLoading}
          className="w-full py-3.5 mt-2 bg-gradient-to-r from-[#ff6b00] to-[#ff8c1a] hover:opacity-95 disabled:opacity-50 text-black font-black text-xs rounded-xl shadow-lg transition active:scale-[0.98] cursor-pointer disabled:cursor-not-allowed uppercase tracking-wider"
        >
          {formLoading ? 'Connecting...' : (isSignUp ? 'Create Directory Account' : 'Authenticate Console')}
        </button>
      </form>

      {/* Switch between Sign In / Sign Up */}
      <div className="text-center mt-6 pt-5 border-t border-slate-900/60">
        <button
          onClick={() => {
            setIsSignUp(!isSignUp);
            setFormError('');
          }}
          className="text-[11px] font-bold text-slate-450 hover:text-slate-200 transition cursor-pointer"
        >
          {isSignUp 
            ? 'Already registered? Log In' 
            : "First time operator? Create Credentials"
          }
        </button>
      </div>

      <div className="text-center mt-4">
        <Link
          href="/get-started"
          className="text-[10px] font-bold text-slate-500 hover:text-slate-350 transition"
        >
          Change Access Role
        </Link>
      </div>
    </GlassCard>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden bg-[#080B13] p-4 font-sans">
      {/* Background visual gradient mesh layers */}
      <div className="absolute inset-0 bg-gradient-to-tr from-red-950/20 via-slate-950 to-orange-950/20 animate-pulse-slow animate-duration-3000" />
      <div className="absolute -top-40 -left-40 h-[600px] w-[600px] bg-orange-600/10 rounded-full blur-[120px]" />
      <div className="absolute -bottom-40 -right-40 h-[600px] w-[600px] bg-[#ff6b00]/10 rounded-full blur-[120px]" />

      <Suspense fallback={
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs text-slate-400 font-mono tracking-widest uppercase animate-pulse">Connecting to IGNIS-GUARD...</span>
        </div>
      }>
        <LoginFormContent />
      </Suspense>
    </div>
  );
}
