import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sliders, X, Radio, HelpCircle, AlertCircle, Database, Check } from 'lucide-react';
import { ref, set } from 'firebase/database';
import { db } from '../firebase/config';

export default function Simulator({ isDarkMode, onSimulateLocal, isFirebaseConnected }) {
  const [isOpen, setIsOpen] = useState(false);
  const [syncToFirebase, setSyncToFirebase] = useState(false);

  // Default values
  const [simFire, setSimFire] = useState(false);
  const [simFlame, setSimFlame] = useState(false);
  const [simGas, setSimGas] = useState(408);
  const [simTemp, setSimTemp] = useState(30.9);
  const [simHum, setSimHum] = useState(83.7);
  const [simGpsFix, setSimGpsFix] = useState(false);
  const [simLat, setSimLat] = useState(22.5726);
  const [simLng, setSimLng] = useState(88.3639);

  const pushUpdate = async (updatedValues) => {
    // Notify parent to update local dashboard context
    onSimulateLocal(updatedValues);

    // If sync mode is active and DB connected, write directly to Firebase live node
    if (syncToFirebase && isFirebaseConnected) {
      try {
        const liveRef = ref(db, 'FireDetection/Live');
        await set(liveRef, {
          fire: updatedValues.fire,
          flame: updatedValues.flame,
          gas: updatedValues.gas,
          temperature: updatedValues.temperature,
          humidity: updatedValues.humidity,
          gpsFix: updatedValues.gpsFix,
          latitude: updatedValues.latitude,
          longitude: updatedValues.longitude,
          satellites: updatedValues.satellites,
          googleMaps: updatedValues.gpsFix 
            ? `https://maps.google.com/?q=${updatedValues.latitude},${updatedValues.longitude}` 
            : 'Not Available',
          timestamp: Math.round(Date.now() / 1000)
        });
      } catch (err) {
        console.error("Failed to upload simulated data to Firebase", err);
      }
    }
  };

  const handleToggleFire = (val) => {
    setSimFire(val);
    // If fire is toggled, also toggle flame & elevate gas/temp as a convenience helper
    const nextFlame = val ? true : simFlame;
    const nextGas = val ? Math.max(simGas, 1350) : simGas;
    const nextTemp = val ? Math.max(simTemp, 48.5) : simTemp;
    
    if (val) {
      setSimFlame(nextFlame);
      setSimGas(nextGas);
      setSimTemp(nextTemp);
    }
    
    pushUpdate({
      fire: val,
      flame: nextFlame,
      gas: nextGas,
      temperature: nextTemp,
      humidity: simHum,
      gpsFix: simGpsFix,
      latitude: simLat,
      longitude: simLng,
      satellites: simGpsFix ? 8 : 0
    });
  };

  const handleGasChange = (e) => {
    const val = parseInt(e.target.value);
    setSimGas(val);
    
    // Automatically trigger logical fire alarm condition: gas > 1200 && temp > 45
    const shouldAlarm = simFlame || (val > 1200 && simTemp > 45.0);
    setSimFire(shouldAlarm);
    
    pushUpdate({
      fire: shouldAlarm,
      flame: simFlame,
      gas: val,
      temperature: simTemp,
      humidity: simHum,
      gpsFix: simGpsFix,
      latitude: simLat,
      longitude: simLng,
      satellites: simGpsFix ? 8 : 0
    });
  };

  const handleTempChange = (e) => {
    const val = parseFloat(e.target.value);
    setSimTemp(val);
    
    // Trigger alarm condition
    const shouldAlarm = simFlame || (simGas > 1200 && val > 45.0);
    setSimFire(shouldAlarm);

    pushUpdate({
      fire: shouldAlarm,
      flame: simFlame,
      gas: simGas,
      temperature: val,
      humidity: simHum,
      gpsFix: simGpsFix,
      latitude: simLat,
      longitude: simLng,
      satellites: simGpsFix ? 8 : 0
    });
  };

  const handleToggleGps = (val) => {
    setSimGpsFix(val);
    // Introduce variance in coordinates to show transition
    const nextLat = val ? 22.5750 + (Math.random() - 0.5) * 0.002 : 0;
    const nextLng = val ? 88.3620 + (Math.random() - 0.5) * 0.002 : 0;
    
    if (val) {
      setSimLat(nextLat);
      setSimLng(nextLng);
    } else {
      setSimLat(0);
      setSimLng(0);
    }

    pushUpdate({
      fire: simFire,
      flame: simFlame,
      gas: simGas,
      temperature: simTemp,
      humidity: simHum,
      gpsFix: val,
      latitude: val ? nextLat : 0,
      longitude: val ? nextLng : 0,
      satellites: val ? 8 : 0
    });
  };

  return (
    <>
      {/* Floating Toggle FAB Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-[600] flex items-center justify-center p-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-full shadow-2xl transition hover:scale-105 active:scale-95 border border-purple-500/20"
        title="Open IoT Telemetry Simulator"
      >
        <Sliders size={20} className="animate-pulse" />
      </button>

      {/* Slide-out Control Drawer */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[1000] flex justify-end bg-black/40 backdrop-blur-xs">
            {/* Modal clickout zone */}
            <div className="flex-grow" onClick={() => setIsOpen(false)} />
            
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 24, stiffness: 220 }}
              className={`w-full max-w-sm h-full shadow-2xl p-5 border-l flex flex-col justify-between overflow-y-auto ${
                isDarkMode ? 'bg-[#0E1326] border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'
              }`}
            >
              {/* Header */}
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-gray-500/10">
                  <div className="flex items-center space-x-2">
                    <Sliders size={20} className="text-purple-500" />
                    <h3 className="text-sm font-bold uppercase tracking-wider">
                      IoT Node Telemetry Simulator
                    </h3>
                  </div>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-1 rounded-lg hover:bg-gray-500/10"
                  >
                    <X size={18} />
                  </button>
                </div>

                {/* Database Synced Warning Banner */}
                <div className={`mt-4 p-3 rounded-xl border text-[11px] flex flex-col gap-2 ${
                  syncToFirebase 
                    ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' 
                    : isDarkMode ? 'bg-slate-900/60 border-slate-800 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold flex items-center gap-1">
                      <Database size={13} />
                      Sync directly with Firebase RTDB
                    </span>
                    <input
                      type="checkbox"
                      checked={syncToFirebase}
                      onChange={(e) => setSyncToFirebase(e.target.checked)}
                      className="rounded accent-purple-500"
                    />
                  </div>
                  {syncToFirebase && (
                    <span className="leading-relaxed text-[10px] opacity-90">
                      ⚠️ WARNING: This will overwrite live values under `/FireDetection/Live`. Use this to test Twilio SMS triggers end-to-end!
                    </span>
                  )}
                </div>

                {/* Control Panel Parameters */}
                <div className="space-y-5 mt-6 text-xs font-semibold">
                  
                  {/* Fire Alarm Trigger switch */}
                  <div className="flex items-center justify-between p-3 rounded-xl border border-red-500/20 bg-red-500/5">
                    <div className="flex flex-col">
                      <span>Fire Decision State</span>
                      <span className="text-[10px] font-normal text-red-400/80">Overrides logical evaluations</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={simFire}
                      onChange={(e) => handleToggleFire(e.target.checked)}
                      className="h-4 w-8 rounded-full accent-red-500 cursor-pointer"
                    />
                  </div>

                  {/* IR Flame digital status */}
                  <div className="flex items-center justify-between">
                    <span>IR Flame Sensor Detection</span>
                    <input
                      type="checkbox"
                      checked={simFlame}
                      onChange={(e) => {
                        setSimFlame(e.target.checked);
                        const nextFire = e.target.checked || (simGas > 1200 && simTemp > 45.0);
                        setSimFire(nextFire);
                        pushUpdate({
                          fire: nextFire,
                          flame: e.target.checked,
                          gas: simGas,
                          temperature: simTemp,
                          humidity: simHum,
                          gpsFix: simGpsFix,
                          latitude: simLat,
                          longitude: simLng,
                          satellites: simGpsFix ? 8 : 0
                        });
                      }}
                      className="accent-orange-500 cursor-pointer"
                    />
                  </div>

                  {/* Gas analog slider */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between font-bold">
                      <span>Gas Value (MQ2 Analog)</span>
                      <span className="font-mono">{simGas} PPM</span>
                    </div>
                    <input
                      type="range"
                      min="100"
                      max="3000"
                      value={simGas}
                      onChange={handleGasChange}
                      className="w-full accent-cyan-500 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                    />
                    <span className="text-[9px] font-normal opacity-60">Critical threshold: 1200 PPM</span>
                  </div>

                  {/* Temperature slider */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between font-bold">
                      <span>Temperature</span>
                      <span className="font-mono">{simTemp.toFixed(1)} °C</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="80"
                      step="0.5"
                      value={simTemp}
                      onChange={handleTempChange}
                      className="w-full accent-orange-500 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                    />
                    <span className="text-[9px] font-normal opacity-60">Critical threshold: 45.0 °C</span>
                  </div>

                  {/* Humidity slider */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between font-bold">
                      <span>Humidity</span>
                      <span className="font-mono">{simHum.toFixed(1)} %</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      step="0.5"
                      value={simHum}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        setSimHum(val);
                        pushUpdate({
                          fire: simFire,
                          flame: simFlame,
                          gas: simGas,
                          temperature: simTemp,
                          humidity: val,
                          gpsFix: simGpsFix,
                          latitude: simLat,
                          longitude: simLng,
                          satellites: simGpsFix ? 8 : 0
                        });
                      }}
                      className="w-full accent-blue-500 h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>

                  {/* GPS Fix check */}
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <span>GPS Satellite Lock</span>
                      <span className="text-[10px] font-normal opacity-60">
                        {simGpsFix ? "Sending live coordinate maps" : "Falling back to college coordinates"}
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={simGpsFix}
                      onChange={(e) => handleToggleGps(e.target.checked)}
                      className="accent-emerald-500 cursor-pointer"
                    />
                  </div>

                </div>
              </div>

              {/* Footer */}
              <div className="pt-4 border-t border-gray-500/10 text-[10px] text-center opacity-60">
                <span>IGNIS-GUARD IoT Simulator Tool</span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
