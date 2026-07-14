'use client';

import React, { useState, useEffect } from 'react';
import { GlassCard } from '@/components/ui/glass-card';
import { Phone, ShieldAlert, HeartPulse, Shield, Compass, Navigation } from 'lucide-react';
import { emergencyContacts, EmergencyContact } from '@/lib/data/emergency-contacts';
import { getHaversineDistance } from '@/lib/firebase/reports';

export function EmergencyContacts() {
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLatitude(position.coords.latitude);
          setLongitude(position.coords.longitude);
        },
        (err) => console.warn("Location permission denied", err)
      );
    }
  }, []);

  const handleLocateUser = () => {
    if (typeof window !== 'undefined' && navigator.geolocation) {
      setLocating(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLatitude(position.coords.latitude);
          setLongitude(position.coords.longitude);
          setLocating(false);
        },
        (err) => {
          alert("Failed to find location. Please ensure location services are enabled.");
          setLocating(false);
        }
      );
    }
  };

  const iconConfig = {
    fire: { icon: ShieldAlert, color: 'text-red-500', bg: 'bg-red-500/10 border-red-500/20' },
    ambulance: { icon: HeartPulse, color: 'text-blue-500', bg: 'bg-blue-500/10 border-blue-500/20' },
    police: { icon: Shield, color: 'text-indigo-500', bg: 'bg-indigo-500/10 border-indigo-500/20' },
    disaster: { icon: ShieldAlert, color: 'text-purple-500', bg: 'bg-purple-500/10 border-purple-500/20' }
  };

  // Sort contacts by distance if coordinates are available
  const sortedContacts = [...emergencyContacts].map((c) => {
    let distance = null;
    if (latitude !== null && longitude !== null) {
      distance = getHaversineDistance(latitude, longitude, c.lat, c.lng);
    }
    return { ...c, distance };
  }).sort((a, b) => {
    if (a.distance === null) return 0;
    if (b.distance === null) return 0;
    return a.distance - b.distance;
  });

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-slate-800/40 pb-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Phone className="text-orange-500" size={24} />
            Emergency Support Directory (Kolkata Region)
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Direct lines to Kolkata emergency responders. Click to dial directly from your device.
          </p>
        </div>
        
        <button
          onClick={handleLocateUser}
          disabled={locating}
          className="px-4 py-2 bg-slate-950/45 hover:bg-slate-900 border border-slate-800 rounded-xl text-xs font-bold text-slate-350 hover:text-white cursor-pointer transition flex items-center gap-1.5 shrink-0"
        >
          <Compass size={14} className={locating ? 'animate-spin' : ''} />
          <span>{latitude ? 'Location Locked' : 'Locate & Sort'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {sortedContacts.map((c, index) => {
          const Config = iconConfig[c.type];
          const IconComponent = Config.icon;

          return (
            <GlassCard key={index} className="flex flex-col justify-between border-slate-850 p-6 hoverEffect">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className={`p-3 rounded-xl border ${Config.bg} ${Config.color}`}>
                    <IconComponent size={20} />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm text-white leading-snug">{c.name}</h3>
                    <span className="text-[8px] uppercase font-bold text-slate-500 tracking-wider">
                      {c.type === 'fire' ? 'Fire Services' :
                       c.type === 'ambulance' ? 'Ambulance Unit' :
                       c.type === 'police' ? 'Police Outpost' :
                       'Disaster Management'}
                    </span>
                  </div>
                </div>

                <div className="text-[11px] space-y-2">
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-semibold">{c.address}</p>
                  {c.distance !== null && (
                    <p className="text-orange-400 font-bold font-mono">~{c.distance.toFixed(2)} km away</p>
                  )}
                </div>
              </div>

              <div className="pt-5 border-t border-slate-850 mt-5 flex gap-2">
                <a
                  href={`https://www.openstreetmap.org/?mlat=${c.lat}&mlon=${c.lng}#map=16/${c.lat}/${c.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 bg-slate-950/60 hover:bg-slate-900 border border-slate-800 rounded-xl text-slate-400 hover:text-white transition cursor-pointer"
                  title="Get Directions"
                >
                  <Navigation size={14} />
                </a>
                <a
                  href={`tel:${c.phone}`}
                  className="flex-grow py-2.5 bg-orange-500 hover:bg-orange-600 text-slate-950 hover:text-black font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 transition active:scale-95 cursor-pointer decoration-transparent"
                >
                  <Phone size={14} />
                  <span>Call {c.phone}</span>
                </a>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}
