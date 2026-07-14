'use client';

import React, { useState } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { HistoryTelemetry } from '@/lib/firebase/rtdb';
import { getSmokeDensity } from '@/lib/utils/smoke';
import { GlassCard } from '@/components/ui/glass-card';

interface LiveChartsProps {
  historyData: HistoryTelemetry[];
}

export function LiveCharts({ historyData }: LiveChartsProps) {
  const [timeRange, setTimeRange] = useState<'1h' | '24h' | '7d'>('1h');

  const chartData = React.useMemo(() => {
    // Determine slice based on time range
    let subset = historyData;
    if (timeRange === '1h') {
      subset = historyData.slice(-8); // 8 data points
    } else if (timeRange === '24h') {
      subset = historyData.slice(-24); // 24 data points
    } else {
      subset = historyData.slice(-48); // 48 data points (longer history simulated)
    }

    return subset.map((item) => ({
      time: new Date(item.timestamp * 1000).toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit'
      }),
      temperature: item.temperature,
      humidity: item.humidity,
      gas: item.gas,
      smoke: getSmokeDensity(item.gas),
    }));
  }, [historyData, timeRange]);

  const renderAreaChart = (
    title: string,
    dataKey: string,
    strokeColor: string,
    unit: string,
    gradientId: string
  ) => {
    return (
      <GlassCard className="p-4 flex flex-col justify-between border-slate-850">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {title} ({unit})
          </h4>
          <span className="text-[8px] font-semibold text-slate-500 uppercase tracking-widest">Live Feed</span>
        </div>
        <div className="h-44 w-full">
          {chartData.length === 0 ? (
            <div className="h-full flex items-center justify-center text-[10px] text-slate-500 font-mono tracking-widest">
              WAITING FOR TELEMETRY STREAM...
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={strokeColor} stopOpacity={0.25}/>
                    <stop offset="95%" stopColor={strokeColor} stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.02)" />
                <XAxis 
                  dataKey="time" 
                  stroke="rgba(255, 255, 255, 0.25)" 
                  fontSize={8} 
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis 
                  stroke="rgba(255, 255, 255, 0.25)" 
                  fontSize={8}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: 'rgba(8, 11, 19, 0.92)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '12px',
                    fontSize: '10px',
                    color: '#f8fafc',
                    backdropFilter: 'blur(10px)',
                    boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.35)'
                  }}
                  itemStyle={{ color: strokeColor }}
                  labelStyle={{ color: '#94a3b8', fontWeight: 'bold' }}
                />
                <Area
                  type="monotone"
                  dataKey={dataKey}
                  stroke={strokeColor}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill={`url(#${gradientId})`}
                  dot={{ r: 1.5, fill: strokeColor, strokeWidth: 0 }}
                  activeDot={{ r: 3.5, strokeWidth: 0 }}
                  isAnimationActive={true}
                  animationDuration={500}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </GlassCard>
    );
  };

  return (
    <div className="space-y-4">
      {/* Time Range Toolbar */}
      <div className="flex justify-end">
        <div className="flex bg-slate-950 border border-slate-800 rounded-xl p-1 gap-1">
          {(['1h', '24h', '7d'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-3 py-1 text-[9px] font-extrabold rounded-lg uppercase tracking-wider transition cursor-pointer ${
                timeRange === range
                  ? 'bg-orange-500 text-slate-950 font-bold'
                  : 'text-slate-500 hover:text-slate-350'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {renderAreaChart('Temperature Profile', 'temperature', '#f97316', '°C', 'tempGrad')}
        {renderAreaChart('Humidity Curve', 'humidity', '#10b981', '%', 'humidGrad')}
        {renderAreaChart('MQ-2 Gas Readings', 'gas', '#06b6d4', 'PPM', 'gasGrad')}
        {renderAreaChart('Derived Smoke Level', 'smoke', '#ec4899', '%', 'smokeGrad')}
      </div>
    </div>
  );
}
