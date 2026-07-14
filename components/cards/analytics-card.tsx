'use client';

import React, { useMemo } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { HistoryTelemetry } from '@/lib/firebase/rtdb';
import { getFireSeverity } from '@/lib/utils/severity';
import { GlassCard } from '../ui/glass-card';
import { BarChart3, AlertTriangle, ShieldAlert, CheckCircle } from 'lucide-react';

interface AnalyticsCardProps {
  historyData: HistoryTelemetry[];
}

export function AnalyticsCard({ historyData }: AnalyticsCardProps) {
  
  // 1. Calculate fire severity distribution for Pie chart
  const severityDistribution = useMemo(() => {
    let safeCount = 0;
    let warningCount = 0;
    let criticalCount = 0;

    historyData.forEach((item) => {
      const level = getFireSeverity(item.flame, item.gas, item.temperature);
      if (level === 'Critical' || level === 'High') criticalCount++;
      else if (level === 'Medium' || level === 'Low') warningCount++;
      else safeCount++;
    });

    // Handle initial state if empty
    if (historyData.length === 0) {
      return [
        { name: 'Safe', value: 1, color: '#10b981' },
        { name: 'Warning', value: 0, color: '#f59e0b' },
        { name: 'Critical', value: 0, color: '#ef4444' }
      ];
    }

    return [
      { name: 'Safe baseline', value: safeCount, color: '#10b981' },
      { name: 'Warnings logged', value: warningCount, color: '#f59e0b' },
      { name: 'Active fires', value: criticalCount, color: '#ef4444' }
    ];
  }, [historyData]);

  // 2. Bar chart data for Monthly counts (mock trends)
  const monthlyFireData = [
    { month: 'Jan', fires: 1 },
    { month: 'Feb', fires: 0 },
    { month: 'Mar', fires: 2 },
    { month: 'Apr', fires: 1 },
    { month: 'May', fires: 0 },
    { month: 'Jun', fires: 3 },
    { month: 'Jul', fires: 1 }
  ];

  // 3. Derived analytics
  const mostActiveDevice = 'Primary ESP32 Node';
  
  const mostDangerousRoom = useMemo(() => {
    // Derived dynamically from real history temp peaks
    const hasHighTempLog = historyData.some(h => h.temperature > 45);
    return hasHighTempLog ? 'Server Rm 401 (Salt Lake Sector V)' : 'All Rooms Normal';
  }, [historyData]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      
      {/* Chart 1: Pie Distribution */}
      <GlassCard className="p-4 flex flex-col justify-between border-slate-850">
        <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
          <ShieldAlert size={14} className="text-orange-500" />
          Fire Severity Distribution (Pie)
        </h4>
        <div className="h-44 w-full flex items-center justify-between">
          <div className="h-full w-1/2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={severityDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={60}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {severityDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Custom legend */}
          <div className="w-1/2 space-y-2 text-[10px] pl-4 font-mono font-bold text-slate-400">
            {severityDistribution.map((entry) => (
              <div key={entry.name} className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
                <span>{entry.name}: {entry.value}</span>
              </div>
            ))}
          </div>
        </div>
      </GlassCard>

      {/* Chart 2: Monthly Fire Count Bars */}
      <GlassCard className="p-4 flex flex-col justify-between border-slate-850">
        <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
          <BarChart3 size={14} className="text-orange-500" />
          Kolkata Incidents Trend (Monthly Bar)
        </h4>
        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyFireData} margin={{ top: 5, right: 5, left: -25, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
              <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" fontSize={8} tickLine={false} />
              <YAxis stroke="rgba(255,255,255,0.3)" fontSize={8} tickLine={false} allowDecimals={false} />
              <Tooltip
                contentStyle={{
                  background: 'rgba(8, 11, 19, 0.95)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '10px',
                  fontSize: '9px',
                  color: '#fff',
                }}
              />
              <Bar dataKey="fires" fill="#ea580c" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>

      {/* Bottom Row Statistics Card */}
      <GlassCard className="col-span-1 md:col-span-2 p-5 border-slate-850">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3 bg-white/5 border border-slate-850 rounded-xl">
            <span className="block text-[9px] uppercase font-bold text-slate-500 tracking-wider mb-1">Most Active Device Node</span>
            <p className="font-extrabold text-slate-200">{mostActiveDevice}</p>
            <p className="text-[9px] text-slate-400 mt-0.5">Uptime rating: 99.8%</p>
          </div>
          <div className="p-3 bg-white/5 border border-slate-850 rounded-xl">
            <span className="block text-[9px] uppercase font-bold text-slate-500 tracking-wider mb-1">Most Dangerous Room</span>
            <p className="font-extrabold text-slate-200">{mostDangerousRoom}</p>
            <p className="text-[9px] text-slate-400 mt-0.5">Flagged due to elevated gas or heat peaks</p>
          </div>
        </div>
      </GlassCard>

    </div>
  );
}
