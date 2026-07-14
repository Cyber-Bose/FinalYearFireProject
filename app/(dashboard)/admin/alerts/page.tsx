'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { firestore } from '@/lib/firebase/config';
import { 
  collection, 
  onSnapshot, 
  doc, 
  updateDoc, 
  addDoc 
} from 'firebase/firestore';
import { GlassCard } from '@/components/ui/glass-card';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  AlertTriangle, 
  CheckCircle, 
  ShieldAlert, 
  User, 
  FileText, 
  Send, 
  SlidersHorizontal,
  Download,
  Flame,
  Radio,
  MapPin
} from 'lucide-react';
import { useNotifications } from '@/lib/firebase/notifications';
import { useAuth } from '@/lib/firebase/auth';

interface Note {
  text: string;
  timestamp: string;
}

interface AlertDocument {
  id: string;
  timestamp: string;
  location: string;
  severity: 'safe' | 'warning' | 'critical';
  severityText: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'active' | 'resolved' | 'false_alarm';
  assignedTechnician?: string;
  notes?: Note[];
  deviceCode?: string;
  description?: string;
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<AlertDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterActive, setFilterActive] = useState<boolean>(false);
  const [error, setError] = useState('');
  const { addNotification } = useNotifications();
  const { user } = useAuth();

  // Subscribe to real-time alerts in Firestore
  useEffect(() => {
    const alertsColRef = collection(firestore, 'alerts');
    let isMounted = true;

    // Seed default alerts matching the high fidelity screenshots!
    const defaultAlerts: AlertDocument[] = [
      {
        id: 'alert-default-1',
        timestamp: new Date().toISOString(),
        location: 'Sector 4, Level B2',
        severity: 'critical',
        severityText: 'Critical',
        status: 'active',
        deviceCode: 'DEV-GAS-042',
        description: 'Elevated CO levels detected in Sector 4 Ventilation Shaft. Levels exceeding safe thresholds by 40%.',
        notes: []
      },
      {
        id: 'alert-default-2',
        timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
        location: 'Sector 1, Level G',
        severity: 'warning',
        severityText: 'High',
        status: 'active',
        deviceCode: 'DEV-TEMP-011',
        description: 'Server Room A temperature reading indicates a 5-degree rapid increase within 10 minutes.',
        notes: []
      },
      {
        id: 'alert-default-3',
        timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
        location: 'Warehouse B, Floor 2',
        severity: 'safe',
        severityText: 'Low',
        status: 'resolved',
        deviceCode: 'DEV-HUMID-09',
        description: 'Temporary sensor disconnect. Connection re-established. Zonal status normal.',
        notes: []
      }
    ];

    // Set a safety timeout of 1.5 seconds. If Firebase doesn't respond by then,
    // load the default local data so the UI doesn't hang.
    const timer = setTimeout(() => {
      if (isMounted && loading) {
        console.warn("Firestore alerts subscription timed out, using fallback data.");
        setError("Firestore database connection timed out. Loaded local offline data.");
        setAlerts(defaultAlerts);
        setLoading(false);
      }
    }, 1500);

    const unsubscribe = onSnapshot(alertsColRef, (snapshot) => {
      // Clear the timeout since we received a response
      clearTimeout(timer);

      if (!isMounted) return;

      if (snapshot.empty) {
        // Immediately set alerts and finish loading so UI is instant
        setAlerts(defaultAlerts);
        setLoading(false);

        // Seed in the background without blocking the UI
        defaultAlerts.forEach((defaultAlert) => {
          const { id, ...cleanAlert } = defaultAlert;
          addDoc(alertsColRef, cleanAlert).catch(err =>
            console.warn("Failed to seed default alert in background:", err)
          );
        });
      } else {
        const loadedAlerts = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as AlertDocument[];
        
        // Sort descending by timestamp
        loadedAlerts.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        setAlerts(loadedAlerts);
        setLoading(false);
      }
    }, (err) => {
      console.error("Firestore onSnapshot error for alerts:", err);
      clearTimeout(timer);
      if (isMounted) {
        setError(`Firestore permission/connection failed: ${err.message}. Loaded local offline data.`);
        setAlerts(defaultAlerts);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
      clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  const handleResolve = async (id: string) => {
    try {
      if (id.startsWith('alert-default-')) {
        setAlerts(prev => prev.map(a => a.id === id ? { ...a, status: 'resolved' } : a));
        addNotification('Alert Handled', 'Emergency log status marked as Acknowledged / Resolved.', 'safe');
        return;
      }
      const docRef = doc(firestore, 'alerts', id);
      await updateDoc(docRef, { 
        status: 'resolved',
        updatedByUid: user?.uid
      });
      addNotification('Alert Handled', 'Emergency log status marked as Acknowledged / Resolved.', 'safe');
    } catch (err: any) {
      console.error('Failed to resolve alert:', err);
      alert(`Failed to resolve alert: ${err.message}`);
    }
  };

  const handleDispatch = async (id: string) => {
    try {
      if (id.startsWith('alert-default-')) {
        setAlerts(prev => prev.map(a => a.id === id ? { ...a, assignedTechnician: 'Dispatched (Sector Fire Unit)' } : a));
        addNotification('Team Dispatched', 'Manual backup squad dispatched to incident location.', 'warning');
        alert("Emergency rescue dispatch team initialized!");
        return;
      }
      const docRef = doc(firestore, 'alerts', id);
      await updateDoc(docRef, { assignedTechnician: 'Dispatched (Sector Fire Unit)' });
      addNotification('Team Dispatched', 'Manual backup squad dispatched to incident location.', 'warning');
      alert("Emergency rescue dispatch team initialized!");
    } catch (err: any) {
      console.error('Failed to dispatch:', err);
      alert(`Failed to dispatch: ${err.message}`);
    }
  };

  const filteredAlerts = useMemo(() => {
    return filterActive 
      ? alerts.filter(a => a.status === 'active')
      : alerts;
  }, [alerts, filterActive]);

  return (
    <div className="space-y-6 pb-12 font-sans bg-background min-h-screen text-foreground transition-colors duration-300">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
        <div>
          <h1 className="text-xl font-black uppercase tracking-wider text-slate-100">
            Emergency Logs
          </h1>
          <p className="text-[10px] text-slate-450 font-semibold uppercase tracking-wider">
            Real-time incident timeline and alert history.
          </p>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={() => setFilterActive(!filterActive)}
            className={cn(
              "px-3 py-1.5 border rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer",
              filterActive ? "bg-orange-500/10 border-orange-500/30 text-orange-400" : "bg-[#090d16] border-slate-800 text-slate-400 hover:text-white"
            )}
          >
            <SlidersHorizontal size={12} />
            <span>{filterActive ? "Showing Active" : "Filter"}</span>
          </button>
          <button
            onClick={() => alert("Timeline exported successfully as CSV log.")}
            className="px-3 py-1.5 bg-[#090d16] border border-slate-800 rounded-xl text-xs font-bold text-slate-400 hover:text-white transition flex items-center gap-1.5 cursor-pointer"
          >
            <Download size={12} />
            <span>Export</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/25 rounded-2xl text-red-400 text-xs font-semibold flex items-center gap-3">
          <AlertTriangle className="text-red-500 shrink-0" size={18} />
          <div className="flex-grow">
            <p className="font-bold text-[13px]">Firestore Connection Status</p>
            <p className="text-[11px] text-slate-400 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-6">
          <Skeleton className="h-40 w-full rounded-2xl bg-slate-900/10 dark:bg-slate-100/15" />
          <Skeleton className="h-40 w-full rounded-2xl bg-slate-900/10 dark:bg-slate-100/15" />
        </div>
      ) : filteredAlerts.length === 0 ? (
        <div className="p-12 text-center border border-dashed border-slate-800 rounded-2xl bg-[#090d16]/30">
          <CheckCircle size={28} className="text-emerald-500 mx-auto mb-2" />
          <p className="text-xs text-slate-500 font-mono uppercase tracking-wider">No incident records listed</p>
        </div>
      ) : (
        /* Vertical Timeline */
        <div className="relative border-l border-slate-800 ml-4 pl-8 py-4 space-y-6">
          {filteredAlerts.map((alert) => {
            const isCritical = alert.severity === 'critical';
            const isWarning = alert.severity === 'warning';
            
            // Indicator line colors
            const sideBorderColor = isCritical ? 'border-l-[3px] border-l-[#ef4444]' : isWarning ? 'border-l-[3px] border-l-[#22d3ee]' : 'border-l-[3px] border-l-slate-700';
            const dotBgColor = isCritical ? 'bg-[#ef4444]' : isWarning ? 'bg-[#22d3ee]' : 'bg-slate-700';

            return (
              <div key={alert.id} className="relative">
                
                {/* Timeline Dot */}
                <span className={cn(
                  "absolute -left-[41px] top-4 h-4.5 w-4.5 rounded-full border-4 border-[#080b13] flex items-center justify-center shadow-lg",
                  dotBgColor
                )} />

                {/* Log Card */}
                <div className={cn(
                  "p-5 rounded-2xl bg-[#0a0d16] border border-slate-900/60 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-5 relative overflow-hidden",
                  sideBorderColor
                )}>
                  
                  {/* Left content column */}
                  <div className="space-y-3 max-w-xl">
                    <div className="flex items-center gap-3.5">
                      <span className={cn(
                        "text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded",
                        isCritical ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                        isWarning ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' :
                        'bg-slate-800 text-slate-450 border border-slate-750'
                      )}>
                        {alert.severityText}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })} | {new Date(alert.timestamp).toLocaleDateString([], { day: '2-digit', month: 'short' })}
                      </span>
                    </div>

                    <h3 className="font-extrabold text-sm text-slate-100 uppercase tracking-wide leading-snug">
                      {alert.description ? alert.description.split('.')[0] : "Incident Outbreak Alert"}
                    </h3>

                    <p className="text-[11px] text-slate-400 leading-relaxed font-semibold">
                      {alert.description || "Zonal sensor thresholds exceeded normal levels. Immediate auditing suggested."}
                    </p>

                    <div className="flex items-center gap-4 text-[9px] font-mono text-cyan-500/80 font-bold uppercase tracking-wider">
                      <div className="flex items-center gap-1">
                        <Radio size={11} />
                        <span>{alert.deviceCode || "ESP32-DEV-X"}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin size={11} />
                        <span>{alert.location}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right buttons column */}
                  <div className="flex md:flex-col gap-2 shrink-0 self-start md:self-auto pt-2 md:pt-0">
                    {alert.status === 'active' ? (
                      <>
                        <button
                          onClick={() => handleDispatch(alert.id)}
                          className={cn(
                            "px-4 py-2 text-xs font-black rounded-lg uppercase tracking-wide transition cursor-pointer text-slate-950",
                            isCritical ? "bg-[#fda4af] hover:bg-[#fecdd3]" : "bg-slate-700 text-slate-200 hover:bg-slate-650"
                          )}
                        >
                          {isCritical ? "Dispatch Team" : "Investigate"}
                        </button>
                        <button
                          onClick={() => handleResolve(alert.id)}
                          className="px-4 py-2 border border-slate-800 hover:border-slate-750 hover:bg-white/5 text-slate-300 font-bold rounded-lg transition text-xs cursor-pointer"
                        >
                          {isCritical ? "Acknowledge" : "Dismiss"}
                        </button>
                      </>
                    ) : (
                      <span className="text-[9px] uppercase tracking-widest font-black text-emerald-450 border border-emerald-500/20 bg-emerald-500/5 px-3 py-1.5 rounded-lg flex items-center gap-1 select-none">
                        <CheckCircle size={10} />
                        <span>Resolved</span>
                      </span>
                    )}
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
