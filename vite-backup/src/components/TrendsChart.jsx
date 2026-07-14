import React, { useState, useMemo } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, BarChart, Bar, Cell
} from 'recharts';
import { LineChart, Activity, Thermometer, Wind, AlertCircle } from 'lucide-react';

export default function TrendsChart({ history, isDarkMode }) {
  const [activeTab, setActiveTab] = useState('temp'); // 'temp', 'gas', 'alerts'

  if (!history || history.length === 0) {
    return (
      <div className={`rounded-2xl p-5 border flex flex-col justify-between transition-all duration-300 ${
        isDarkMode ? 'glass text-white' : 'glass-light text-slate-800'
      }`}>
        <div className="flex items-center space-x-2.5 mb-4">
          <div className="bg-orange-500/10 p-2 rounded-xl text-orange-500">
            <Activity size={20} />
          </div>
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider">Environmental Sensor Trends</h2>
            <p className={`text-xs mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Analytics curves compiled from live database history
            </p>
          </div>
        </div>
        <div className="py-14 text-center text-xs font-semibold text-slate-500">
          No historical database ticks recorded on Firebase.
        </div>
      </div>
    );
  }

  const chartData = useMemo(() => {
    return history.map(item => {
      const date = item.timestamp > 1000000000 
        ? new Date(item.timestamp * 1000) 
        : new Date(Date.now() - (3600 * 24 * 1000) + (item.timestamp * 1000));
      
      return {
        time: date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        date: date.toLocaleDateString([], { month: 'short', day: 'numeric' }),
        temperature: item.temperature ?? 0,
        gas: item.gas ?? 0,
        fire: item.fire ? 1 : 0
      };
    });
  }, [history]);

  const alertsFrequencyData = useMemo(() => {
    const counts = {};
    chartData.forEach(item => {
      const key = item.date;
      counts[key] = (counts[key] || 0) + (item.fire ? 1 : 0);
    });

    const keys = Object.keys(counts);
    return keys.map(key => ({
      day: key,
      incidents: counts[key]
    }));
  }, [chartData]);

  // Premium custom tooltips
  const CustomTooltip = ({ active, payload, label, valName, unitColor }) => {
    if (active && payload && payload.length) {
      return (
        <div className={`p-3 rounded-xl border text-xs shadow-lg font-medium backdrop-blur-md ${
          isDarkMode ? 'bg-slate-950/90 border-slate-800 text-white' : 'bg-white/90 border-slate-200 text-slate-800'
        }`}>
          <p className="font-semibold mb-1 opacity-70">{label}</p>
          <p className={unitColor}>
            {valName}: <span className="font-mono font-bold">{payload[0].value}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className={`rounded-2xl p-5 border flex flex-col justify-between transition-all duration-300 ${
      isDarkMode ? 'glass text-white' : 'glass-light text-slate-800'
    }`}>
      {/* Component Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
            <Activity size={18} className="text-orange-500" />
            Environmental Sensor Trends
          </h2>
          <p className={`text-xs mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Analytics curves compiled from live database history
          </p>
        </div>

        {/* Tab Controls */}
        <div className={`flex rounded-xl p-1 text-xs border font-medium ${
          isDarkMode ? 'bg-slate-900 border-slate-700/60' : 'bg-slate-100 border-slate-200'
        }`}>
          <button
            onClick={() => setActiveTab('temp')}
            className={`px-3 py-1.5 rounded-lg transition-all duration-200 flex items-center gap-1.5 ${
              activeTab === 'temp' ? 'bg-orange-500 text-white shadow-md' : 'hover:opacity-80'
            }`}
          >
            <Thermometer size={12} />
            <span>Temp</span>
          </button>
          <button
            onClick={() => setActiveTab('gas')}
            className={`px-3 py-1.5 rounded-lg transition-all duration-200 flex items-center gap-1.5 ${
              activeTab === 'gas' ? 'bg-orange-500 text-white shadow-md' : 'hover:opacity-80'
            }`}
          >
            <Wind size={12} />
            <span>Gas/Smoke</span>
          </button>
          <button
            onClick={() => setActiveTab('alerts')}
            className={`px-3 py-1.5 rounded-lg transition-all duration-200 flex items-center gap-1.5 ${
              activeTab === 'alerts' ? 'bg-orange-500 text-white shadow-md' : 'hover:opacity-80'
            }`}
          >
            <AlertCircle size={12} />
            <span>Alerts Log</span>
          </button>
        </div>
      </div>

      {/* Recharts Container */}
      <div className="h-[250px] w-full mt-2">
        <ResponsiveContainer width="100%" height="100%">
          {activeTab === 'temp' ? (
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="tempGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} />
              <XAxis 
                dataKey="time" 
                stroke={isDarkMode ? '#94a3b8' : '#64748b'} 
                fontSize={10} 
                tickLine={false} 
              />
              <YAxis 
                stroke={isDarkMode ? '#94a3b8' : '#64748b'} 
                fontSize={10} 
                tickLine={false} 
                domain={['dataMin - 2', 'dataMax + 2']} 
              />
              <Tooltip content={<CustomTooltip valName="Temperature" unitColor="text-orange-400 font-bold" isDarkMode={isDarkMode} />} />
              <Area 
                type="monotone" 
                dataKey="temperature" 
                stroke="#f97316" 
                strokeWidth={2.5}
                fillOpacity={1} 
                fill="url(#tempGlow)" 
              />
            </AreaChart>
          ) : activeTab === 'gas' ? (
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="gasGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} />
              <XAxis 
                dataKey="time" 
                stroke={isDarkMode ? '#94a3b8' : '#64748b'} 
                fontSize={10} 
                tickLine={false} 
              />
              <YAxis 
                stroke={isDarkMode ? '#94a3b8' : '#64748b'} 
                fontSize={10} 
                tickLine={false} 
              />
              <Tooltip content={<CustomTooltip valName="Gas PPM" unitColor="text-cyan-400 font-bold" isDarkMode={isDarkMode} />} />
              <Area 
                type="monotone" 
                dataKey="gas" 
                stroke="#06b6d4" 
                strokeWidth={2.5}
                fillOpacity={1} 
                fill="url(#gasGlow)" 
              />
            </AreaChart>
          ) : (
            <BarChart data={alertsFrequencyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDarkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'} />
              <XAxis 
                dataKey="day" 
                stroke={isDarkMode ? '#94a3b8' : '#64748b'} 
                fontSize={10} 
                tickLine={false} 
              />
              <YAxis 
                stroke={isDarkMode ? '#94a3b8' : '#64748b'} 
                fontSize={10} 
                tickLine={false} 
                allowDecimals={false} 
              />
              <Tooltip content={<CustomTooltip valName="Fire Alerts" unitColor="text-red-400 font-bold" isDarkMode={isDarkMode} />} />
              <Bar dataKey="incidents" radius={[4, 4, 0, 0]}>
                {alertsFrequencyData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.incidents > 0 ? '#ef4444' : (isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)')} 
                  />
                ))}
              </Bar>
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
