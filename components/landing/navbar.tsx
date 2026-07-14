'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Features', href: '#features' },
    { name: 'How It Works', href: '#how-it-works' },
    { name: 'Technology', href: '#technology' },
    { name: 'Statistics', href: '#statistics' },
  ];

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled 
          ? 'bg-[#080B13]/90 backdrop-blur-md border-b border-white/5 py-4' 
          : 'bg-transparent py-6'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="p-2 bg-slate-900 border border-slate-800 rounded-xl text-[#ff6b00] shadow-[0_0_15px_rgba(255,107,0,0.15)] group-hover:scale-105 transition-transform">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="animate-spin-slow">
              <circle cx="12" cy="12" r="10"/>
              <path d="m14.31 8 5.74 9.94"/>
              <path d="M9.69 8h11.48"/>
              <path d="m7.38 12 5.74-9.94"/>
              <path d="M9.69 16 3.95 6.06"/>
              <path d="M14.31 16H2.83"/>
              <path d="m16.62 12-5.74 9.94"/>
            </svg>
          </div>
          <div className="flex flex-col text-left">
            <span className="font-black text-xs sm:text-sm tracking-widest text-white uppercase">IGNIS-GUARD</span>
            <span className="text-[7px] sm:text-[8px] uppercase tracking-wider text-emerald-400 font-extrabold">Active SOC Command</span>
          </div>
        </Link>

        {/* Center Nav Links */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="text-xs font-bold text-slate-400 hover:text-slate-200 uppercase tracking-wider transition duration-200"
            >
              {link.name}
            </a>
          ))}
        </nav>

        {/* Right CTA / Sign In */}
        <div className="flex items-center gap-4 sm:gap-6">
          <Link
            href="/get-started"
            className="text-xs font-bold text-slate-400 hover:text-slate-200 uppercase tracking-wider transition duration-200"
          >
            Sign In
          </Link>
          <Link
            href="/get-started"
            className="px-4 py-2.5 sm:px-5 sm:py-3 bg-gradient-to-r from-[#ff6b00] to-[#ff8c1a] hover:opacity-95 text-black font-black text-[10px] sm:text-xs rounded-xl transition active:scale-[0.98] shadow-[0_0_20px_rgba(255,107,0,0.15)] uppercase tracking-wider"
          >
            Get Started
          </Link>
        </div>
      </div>
    </motion.header>
  );
}
