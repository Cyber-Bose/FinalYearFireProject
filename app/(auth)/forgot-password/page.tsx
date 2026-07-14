'use client';

import React, { useState } from 'react';
import { GlassCard } from '@/components/ui/glass-card';
import { AlertCircle, CheckCircle2, ChevronLeft, Flame } from 'lucide-react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!email) {
      setError('Please enter your email address.');
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      // Simulate password reset flow success
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setSuccess(true);
      setEmail('');
    } catch (err: any) {
      console.error('Simulated forgot password reset error:', err);
      setError('Failed to send password reset email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden bg-[#080B13] p-4">
      {/* Background gradients */}
      <div className="absolute inset-0 bg-gradient-to-tr from-red-950/20 via-slate-950 to-orange-950/20 animate-pulse-slow" />
      <div className="absolute -top-40 -left-40 h-[600px] w-[600px] bg-orange-600/10 rounded-full blur-[120px]" />
      <div className="absolute -bottom-40 -right-40 h-[600px] w-[600px] bg-rose-600/10 rounded-full blur-[120px]" />

      <GlassCard className="w-full max-w-md p-8 border-slate-700/20 shadow-2xl relative z-10" delay={0.1}>
        
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 bg-gradient-to-tr from-orange-500 to-red-600 rounded-2xl text-slate-955 shadow-lg mb-4">
            <Flame size={28} className="animate-pulse" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            Reset Zonal Access Key
          </h2>
          <p className="text-xs text-slate-400 mt-2 font-medium">
            Enter your work email to receive password reset instructions
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl flex items-center gap-2 mb-4 font-semibold">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-xl flex items-center gap-2 mb-4 font-semibold">
            <CheckCircle2 size={16} />
            <span>Reset instructions sent! Check your inbox.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Work Email Address
            </label>
            <input
              type="email"
              placeholder="e.g. admin@ignisguard.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-955/45 border border-slate-700/30 rounded-xl text-sm focus:outline-none focus:border-orange-500 text-white font-medium"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 mt-4 bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 disabled:from-orange-500/50 disabled:to-red-600/50 text-slate-955 hover:text-black font-extrabold text-sm rounded-xl shadow-lg transition active:scale-[0.98] flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {loading ? (
              <span className="h-4 w-4 border-2 border-slate-955 border-t-transparent rounded-full animate-spin" />
            ) : (
              <span>Send Reset Instructions</span>
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition"
          >
            <ChevronLeft size={14} />
            <span>Back to Login</span>
          </Link>
        </div>

      </GlassCard>
    </div>
  );
}
