import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Phone, ShieldAlert, FileText, CheckCircle2, ChevronRight, MapPin, Building, Info, AlertTriangle } from 'lucide-react';

const KOLKATA_STATIONS = [
  { name: 'Kolkata Fire Department HQ', phone: '033-22521122', address: '13D, Free School St, Fire Services, Park Street, Kolkata - 700016', area: 'Central Kolkata' },
  { name: 'Salt Lake Fire Station', phone: '033-23371666', address: 'Sector 1, Salt Lake, Kolkata - 700064', area: 'East Kolkata' },
  { name: 'Howrah Fire Station', phone: '033-26382222', address: 'Howrah Maidan, Howrah - 711101', area: 'Howrah Region' },
  { name: 'Behala Fire Station', phone: '033-24467777', address: 'Diamond Harbour Road, Behala, Kolkata - 700034', area: 'South Kolkata' },
];

const EMERGENCY_HELPLINES = [
  { label: 'Kolkata Emergency Fire Toll-Free', number: '101' },
  { label: 'National Disaster Helpline', number: '1078' },
  { label: 'WB Fire & Emergency Services Control Room', number: '033-22143737' },
  { label: 'Kolkata Police Control Room', number: '100 / 033-22143230' },
  { label: 'Kolkata Ambulance Helpline (Emergency Medical)', number: '102 / 033-22867000' }
];

export default function ServicesWorks({ isDarkMode }) {
  const [activeSubTab, setActiveSubTab] = useState('directory'); // 'directory', 'inspection', 'survival'
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [buildingType, setBuildingType] = useState('Residential Apartment');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleInspectionSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);

    // Simulate database write delay
    setTimeout(() => {
      setSubmitting(false);
      setSuccess(true);
      setFullName('');
      setPhone('');
      setAddress('');
      setBuildingType('Residential Apartment');
      
      setTimeout(() => {
        setSuccess(false);
      }, 4000);
    }, 1200);
  };

  return (
    <div className={`rounded-2xl p-5 border transition-all duration-300 ${
      isDarkMode ? 'glass text-white' : 'glass-light text-slate-800'
    }`}>
      {/* Title */}
      <div className="flex items-center space-x-2.5 mb-5">
        <div className="bg-cyan-500/10 p-2 rounded-xl text-cyan-400">
          <ShieldAlert size={20} />
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider">
            Kolkata Fire Services & Audits
          </h2>
          <p className={`text-xs mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Access West Bengal emergency fire station directories and request safety audits
          </p>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex bg-slate-950/40 rounded-xl p-1 mb-5 border border-white/5 max-w-md">
        <button
          onClick={() => setActiveSubTab('directory')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all duration-200 ${
            activeSubTab === 'directory'
              ? 'bg-cyan-500 text-slate-950 shadow-md font-extrabold'
              : 'text-slate-450 hover:text-slate-200'
          }`}
        >
          Helplines Directory
        </button>
        <button
          onClick={() => setActiveSubTab('inspection')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all duration-200 ${
            activeSubTab === 'inspection'
              ? 'bg-cyan-500 text-slate-950 shadow-md font-extrabold'
              : 'text-slate-450 hover:text-slate-200'
          }`}
        >
          Book Safety Audit
        </button>
        <button
          onClick={() => setActiveSubTab('survival')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all duration-200 ${
            activeSubTab === 'survival'
              ? 'bg-cyan-500 text-slate-950 shadow-md font-extrabold'
              : 'text-slate-450 hover:text-slate-200'
          }`}
        >
          Survival Checklist
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeSubTab === 'directory' && (
          <motion.div
            key="directory"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="space-y-5"
          >
            {/* Core Helpline Banner */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {EMERGENCY_HELPLINES.slice(0, 3).map((help, idx) => (
                <div 
                  key={idx}
                  className={`p-4 rounded-xl border flex items-center justify-between gap-3 ${
                    isDarkMode ? 'bg-slate-900/40 border-slate-800/60' : 'bg-white border-slate-200 shadow-sm'
                  }`}
                >
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">
                      {help.label}
                    </span>
                    <span className="text-lg font-bold text-cyan-400 tracking-tight block mt-0.5 font-mono">
                      {help.number}
                    </span>
                  </div>
                  <a
                    href={`tel:${help.number}`}
                    className="p-2 bg-cyan-500 hover:bg-cyan-600 text-slate-950 rounded-lg shadow transition"
                  >
                    <Phone size={14} />
                  </a>
                </div>
              ))}
            </div>

            {/* Fire Stations Directory */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                <MapPin size={14} className="text-red-500" />
                West Bengal Fire Stations (Kolkata Region)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {KOLKATA_STATIONS.map((station, idx) => (
                  <div
                    key={idx}
                    className={`p-4 border rounded-xl flex flex-col justify-between gap-2.5 transition-all duration-200 hover:scale-[1.01] ${
                      isDarkMode 
                        ? 'bg-slate-950/30 border-slate-900 hover:bg-slate-900/30' 
                        : 'bg-white border-slate-200 hover:bg-slate-50 shadow-sm'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-cyan-400">{station.name}</span>
                        <span className={`px-2 py-0.2 rounded text-[8px] font-bold border ${
                          isDarkMode ? 'bg-slate-900 border-slate-800 text-slate-400' : 'bg-slate-100 border-slate-200 text-slate-500'
                        }`}>
                          {station.area}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1 leading-normal font-medium">
                        {station.address}
                      </p>
                    </div>
                    
                    <div className="flex items-center justify-between border-t border-slate-500/10 pt-2.5">
                      <span className="font-mono font-bold text-[11px] text-slate-300">
                        {station.phone}
                      </span>
                      <a
                        href={`tel:${station.phone}`}
                        className="flex items-center gap-1 text-[10px] text-cyan-400 hover:text-cyan-300 font-bold transition-all"
                      >
                        Dial Hotline
                        <ChevronRight size={10} />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Other Helplines */}
            <div className={`p-4 rounded-xl border flex flex-col gap-2 ${
              isDarkMode ? 'bg-slate-900/20 border-slate-900/60' : 'bg-gray-150/40 border-slate-200'
            }`}>
              <h4 className="text-xs font-bold text-slate-350 flex items-center gap-1.5">
                <Info size={14} className="text-cyan-400" />
                Additional Emergency Contacts
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-1">
                {EMERGENCY_HELPLINES.slice(3).map((help, idx) => (
                  <div key={idx} className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-medium">{help.label}</span>
                    <a href={`tel:${help.number}`} className="font-mono font-bold text-cyan-400 hover:underline">
                      {help.number}
                    </a>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {activeSubTab === 'inspection' && (
          <motion.div
            key="inspection"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="max-w-xl"
          >
            <AnimatePresence>
              {success && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mb-4 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 font-semibold flex items-center gap-2.5 animate-pulse"
                >
                  <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                  <span>Inspection request submitted successfully. WB Fire Audit office will contact you for schedule.</span>
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleInspectionSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                    Contact Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Siddhartha Sen"
                    className="w-full px-3 py-2 bg-slate-950/40 border border-slate-700/40 dark:border-white/10 rounded-xl text-xs focus:outline-none focus:border-cyan-500 text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98300 XXXXX"
                    className="w-full px-3 py-2 bg-slate-950/40 border border-slate-700/40 dark:border-white/10 rounded-xl text-xs focus:outline-none focus:border-cyan-500 text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                    Premises Building Type
                  </label>
                  <select
                    value={buildingType}
                    onChange={(e) => setBuildingType(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950/40 border border-slate-700/40 dark:border-white/10 rounded-xl text-xs focus:outline-none focus:border-cyan-500 text-white"
                  >
                    <option value="Residential Apartment">Residential Apartment</option>
                    <option value="Commercial Complex / Shop">Commercial Complex / Shop</option>
                    <option value="Industrial Factory / Plant">Industrial Factory / Plant</option>
                    <option value="Educational Institution">Educational Institution</option>
                    <option value="Hospital / Healthcare Clinic">Hospital / Healthcare Clinic</option>
                  </select>
                </div>
                
                <div className="flex items-end">
                  <div className="p-2.5 rounded-xl bg-cyan-500/5 border border-cyan-500/10 text-[10px] text-cyan-400 leading-normal flex items-start gap-2">
                    <Building size={16} className="shrink-0 mt-0.5" />
                    <span>Audits strictly adhere to National Building Code (NBC) Part 4: Life & Fire Safety.</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1.5">
                  Inspection Address (Kolkata Region)
                </label>
                <textarea
                  required
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Premises address, Street, Salt Lake Sector V, Kolkata - 700091..."
                  className="w-full px-3 py-2 bg-slate-950/40 border border-slate-700/40 dark:border-white/10 rounded-xl text-xs focus:outline-none focus:border-cyan-500 text-white placeholder:text-slate-650"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 bg-cyan-500 hover:bg-cyan-600 disabled:opacity-50 text-slate-950 font-bold text-xs rounded-xl shadow transition"
              >
                {submitting ? 'Registering Safety Request...' : 'Book Fire Safety Audit Inspection'}
              </button>
            </form>
          </motion.div>
        )}

        {activeSubTab === 'survival' && (
          <motion.div
            key="survival"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            className="space-y-4 text-xs font-medium"
          >
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-500/5 border border-amber-500/10 text-amber-400">
              <AlertTriangle size={18} className="shrink-0 mt-0.5" />
              <span>West Bengal fire seasons peak during dry summer months (March - June). Follow key safety rules below.</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className={`p-4 border rounded-xl ${isDarkMode ? 'bg-slate-950/20 border-slate-900' : 'bg-white border-slate-200 shadow-sm'}`}>
                <h4 className="font-bold text-cyan-400 uppercase tracking-wider text-[11px] mb-2 flex items-center gap-1.5">
                  <CheckCircle2 size={14} />
                  Home Preparedness checklist
                </h4>
                <ul className="space-y-1.5 list-disc pl-4 text-slate-400">
                  <li>Install dry chemical powder fire extinguishers (ABC type) in kitchen and utility passages.</li>
                  <li>Perform annual LPG gas regulator soap-bubble tests.</li>
                  <li>Do not overload electrical wall sockets or power strips.</li>
                  <li>Clear dry leaves or dry cardboard from roof decks.</li>
                </ul>
              </div>

              <div className={`p-4 border rounded-xl ${isDarkMode ? 'bg-slate-950/20 border-slate-900' : 'bg-white border-slate-200 shadow-sm'}`}>
                <h4 className="font-bold text-cyan-400 uppercase tracking-wider text-[11px] mb-2 flex items-center gap-1.5">
                  <CheckCircle2 size={14} />
                  Emergency Evacuation protocol
                </h4>
                <ul className="space-y-1.5 list-disc pl-4 text-slate-400">
                  <li>Designate a family safe gathering point outside.</li>
                  <li>Memorize two evacuation paths for each room.</li>
                  <li>Crawl beneath smoke zones to prevent toxic carbon monoxide intake.</li>
                  <li>If clothing catches flame: Stop, Drop, and Roll.</li>
                </ul>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
