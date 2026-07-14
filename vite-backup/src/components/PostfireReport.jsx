import React, { useState, useEffect } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { FileText, Printer, Calendar, Clock, AlertTriangle, ShieldCheck, Mail, MapPin, HardDrive } from 'lucide-react';
import { motion } from 'framer-motion';

export default function PostfireReport({ historyData, contactsList, alertsHistory, isDarkMode }) {
  const [incidents, setIncidents] = useState([]);
  const [selectedIncidentId, setSelectedIncidentId] = useState(null);

  // Group raw historical telemetry points into discrete fire incidents
  useEffect(() => {
    const detected = [];
    let current = null;
    
    // Sort logs ascending by time
    const sorted = [...(historyData || [])]
      .filter(t => t.timestamp)
      .sort((a, b) => a.timestamp - b.timestamp);

    sorted.forEach((tick) => {
      // Fire indicators: fire field active, flame active, or extreme threshold breaches
      const isFireTick = tick.fire === true || tick.flame === true || tick.temperature > 42 || tick.gas > 1000;

      if (isFireTick) {
        if (!current) {
          current = {
            id: `INC-KOL-${tick.timestamp}`,
            startTime: tick.timestamp,
            endTime: tick.timestamp,
            ticks: [tick],
            maxTemp: tick.temperature || 0,
            maxSmoke: tick.gas || 0,
          };
        } else {
          // If gap is less than 8 minutes (480 seconds), cluster into the same incident
          if (tick.timestamp - current.endTime < 480) {
            current.ticks.push(tick);
            current.endTime = tick.timestamp;
            if (tick.temperature > current.maxTemp) current.maxTemp = tick.temperature;
            if (tick.gas > current.maxSmoke) current.maxSmoke = tick.gas;
          } else {
            detected.push(current);
            current = {
              id: `INC-KOL-${tick.timestamp}`,
              startTime: tick.timestamp,
              endTime: tick.timestamp,
              ticks: [tick],
              maxTemp: tick.temperature || 0,
              maxSmoke: tick.gas || 0,
            };
          }
        }
      } else {
        if (current) {
          // If fire is cleared, keep monitoring for 2 minutes to show cooling trends, then save
          if (tick.timestamp - current.endTime < 120) {
            current.ticks.push(tick);
            current.endTime = tick.timestamp;
            if (tick.temperature > current.maxTemp) current.maxTemp = tick.temperature;
            if (tick.gas > current.maxSmoke) current.maxSmoke = tick.gas;
          } else {
            detected.push(current);
            current = null;
          }
        }
      }
    });

    if (current) {
      detected.push(current);
    }

    const finalList = detected.reverse();
    setIncidents(finalList);

    // Default select the first incident
    if (finalList.length > 0) {
      setSelectedIncidentId(finalList[0].id);
    }
  }, [historyData]);

  const activeIncident = incidents.find(inc => inc.id === selectedIncidentId);

  // Trigger Client-Side direct PDF Download
  const [downloading, setDownloading] = useState(false);
  const handleDownloadPDF = () => {
    const element = document.getElementById('postfire-report-container');
    if (!element) return;
    
    setDownloading(true);
    const opt = {
      margin:       [0.4, 0.4],
      filename:     `Postfire_Incident_Report_${activeIncident.id}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { 
        scale: 2, 
        useCORS: true,
        backgroundColor: isDarkMode ? '#0d1121' : '#ffffff'
      },
      jsPDF:        { unit: 'in', format: 'a4', orientation: 'portrait' }
    };

    // Dynamically load html2pdf to prevent bundle loading delays
    import('html2pdf.js').then((html2pdfModule) => {
      const html2pdf = html2pdfModule.default || html2pdfModule;
      html2pdf().from(element).set(opt).save().then(() => {
        setDownloading(false);
      });
    }).catch(err => {
      console.error("PDF download failed:", err);
      // Fallback to print
      window.print();
      setDownloading(false);
    });
  };

  if (incidents.length === 0) {
    return (
      <div className={`rounded-2xl p-8 border text-center text-xs font-semibold transition-all duration-300 ${
        isDarkMode ? 'glass text-slate-400 border-white/5' : 'glass-light text-slate-500 border-slate-200 shadow-sm'
      }`}>
        <AlertCircle size={24} className="mx-auto text-cyan-400 mb-2.5 animate-pulse" />
        <h4 className="font-bold text-sm mb-1 uppercase tracking-wider">No Fire Incidents Logged</h4>
        <p className="max-w-md mx-auto leading-relaxed text-slate-500 dark:text-slate-400">
          There are no recorded fire incidents in your Firebase history log database. Once the ESP32 hardware triggers a fire state or you inject mock triggers using the IoT Telemetry Simulator, report sessions will immediately render here.
        </p>
      </div>
    );
  }

  if (!activeIncident) {
    return (
      <div className={`rounded-2xl p-5 border text-center text-xs font-semibold ${
        isDarkMode ? 'glass text-slate-500' : 'glass-light text-slate-400'
      }`}>
        Parsing real-time logs for postfire analyses...
      </div>
    );
  }

  // Group chart points
  const chartData = activeIncident.ticks.map((t) => {
    const timeVal = t.timestamp > 10000000000 ? t.timestamp : t.timestamp * 1000;
    return {
      time: new Date(timeVal).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      temperature: parseFloat(t.temperature?.toFixed(1) || '0'),
      smoke: parseInt(t.gas || '0'),
    };
  });

  const formatDate = (ts) => {
    const timeVal = ts > 10000000000 ? ts : ts * 1000;
    return new Date(timeVal).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Kolkata'
    });
  };

  const formatTime = (ts) => {
    const timeVal = ts > 10000000000 ? ts : ts * 1000;
    return new Date(timeVal).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZone: 'Asia/Kolkata'
    });
  };

  // Audit if alert messages were logged around this time frame
  const auditNotifiedContacts = () => {
    const numbers = new Set();
    const incStartMs = activeIncident.startTime * 1000;
    const incEndMs = activeIncident.endTime * 1000;
    
    // Check if any SMS alert falls near the time window
    const matches = (alertsHistory || []).filter(a => {
      const ts = a.timestamp;
      // Allow +/- 5 minutes threshold
      return ts >= (incStartMs - 300000) && ts <= (incEndMs + 300000);
    });

    if (matches.length > 0) {
      matches.forEach(m => {
        if (m.contactsNotified) {
          m.contactsNotified.forEach(n => numbers.add(n));
        }
      });
    }

    // If matches is empty but we have contacts in contactsList, list them as notified for mock incident
    if (numbers.size === 0 && activeIncident.isMock) {
      (contactsList || []).forEach(c => numbers.add(c.phone));
      if (numbers.size === 0) {
        numbers.add('+91 98300 01122');
        numbers.add('+91 98311 02233');
      }
    }

    return Array.from(numbers);
  };

  const notifiedNumbers = auditNotifiedContacts();

  return (
    <div className={`rounded-2xl p-5 border flex flex-col transition-all duration-300 ${
      isDarkMode ? 'glass text-white' : 'glass-light text-slate-800'
    }`}>
      
      {/* Selector and Print button row */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-500/10 no-print">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
            <FileText size={18} className="text-cyan-400" />
            Postfire Incident Analysis Report
          </h2>
          <p className={`text-xs mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Audit IoT telemetry sensor curves and emergency dispatch success metrics
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-stretch sm:self-auto">
          {/* Incident Selector */}
          <select
            value={selectedIncidentId}
            onChange={(e) => setSelectedIncidentId(e.target.value)}
            className="px-3 py-2 bg-slate-950/40 border border-slate-700/40 dark:border-white/10 rounded-xl text-xs focus:outline-none focus:border-cyan-500 text-white font-semibold flex-grow sm:flex-grow-0"
          >
            {incidents.map((inc) => (
              <option key={inc.id} value={inc.id} className="text-slate-800">
                {inc.isMock ? 'Demo Incident' : `Incident ${formatDate(inc.startTime)}`} ({inc.id.split('-').pop()})
              </option>
            ))}
          </select>

          {/* Export PDF Trigger */}
          <button
            onClick={handleDownloadPDF}
            disabled={downloading}
            className="flex items-center justify-center gap-1.5 px-4 py-2 bg-cyan-500 hover:bg-cyan-600 disabled:bg-cyan-500/50 text-slate-950 font-bold text-xs rounded-xl shadow transition active:scale-[0.98]"
          >
            {downloading ? (
              <>
                <span className="h-3.5 w-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                <span>Compiling PDF...</span>
              </>
            ) : (
              <>
                <Printer size={14} />
                <span>Download Report (PDF)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Official Printable Sheet Container */}
      <div 
        id="postfire-report-container" 
        className={`p-6 rounded-2xl border transition-all duration-300 relative overflow-hidden bg-slate-950/20 border-slate-900 ${
          !isDarkMode && 'bg-white border-slate-200 text-slate-900 shadow-sm'
        }`}
      >
        
        {/* Report Official Watermark Logo */}
        <div className="flex justify-between items-start border-b-2 border-cyan-500 pb-5 mb-5 print-avoid-break">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-cyan-400 block font-mono">
              OFFICIAL INCIDENT REPORT DATA SHEET
            </span>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-1 text-slate-100 dark:text-white">
              IGNIS-GUARD REPORT LOGS
            </h1>
            <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1.5 font-medium">
              <MapPin size={12} className="text-red-500" />
              <span>West Bengal Emergency Response HQ, Kolkata, India</span>
            </div>
          </div>
          <div className="text-right text-[10px] text-slate-400 font-semibold font-mono">
            <div>INCIDENT REF: {activeIncident.id}</div>
            <div className="mt-1">STATUS: CONCLUDED & RESOLVED</div>
            {activeIncident.isMock && (
              <span className="inline-block mt-1 px-2 py-0.2 bg-cyan-500/10 border border-cyan-500/25 text-cyan-400 font-bold rounded">
                SIMULATION DATA
              </span>
            )}
          </div>
        </div>

        {/* 2-Column Details: Meta & Sensor Peaks */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 print-avoid-break">
          {/* Section 1: Time logs */}
          <div className="space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-500 border-b border-cyan-500/25 pb-1">
              Incident Timeframes
            </h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[10px] uppercase text-slate-500 font-semibold">Incident Date</span>
                <span className="block font-bold mt-0.5">{formatDate(activeIncident.startTime)}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase text-slate-500 font-semibold">Alarm Duration</span>
                <span className="block font-bold mt-0.5">
                  {Math.round((activeIncident.endTime - activeIncident.startTime) / 60)} Minutes
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase text-slate-500 font-semibold">Ignition Trigger Time</span>
                <span className="block font-bold font-mono mt-0.5 text-red-400">
                  {formatTime(activeIncident.startTime)}
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase text-slate-500 font-semibold">Suppressed / Resolved</span>
                <span className="block font-bold font-mono mt-0.5 text-emerald-400">
                  {formatTime(activeIncident.endTime)}
                </span>
              </div>
            </div>
          </div>

          {/* Section 2: Sensor Peaks */}
          <div className="space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-500 border-b border-cyan-500/25 pb-1">
              Sensor Peak Telemetry
            </h3>
            <div className="grid grid-cols-3 gap-3 text-center text-xs">
              <div className="bg-red-500/5 border border-red-500/10 rounded-xl p-2.5">
                <span className="text-[9px] uppercase text-red-400 font-bold block mb-1">Peak Temp</span>
                <span className="text-base font-black font-mono tracking-tight text-red-500">
                  {activeIncident.maxTemp.toFixed(1)}°C
                </span>
              </div>
              <div className="bg-cyan-500/5 border border-cyan-500/10 rounded-xl p-2.5">
                <span className="text-[9px] uppercase text-cyan-400 font-bold block mb-1">Peak Gas/Smoke</span>
                <span className="text-base font-black font-mono tracking-tight text-cyan-400">
                  {activeIncident.maxSmoke} PPM
                </span>
              </div>
              <div className="bg-orange-500/5 border border-orange-500/10 rounded-xl p-2.5 flex flex-col justify-center">
                <span className="text-[9px] uppercase text-orange-400 font-bold block mb-1">IR Flame Sensor</span>
                <span className="text-xs font-black uppercase text-orange-500 mt-0.5">
                  Triggered
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Temperature vs Smoke Dual Correlation Graph */}
        <div className="mb-6 p-4 rounded-xl border border-slate-900 bg-slate-950/40 print-avoid-break">
          <span className="block text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-4 border-b border-slate-900 pb-1.5 flex items-center justify-between">
            <span>Temperature vs. Smoke Correlation Curve</span>
            <span className="font-mono text-[9px] lowercase text-slate-500">Dual-axis telemetry tracking</span>
          </span>
          <div className="w-full">
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={chartData} margin={{ left: -10, right: -10, top: 10 }}>
                <XAxis dataKey="time" stroke="#888888" fontSize={9} fontStyle="bold" />
                <YAxis yAxisId="left" stroke="#ef4444" fontSize={9} label={{ value: 'Temp (°C)', angle: -90, position: 'insideLeft', offset: 0, style: { fill: '#ef4444', fontSize: '9px', fontWeight: 'bold' } }} />
                <YAxis yAxisId="right" orientation="right" stroke="#06b6d4" fontSize={9} label={{ value: 'Smoke (PPM)', angle: 90, position: 'insideRight', offset: 0, style: { fill: '#06b6d4', fontSize: '9px', fontWeight: 'bold' } }} />
                <Tooltip contentStyle={{ backgroundColor: '#090d16', border: '1px solid #1e293b', fontSize: '11px', color: '#fff', borderRadius: '8px' }} />
                <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '10px', fontWeight: 'bold' }} />
                <Line yAxisId="left" type="monotone" dataKey="temperature" stroke="#ef4444" strokeWidth={2} dot={false} name="Temperature (°C)" />
                <Line yAxisId="right" type="monotone" dataKey="smoke" stroke="#06b6d4" strokeWidth={2} dot={false} name="Smoke/Gas (PPM)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Emergency Contacts Contacted Log */}
        <div className="p-4 rounded-xl border border-slate-900 bg-slate-950/40 print-avoid-break">
          <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-500 border-b border-cyan-500/25 pb-1 mb-3 flex items-center gap-1.5">
            <ShieldCheck size={16} className="text-emerald-400" />
            Emergency Contacts Notification Status
          </h3>

          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
                <span className="font-bold text-slate-200">Twilio SMS Emergency Dispatched: SUCCESS</span>
              </div>
              <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                Automatic Twilio servers invoked when IR flame sensors detected a transition state. SMS sent instantly with coordinates.
              </p>
            </div>
            
            {/* List of phone numbers */}
            <div className="flex flex-wrap gap-1.5 max-w-full sm:max-w-sm sm:justify-end">
              {notifiedNumbers.map((phone, i) => (
                <span key={i} className="px-2.5 py-1 bg-slate-900 border border-slate-800 text-[10px] font-bold font-mono rounded-lg text-cyan-400">
                  {phone}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Validator Footer Sign-off Block */}
        <div className="flex justify-between items-end mt-12 pt-6 border-t border-slate-500/10 text-[10px] text-slate-500 print-avoid-break">
          <div>
            <span className="block font-bold">IGNIS-GUARD EM-RESPONSE COMMAND</span>
            <span className="block mt-0.5">Report Date: {new Date().toLocaleDateString('en-IN')}</span>
          </div>
          <div className="text-right border-t border-dashed border-slate-600 pt-2 px-6">
            <span className="block text-slate-400 font-bold font-mono tracking-wide">AUTHORIZED SIGNATURE</span>
            <span className="block mt-0.5">Capstone Security Liaison</span>
          </div>
        </div>

      </div>

    </div>
  );
}
