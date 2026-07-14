'use client';

import React from 'react';
import { Navbar } from '@/components/landing/navbar';
import { Hero } from '@/components/landing/hero';
import { Features } from '@/components/landing/features';
import { HowItWorks } from '@/components/landing/how-it-works';
import { DashboardPreview } from '@/components/landing/preview';
import { Stats } from '@/components/landing/stats';
import { CTA } from '@/components/landing/cta';
import { Footer } from '@/components/landing/footer';

export default function Home() {
  return (
    <div className="bg-[#080B13] min-h-screen text-white relative scroll-smooth selection:bg-[#ff6b00]/30 selection:text-white">
      <Navbar />
      <Hero />
      <Features />
      <HowItWorks />
      <DashboardPreview />
      <Stats />
      <CTA />
      <Footer />
    </div>
  );
}
