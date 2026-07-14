import React, { useState } from 'react';
import { Calendar, MapPin, AlertTriangle, ShieldCheck, HelpCircle, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ACCIDENTS_DATA = [
  {
    id: 'amri',
    title: 'AMRI Hospital Fire (2011)',
    location: 'Dhakuria, South Kolkata, West Bengal, India',
    coordinates: '22.5113° N, 88.3697° E',
    date: 'December 9, 2011',
    description: 'A catastrophic fire at the AMRI Hospital in Dhakuria, Kolkata. Toxic smoke from basement combustion of illegal storage items quickly spread upward through the centrally air-conditioned hospital ducts, trapping sleeping patients.',
    damage: 'Claimed 92 lives, primarily patients who suffocated due to heavy smoke inhalation. The incident is considered one of the worst hospital fire disasters in India.',
    cause: 'Ignition of illegal combustible materials (cables, PVC pipes, wooden boxes) stored in the building basement, which lacked proper smoke ventilation or automatic sprinkler systems.',
    lessons: 'Mandated strict fire safety inspection audits for all healthcare complexes. Enforced separate fire exits, banned storage in basements/escape routes, and made automatic smoke extractors and alarm systems compulsory.'
  },
  {
    id: 'stephen',
    title: 'Stephen Court Fire (2010)',
    location: 'Park Street, Central Kolkata, West Bengal, India',
    coordinates: '22.5539° N, 88.3547° E',
    date: 'March 23, 2010',
    description: 'A severe fire broke out on the fifth and sixth floors of Stephen Court, a historic heritage building housing offices, restaurants, and apartments in the heart of Kolkata.',
    damage: '43 individuals lost their lives, and many were injured. Locked gates leading to the roof trapped escaping occupants, and crowded streets delayed fire trucks.',
    cause: 'Short-circuit in a lift shaft/ventilation channel which acted as a chimney, pulling fire up through the top floors.',
    lessons: 'Required that all exit gates, roof hatches, and emergency escapes in residential and commercial premises remain unlocked. Prompted Kolkata municipal authorities to upgrade high-reach aerial ladders.'
  },
  {
    id: 'bagree',
    title: 'Bagree Market Fire (2018)',
    location: 'Canning Street, Burrabazar, Kolkata, West Bengal, India',
    coordinates: '22.5768° N, 88.3512° E',
    date: 'September 16, 2018',
    description: 'A massive conflagration engulfed the historic five-story Bagree wholesale market, housing hundreds of retail and wholesale shops selling cosmetics, toys, and medicines.',
    damage: 'The fire raged for over 50 hours, completely destroying hundreds of shops and causing crores in damage. Miraculously, no fatalities occurred due to early morning timings.',
    cause: 'Spark in the congested overhead electrical wiring system, which quickly spread to inflammable merchandise stored in shop cabins.',
    lessons: 'Highlighted fire response struggles in congested narrow alleys. Spurred installation of dedicated municipal water reservoirs in Burrabazar markets and strict policies against electrical wire tangling.'
  },
  {
    id: 'taratala',
    title: 'Taratala Warehouse Fire (2024)',
    location: 'Taratala Industrial Area, Behala, Kolkata, India',
    coordinates: '22.5028° N, 88.3129° E',
    date: 'January 12, 2024',
    description: 'A major industrial fire erupted inside a large chemical and packaging raw material warehouse in Taratala near Behala, generating a dense column of black smoke.',
    damage: 'Destroyed three warehousing bays containing plastics, solvents, and packaging materials. Circular railway services and road traffic were suspended due to thick toxic haze.',
    cause: 'Suspected electrical short-circuit in a processing bay which ignited nearby highly flammable packaging solvent canisters.',
    lessons: 'Required industrial zones to enforce strict segregation of packaging plastics and chemical solvents. Mandated automated high-flow fire hydrants and wet-riser loops in warehouse depots.'
  },
  {
    id: 'bowbazar',
    title: 'Bowbazar Building Fire (2021)',
    location: 'Bowbazar Alleys, Central Kolkata, West Bengal, India',
    coordinates: '22.5694° N, 88.3619° E',
    date: 'February 17, 2021',
    description: 'A rapid fire broke out inside a three-story combined residential-commercial gold workshop building in the narrow, congested lanes of Bowbazar.',
    damage: 'Extensive damage to several traditional workshops and dwellings. Firefighters used specialized narrow-hose reels and portable units to navigate the narrow alleys.',
    cause: 'Faulty gas cutter burner equipment coupled with nearby chemical storage within gold-soldering workshops.',
    lessons: 'Enforced safety inspections of home-based jewelry and gold workshops. Mandated ventilation shafts and localized fire hazard training for craft associations in Bowbazar.'
  }
];

export default function MajorAccidents({ isDarkMode }) {
  const [selectedId, setSelectedId] = useState('amri');
  const selectedAccident = ACCIDENTS_DATA.find(a => a.id === selectedId);

  return (
    <div className={`rounded-2xl p-5 border transition-all duration-300 ${
      isDarkMode ? 'glass text-white' : 'glass-light text-slate-800'
    }`}>
      {/* Title Header */}
      <div className="flex items-center space-x-2.5 mb-5">
        <div className="bg-red-500/10 p-2 rounded-xl text-red-500">
          <Calendar size={20} />
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider">
            Kolkata Major Fire Accidents
          </h2>
          <p className={`text-xs mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Analysis of historically significant fire breakouts and safety lessons in the city
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Side: Selectable Tabs */}
        <div className="lg:col-span-4 flex flex-row lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0 scroll-smooth custom-scrollbar">
          {ACCIDENTS_DATA.map((accident) => (
            <button
              key={accident.id}
              onClick={() => setSelectedId(accident.id)}
              className={`flex items-center justify-between px-4 py-3 text-left rounded-xl transition-all duration-200 text-xs font-semibold shrink-0 lg:shrink border ${
                selectedId === accident.id
                  ? 'bg-gradient-to-r from-red-500/20 to-orange-500/10 border-red-500/40 text-red-400 shadow-sm'
                  : isDarkMode
                    ? 'bg-slate-950/20 border-slate-900 text-slate-400 hover:bg-slate-950/50 hover:text-white'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <div className="flex flex-col">
                <span className="font-bold text-slate-200 dark:text-slate-100">{accident.title.split(' (')[0]}</span>
                <span className={`text-[10px] font-normal mt-0.5 ${selectedId === accident.id ? 'text-red-400/80' : 'text-slate-500'}`}>
                  {accident.title.match(/\(([^)]+)\)/)?.[1] || ''}
                </span>
              </div>
              <ChevronRight size={14} className="hidden lg:block opacity-65 ml-2" />
            </button>
          ))}
        </div>

        {/* Right Side: Detailed View */}
        <div className="lg:col-span-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedId}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className={`p-5 rounded-2xl border ${
                isDarkMode ? 'bg-slate-950/45 border-slate-900' : 'bg-white border-slate-200 shadow-sm'
              }`}
            >
              {/* Detailed Title */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-4 border-b border-slate-500/10 mb-4">
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-orange-500">
                    {selectedAccident.title}
                  </h3>
                  <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-1 font-medium">
                    <MapPin size={12} className="text-red-400" />
                    <span>{selectedAccident.location}</span>
                  </div>
                </div>
                <div className="text-right sm:text-right text-[10px] text-slate-400 font-semibold font-mono">
                  <div>Date: {selectedAccident.date}</div>
                  <div className="mt-0.5 text-slate-500">{selectedAccident.coordinates}</div>
                </div>
              </div>

              {/* Description & Impact */}
              <div className="space-y-4 text-xs leading-relaxed font-medium">
                <div>
                  <span className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
                    Disaster Overview
                  </span>
                  <p className={isDarkMode ? 'text-slate-350' : 'text-slate-655'}>
                    {selectedAccident.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className={`p-3 rounded-xl border ${isDarkMode ? 'bg-red-500/5 border-red-500/10' : 'bg-red-50 border-red-100'}`}>
                    <span className="block text-[10px] uppercase font-bold text-red-400 tracking-wider mb-1">
                      Destruction & Damage
                    </span>
                    <p className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>
                      {selectedAccident.damage}
                    </p>
                  </div>

                  <div className={`p-3 rounded-xl border ${isDarkMode ? 'bg-amber-500/5 border-amber-500/10' : 'bg-amber-50 border-amber-100'}`}>
                    <span className="block text-[10px] uppercase font-bold text-amber-400 tracking-wider mb-1">
                      Origin & Causes
                    </span>
                    <p className={isDarkMode ? 'text-slate-300' : 'text-slate-700'}>
                      {selectedAccident.cause}
                    </p>
                  </div>
                </div>

                <div className={`p-3.5 rounded-xl border ${isDarkMode ? 'bg-emerald-500/5 border-emerald-500/15 text-emerald-300' : 'bg-emerald-50 border-emerald-100 text-emerald-800'}`}>
                  <span className="flex items-center gap-1.5 text-[10px] uppercase font-bold tracking-wider mb-1 text-emerald-400">
                    <ShieldCheck size={14} />
                    Lessons Learned & Safety Revisions
                  </span>
                  <p className="leading-relaxed">
                    {selectedAccident.lessons}
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Safety Section at bottom */}
      <div className={`mt-5 p-4 rounded-xl border flex flex-col md:flex-row items-start gap-3.5 ${
        isDarkMode ? 'bg-slate-950/20 border-slate-900/60' : 'bg-gray-100/50 border-slate-200'
      }`}>
        <div className="bg-orange-500/10 p-2.5 rounded-xl text-orange-500 shrink-0">
          <HelpCircle size={20} />
        </div>
        <div className="text-xs leading-relaxed font-medium">
          <h4 className="font-bold text-slate-300 mb-1">Kolkata Municipal Fire Outbreak Protocol</h4>
          <p className={`${isDarkMode ? 'text-slate-450' : 'text-slate-500'} mb-2`}>
            If you encounter a live fire, prioritize human safety immediately:
          </p>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1.5 list-disc pl-4 text-slate-400">
            <li><strong>Evacuate:</strong> Identify emergency exit routes and leave. Do not use elevators.</li>
            <li><strong>Report:</strong> Call 101 (WB Fire Services Control Room) immediately or file coordinates.</li>
            <li><strong>Contain:</strong> Close windows and doors behind you to smother incoming oxygen supply.</li>
            <li><strong>Stay Low:</strong> Keep beneath smoke limits to prevent toxic gas inhalation.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
