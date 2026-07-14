'use client';

import React, { useState, useEffect } from 'react';
import { emergencyContacts, EmergencyContact } from '@/lib/data/emergency-contacts';
import { getNearestStation, getHaversineDistance } from '@/lib/firebase/reports';
import { GlassCard } from '@/components/ui/glass-card';
import { Phone, MapPin, Compass, Navigation, AlertOctagon, Flame } from 'lucide-react';

export default function EmergencyDirectoryPage() {
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [locating, setLocating] = useState(false);
  const [nearestFire, setNearestFire] = useState<EmergencyContact | null>(null);
  const [nearestDistance, setNearestDistance] = useState<number | null>(null);

  // Auto-get location to determine nearest fire station on load
  useEffect(() => {
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setLatitude(lat);
          setLongitude(lng);

          const result = getNearestStation(lat, lng);
          setNearestFire(result.station);
          setNearestDistance(result.distance);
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
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setLatitude(lat);
          setLongitude(lng);

          const result = getNearestStation(lat, lng);
          setNearestFire(result.station);
          setNearestDistance(result.distance);
          setLocating(false);
        },
        (err) => {
          alert("Failed to find location. Please ensure location services are enabled.");
          setLocating(false);
        }
      );
    }
  };

  const handleSOSCall = () => {
    if (nearestFire) {
      window.location.href = `tel:${nearestFire.phone}`;
    } else {
      // Default to HQ
      window.location.href = 'tel:03322521165';
    }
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

  const getContactBadgeColor = (type: string) => {
    return {
      fire: 'bg-red-500/20 text-red-400 border border-red-500/20',
      ambulance: 'bg-blue-500/20 text-blue-400 border border-blue-500/20',
      police: 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/20',
      disaster: 'bg-purple-500/20 text-purple-400 border border-purple-500/20'
    }[type] || 'bg-slate-800 text-slate-400';
  };

  return (
    <div className="space-y-6">
      
      {/* SOS Panel */}
      <GlassCard className="p-6 bg-red-500/5 border-red-500/20 flex flex-col sm:flex-row items-center justify-between gap-5 relative overflow-hidden">
        <div className="absolute inset-0 bg-radial-gradient-red opacity-10 pointer-events-none" />
        <div className="flex items-center gap-4 text-center sm:text-left flex-col sm:flex-row relative z-10">
          <div className="p-4 bg-red-500/20 text-red-500 rounded-2xl animate-pulse shrink-0">
            <AlertOctagon size={28} />
          </div>
          <div>
            <h2 className="text-base font-black uppercase tracking-widest text-slate-100">
              One-Tap SOS Emergency Dispatch
            </h2>
            <p className="text-[10px] text-slate-400 mt-1 max-w-md leading-relaxed font-semibold uppercase tracking-wide">
              {nearestFire 
                ? `Nearest dispatch zone: ${nearestFire.name} (~${nearestDistance} km away). Initiates direct cellular phone link.`
                : 'Locks GPS coordinates to map, locates closest emergency ward, and dials dispatch station.'}
            </p>
          </div>
        </div>

        <button
          onClick={handleSOSCall}
          className="px-6 py-3.5 bg-gradient-to-r from-red-600 to-orange-500 hover:from-red-700 hover:to-orange-600 text-white font-black text-xs rounded-xl shadow-lg transition active:scale-[0.97] flex items-center gap-2 cursor-pointer z-10 shrink-0 uppercase tracking-widest"
        >
          <Phone size={15} />
          <span>SOS Call Station</span>
        </button>
      </GlassCard>

      {/* Directory Title */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
        <div>
          <h1 className="text-xl font-black uppercase tracking-wider text-slate-100 flex items-center gap-2">
            <Flame size={20} className="text-orange-500" />
            <span>Kolkata Emergency Directory</span>
          </h1>
          <p className="text-[10px] text-slate-450 mt-1 font-semibold uppercase tracking-wider">
            Access direct emergency phone links and addresses of fire stations, ambulance networks, and rescue guards.
          </p>
        </div>
        
        <button
          onClick={handleLocateUser}
          disabled={locating}
          className="px-4 py-2 bg-slate-950/45 hover:bg-slate-900 border border-slate-800 rounded-xl text-xs font-bold text-slate-350 hover:text-white cursor-pointer transition flex items-center gap-1.5 shrink-0"
        >
          <Compass size={14} className={locating ? 'animate-spin' : ''} />
          <span>{latitude ? 'Coordinates Locked' : 'Locate & Sort'}</span>
        </button>
      </div>

      {/* Directory Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {sortedContacts.map((contact, index) => (
          <GlassCard key={index} hoverEffect={true} className="p-5 flex flex-col justify-between border-slate-850 shadow-md">
            
            {/* Header info */}
            <div className="space-y-2 mb-4">
              <div className="flex items-start justify-between gap-2.5">
                <span className="font-extrabold text-xs text-white uppercase tracking-wider leading-relaxed">
                  {contact.name}
                </span>
                <span className={`text-[7px] font-black uppercase tracking-wider px-2 py-0.5 rounded shrink-0 ${getContactBadgeColor(contact.type)}`}>
                  {contact.type}
                </span>
              </div>
              <p className="text-[10px] text-slate-700 dark:text-slate-300 font-semibold leading-relaxed">
                {contact.address}
              </p>
            </div>

            {/* Actions & Distance */}
            <div className="border-t border-slate-800/80 pt-3 flex items-center justify-between text-[10px]">
              <div>
                {contact.distance !== null ? (
                  <span className="font-mono text-orange-400 font-bold">~{contact.distance.toFixed(2)} km away</span>
                ) : (
                  <span className="text-slate-500 font-semibold">Dist: Locked</span>
                )}
              </div>

              <div className="flex gap-2">
                {/* Directions */}
                <a
                  href={`https://www.openstreetmap.org/?mlat=${contact.lat}&mlon=${contact.lng}#map=16/${contact.lat}/${contact.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 bg-slate-950/60 hover:bg-slate-900 border border-slate-800 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
                  title="Get Directions"
                >
                  <Navigation size={11} />
                </a>
                
                {/* Click to Call */}
                <a
                  href={`tel:${contact.phone}`}
                  className="px-3 py-1.5 bg-slate-950/60 hover:bg-slate-900 border border-slate-800 rounded-lg text-slate-300 hover:text-white transition flex items-center gap-1 cursor-pointer font-bold decoration-transparent"
                >
                  <Phone size={10} />
                  <span>Call Now</span>
                </a>
              </div>
            </div>

          </GlassCard>
        ))}
      </div>

    </div>
  );
}
