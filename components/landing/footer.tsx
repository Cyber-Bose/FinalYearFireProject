'use client';

import React from 'react';
import Link from 'next/link';

export function Footer() {
  const productLinks = [
    { name: 'Features', href: '#features' },
    { name: 'Operations Flow', href: '#how-it-works' },
    { name: 'Dashboard View', href: '/get-started' },
  ];

  const companyLinks = [
    { name: 'Safety Strategy', href: '#technology' },
    { name: 'Headquarters contacts', href: '/get-started' },
  ];

  const legalLinks = [
    { name: 'Privacy Policy', href: '#' },
    { name: 'Terms of Service', href: '#' },
  ];

  return (
    <footer className="w-full bg-[#05060a] border-t border-white/5 py-12 px-6 relative z-10 text-slate-500 font-sans">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        
        {/* Brand Column */}
        <div className="md:col-span-5 space-y-4 text-left">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="p-2 bg-slate-900 border border-slate-800 rounded-xl text-[#ff6b00]">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="animate-spin-slow">
                <circle cx="12" cy="12" r="10"/>
                <path d="m14.31 8 5.74 9.94"/>
                <path d="M9.69 8h11.48"/>
                <path d="m7.38 12 5.74-9.94"/>
                <path d="M9.69 16 3.95 6.06"/>
                <path d="M14.31 16H2.83"/>
                <path d="m16.62 12-5.74 9.94"/>
              </svg>
            </div>
            <span className="font-black text-xs tracking-widest text-white uppercase">IGNIS-GUARD</span>
          </Link>
          <p className="text-[10px] text-slate-450 leading-relaxed font-semibold max-w-sm">
            Protecting industrial complexes, multi-family high rises, and commercial sectors with immediate IoT sensor processing and failsafe cellular notification networks.
          </p>
        </div>

        {/* Links Navigation Columns */}
        <div className="md:col-span-7 grid grid-cols-3 gap-6 text-left">
          {/* Product */}
          <div className="space-y-3.5">
            <span className="block text-[9px] font-black uppercase tracking-widest text-white font-mono">Product</span>
            <ul className="space-y-2 text-[10px] font-bold">
              {productLinks.map((link, idx) => (
                <li key={idx}>
                  <Link href={link.href} className="hover:text-slate-200 transition">{link.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div className="space-y-3.5">
            <span className="block text-[9px] font-black uppercase tracking-widest text-white font-mono">Company</span>
            <ul className="space-y-2 text-[10px] font-bold">
              {companyLinks.map((link, idx) => (
                <li key={idx}>
                  <Link href={link.href} className="hover:text-slate-200 transition">{link.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div className="space-y-3.5">
            <span className="block text-[9px] font-black uppercase tracking-widest text-white font-mono">Legal</span>
            <ul className="space-y-2 text-[10px] font-bold">
              {legalLinks.map((link, idx) => (
                <li key={idx}>
                  <Link href={link.href} className="hover:text-slate-200 transition">{link.name}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

      </div>

      {/* Bottom status and Copyright section */}
      <div className="max-w-7xl mx-auto mt-12 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-[9px] font-mono uppercase tracking-widest">
        <span>© 2026 IGNIS-GUARD EMERGENCY SOC CENTER • ALL RIGHTS RESERVED</span>
        
        {/* Live operational status marker */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-white/2 border border-white/5 text-emerald-400 font-bold">
          <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E] animate-pulse" />
          <span>System Status: Operational</span>
        </div>
      </div>
    </footer>
  );
}
