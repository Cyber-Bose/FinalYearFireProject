import React from 'react';
import { Layers, HelpCircle, HardDrive, Cpu } from 'lucide-react';

export default function DeviceSelector({ currentDevice, onSelectDevice, isDarkMode }) {
  const devices = [
    { id: 'esp32_hardware', name: 'ESP32 Live IoT Node', type: 'hardware', desc: 'Active physical system' },
    { id: 'simulated_a', name: 'Simulated IoT Node A', type: 'simulated', desc: 'Mock warehouse sensor' },
    { id: 'simulated_b', name: 'Simulated IoT Node B', type: 'simulated', desc: 'Mock server room monitor' }
  ];

  return (
    <div className={`rounded-2xl p-5 border transition-colors duration-300 ${
      isDarkMode ? 'glass text-white' : 'glass-light text-slate-800'
    }`}>
      {/* Selector Header */}
      <div className="mb-4">
        <h2 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
          <Layers size={18} className="text-orange-500" />
          Device Node Selector
        </h2>
        <p className={`text-xs mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
          Select active device node for command telemetry
        </p>
      </div>

      {/* Grid of Nodes */}
      <div className="grid grid-cols-1 gap-2.5">
        {devices.map((device) => {
          const isActive = currentDevice === device.id;
          return (
            <button
              key={device.id}
              onClick={() => onSelectDevice(device.id)}
              className={`flex items-center justify-between p-3.5 rounded-xl border text-left transition-all ${
                isActive 
                  ? 'bg-gradient-to-r from-orange-600 to-orange-500 border-orange-400 text-white shadow-md'
                  : isDarkMode 
                    ? 'bg-slate-900/40 border-slate-800/80 hover:bg-slate-900/80' 
                    : 'bg-slate-50 border-slate-100 hover:bg-slate-100/85'
              }`}
            >
              <div className="flex items-center space-x-3.5">
                <div className={`p-2 rounded-lg ${
                  isActive 
                    ? 'bg-white/20' 
                    : isDarkMode ? 'bg-slate-800' : 'bg-slate-200'
                }`}>
                  {device.type === 'hardware' ? (
                    <Cpu size={16} className={isActive ? 'text-white' : 'text-orange-500'} />
                  ) : (
                    <HardDrive size={16} className={isActive ? 'text-white' : 'text-cyan-500'} />
                  )}
                </div>
                <div>
                  <h4 className="text-xs font-bold tracking-tight">{device.name}</h4>
                  <span className={`text-[10px] font-medium opacity-80 ${isActive ? 'text-white' : 'text-slate-500'}`}>
                    {device.desc}
                  </span>
                </div>
              </div>

              {/* Status Badge */}
              <div className="flex items-center space-x-1.5 text-[9px] font-bold uppercase tracking-wider">
                <span className={`h-1.5 w-1.5 rounded-full ${
                  device.type === 'hardware' 
                    ? 'bg-emerald-400 animate-pulse' 
                    : 'bg-purple-400 animate-pulse'
                }`} />
                <span className={isActive ? 'text-white' : 'text-slate-400'}>
                  {device.type === 'hardware' ? 'Live' : 'Simulated'}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
