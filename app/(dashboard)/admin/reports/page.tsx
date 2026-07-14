'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { fetchReports, updateReportStatus, CrowdsourcedReport, defaultReportsList, getReportPhoto, deleteReport } from '@/lib/firebase/reports';
import { GlassCard } from '@/components/ui/glass-card';
import { Skeleton } from '@/components/ui/skeleton';
import { exportReportPDF } from '@/lib/utils/pdf';
import { cn } from '@/lib/utils';
import { 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  FileText, 
  MapPin, 
  Phone, 
  SlidersHorizontal,
  Flame,
  Activity,
  Maximize2,
  AlertTriangle,
  X
} from 'lucide-react';
import { useNotifications } from '@/lib/firebase/notifications';

const svgPlaceholder = `data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMDAiIGhlaWdodD0iMjAwIiB2aWV3Qm94PSIwIDAgMzAwIDIwMCIgc3R5bGU9ImJhY2tncm91bmQ6Ignis-Guard;IHBhZGQ6IDBweDsiPjwvc3ZnPg==`;

export default function AdminReportsPage() {
  const [reports, setReports] = useState<CrowdsourcedReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { addNotification } = useNotifications();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Filters (Defaulting to 'pending' to show only new/pending hazard reports)
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'acknowledged' | 'resolved'>('pending');
  const [severityFilter, setSeverityFilter] = useState<'all' | 'Low' | 'Medium' | 'High' | 'Critical'>('all');

  const handleDelete = async (reportId: string) => {
    try {
      // Optimistically remove it from state so it disappears instantly
      setReports(prev => prev.filter(r => r.id !== reportId));
      setConfirmDeleteId(null);
      
      await deleteReport(reportId);
      addNotification('Report Removed', 'Hazard report has been deleted from the active feed.', 'safe');
    } catch (err) {
      console.error("Failed to delete report:", err);
      loadReports(); // Revert state on error
      alert("Failed to delete report. Please try again.");
    }
  };

  const loadReports = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchReports();
      setReports(data);
    } catch (err: any) {
      console.error(err);
      setError(`Firestore permission/connection failed: ${err.message}. Loaded local offline data.`);
      setReports(defaultReportsList);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleStatusChange = async (reportId: string, newStatus: 'pending' | 'acknowledged' | 'resolved') => {
    const report = reports.find(r => r.id === reportId);
    if (!report) return;

    try {
      // Optimistically update local state to reflect instantly in UI
      setReports(prev => prev.map(r => r.id === reportId ? { ...r, status: newStatus } : r));

      await updateReportStatus(reportId, newStatus);
      
      const locText = report.nearestStation || 'Kolkata Area';
      addNotification(
        'Hazard Report Acknowledged',
        `Report at ${locText} has been acknowledged and moved to active response.`,
        'safe'
      );
    } catch (err) {
      console.error("Failed to update status:", err);
      // Revert state on error
      loadReports();
      alert("Failed to update status. Please try again.");
    }
  };

  const handleDispatch = async (reportId: string) => {
    const report = reports.find(r => r.id === reportId);
    if (!report) return;

    try {
      // Optimistically update local state
      setReports(prev => prev.map(r => r.id === reportId ? { ...r, status: 'acknowledged' } : r));

      await updateReportStatus(reportId, 'acknowledged');
      
      const locText = report.nearestStation || 'Kolkata Area';
      addNotification(
        'Hazard Report Acknowledged',
        `Report at ${locText} has been acknowledged and moved to active response. Zonal emergency responders dispatched.`,
        'warning'
      );
      
      // Trigger Twilio SMS alert dispatch instantly in the background
      try {
        const response = await fetch('/api/alerts/sms', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            location: `${report.nearestStation || 'Kolkata Area'} (Lat: ${report.latitude.toFixed(5)}, Lng: ${report.longitude.toFixed(5)})`,
            temperature: report.severity === 'Critical' ? 65 : report.severity === 'High' ? 45 : 30,
            gasLevel: report.severity === 'Critical' ? 1200 : report.severity === 'High' ? 800 : 400,
            severityText: report.severity,
            fireType: report.description,
            alarmDuration: '0s (Immediate manual dispatch request)'
          })
        });
        const data = await response.json();
        if (response.ok) {
          alert(`Dispatch squad routed and Twilio SMS Alert sent! (Mode: ${data.mode})`);
        } else {
          alert(`Dispatch squad routed, but Twilio SMS failed: ${data.message}`);
        }
      } catch (smsErr: any) {
        console.error("SMS Dispatch error:", smsErr);
        alert(`Dispatch squad routed, but Twilio API error: ${smsErr.message}`);
      }
    } catch (err) {
      console.error("Failed to dispatch:", err);
      // Revert state on error
      loadReports();
      alert("Failed to update dispatch status.");
    }
  };

  const filteredReports = useMemo(() => {
    return reports.filter(r => {
      const statusMatch = statusFilter === 'all' || r.status === statusFilter;
      const severityMatch = severityFilter === 'all' || r.severity === severityFilter;
      return statusMatch && severityMatch;
    });
  }, [reports, statusFilter, severityFilter]);

  return (
    <div className="space-y-6 pb-12 font-sans bg-background min-h-screen text-foreground transition-colors duration-300">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-widest text-cyan-500">
            • Live Feed
          </span>
          <h1 className="text-xl font-black uppercase tracking-wider text-slate-100 mt-1">
            Crowdsourced Hazard Reports
          </h1>
          <p className="text-[10px] text-slate-450 font-semibold uppercase tracking-wider mt-0.5">
            Monitoring public submissions across Kolkata jurisdiction.
          </p>
        </div>

        {/* Toggles */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex bg-slate-950/60 border border-slate-900 rounded-xl p-1 gap-1 text-[10px] font-bold">
            <button
              onClick={() => { setStatusFilter('pending'); }}
              className={cn("px-3 py-1 rounded-lg uppercase tracking-wider transition cursor-pointer",
                statusFilter === 'pending' ? "bg-[#0c1824] text-[#00e1ff]" : "text-slate-500 hover:text-slate-350"
              )}
            >
              Pending
            </button>
            <button
              onClick={() => { setStatusFilter('acknowledged'); }}
              className={cn("px-3 py-1 rounded-lg uppercase tracking-wider transition cursor-pointer",
                statusFilter === 'acknowledged' ? "bg-[#0c1824] text-[#00e1ff]" : "text-slate-500 hover:text-slate-350"
              )}
            >
              Acknowledged
            </button>
            <button
              onClick={() => { setStatusFilter('resolved'); }}
              className={cn("px-3 py-1 rounded-lg uppercase tracking-wider transition cursor-pointer",
                statusFilter === 'resolved' ? "bg-[#0c1824] text-[#00e1ff]" : "text-slate-500 hover:text-slate-350"
              )}
            >
              Resolved
            </button>
            <button
              onClick={() => { setStatusFilter('all'); }}
              className={cn("px-3 py-1 rounded-lg uppercase tracking-wider transition cursor-pointer",
                statusFilter === 'all' ? "bg-[#0c1824] text-[#00e1ff]" : "text-slate-500 hover:text-slate-350"
              )}
            >
              All Statuses
            </button>
          </div>

          <div className="flex bg-slate-950/60 border border-slate-900 rounded-xl p-1 gap-1 text-[10px] font-bold">
            <button
              onClick={() => { setSeverityFilter(severityFilter === 'Critical' ? 'all' : 'Critical'); }}
              className={cn("px-3 py-1 rounded-lg uppercase tracking-wider transition cursor-pointer",
                severityFilter === 'Critical' ? "bg-red-500/10 text-red-400 border border-red-500/20" : "text-slate-500 hover:text-slate-350"
              )}
            >
              Critical Only
            </button>
          </div>

          <button
            onClick={loadReports}
            className="px-3 py-1.5 bg-[#090d16] border border-slate-800 rounded-xl text-xs font-bold text-slate-400 hover:text-white transition flex items-center gap-1.5 cursor-pointer"
          >
            <SlidersHorizontal size={12} />
            <span>Sync</span>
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <Skeleton className="h-72 rounded-2xl bg-slate-900/10 dark:bg-slate-100/15" />
          <Skeleton className="h-72 rounded-2xl bg-slate-900/10 dark:bg-slate-100/15" />
        </div>
      ) : (
        /* High Fidelity Card Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
          
          {/* Firestore Dynamic Reports */}
          {filteredReports.map((report) => {
            const isCritical = report.severity === 'Critical' || report.severity === 'High';
            const badgeColor = report.severity === 'Critical' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                               report.severity === 'High' ? 'bg-orange-500/10 text-orange-450 border border-orange-500/20' :
                               report.severity === 'Medium' ? 'bg-amber-500/10 text-amber-450 border border-amber-500/20' :
                               'bg-blue-500/10 text-blue-400 border border-blue-500/20';

            return (
              <div key={report.id} className="rounded-2xl bg-[#0a0d16] border border-slate-900/80 shadow-md flex flex-col justify-between overflow-hidden relative min-h-[360px]">
                
                {/* Image Panel */}
                <div className="h-40 w-full overflow-hidden bg-slate-950 border-b border-slate-900 relative">
                  <div className="absolute top-3 left-3 z-10 flex gap-1.5">
                    <span className={cn("text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded shadow-lg", badgeColor)}>
                      {report.severity}
                    </span>
                    <span className="text-[8px] bg-slate-950/80 backdrop-blur text-slate-400 px-2 py-0.5 rounded font-bold uppercase shadow-lg">
                      {new Date(report.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} IST
                    </span>
                  </div>

                  {/* Absolute positioned Delete button (X) */}
                  <div className="absolute top-3 right-3 z-10">
                    {confirmDeleteId === report.id ? (
                      <button
                        onClick={() => handleDelete(report.id!)}
                        onMouseLeave={() => setConfirmDeleteId(null)}
                        className="px-2 py-0.5 bg-red-600 hover:bg-red-700 text-white font-black uppercase rounded text-[8px] tracking-wider transition active:scale-95 cursor-pointer shadow-lg"
                      >
                        Confirm Delete?
                      </button>
                    ) : (
                      <button
                        onClick={() => setConfirmDeleteId(report.id!)}
                        className="p-1.5 bg-slate-950/80 hover:bg-red-950/80 border border-white/5 hover:border-red-500/20 text-slate-400 hover:text-red-400 rounded-lg transition cursor-pointer shadow-lg"
                        title="Delete Report"
                      >
                        <X size={10} />
                      </button>
                    )}
                  </div>

                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src={getReportPhoto(report.photoUrl, report.id)} 
                    alt="Incident Outbreak" 
                    className="h-full w-full object-cover transition hover:scale-105 duration-300"
                    onError={(e) => {
                      (e.target as HTMLImageElement).onerror = null;
                      (e.target as HTMLImageElement).src = getReportPhoto(undefined, report.id);
                    }}
                  />
                </div>

                {/* Card Body */}
                <div className="p-4 flex-grow flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-extrabold text-xs text-white uppercase tracking-wider truncate">
                        {report.nearestStation.includes("Bowbazar") ? "Bowbazar Area Fire" :
                         report.nearestStation.includes("Salt Lake") ? "Industrial Fire - Sector 5" : "Incidency Hub Outbreak"}
                      </h3>
                      
                      <span className="text-[8px] border border-slate-800 text-slate-450 px-1.5 py-0.5 rounded font-black tracking-widest uppercase">
                        {report.status}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-400 font-medium italic leading-relaxed line-clamp-3">
                      "{report.description}"
                    </p>
                  </div>

                  {/* Location Coordinate tag */}
                  <div className="p-2.5 bg-slate-950/60 border border-slate-900 rounded-xl flex items-center gap-2 text-[9px] font-mono text-cyan-500 font-bold uppercase tracking-wider">
                    <MapPin size={12} className="text-slate-500" />
                    <span>{report.latitude.toFixed(4)}° N, {report.longitude.toFixed(4)}° E</span>
                  </div>
                </div>

                {/* Dispatch Triage buttons */}
                {report.status === 'pending' && (
                  <div className="p-4 pt-0 flex gap-2 border-t border-slate-900/60 mt-2">
                    <button
                      onClick={() => handleDispatch(report.id!)}
                      className="flex-grow py-2 bg-[#fda4af] hover:bg-[#fecdd3] text-[#991b1b] font-black uppercase rounded-lg text-[10px] tracking-wide transition active:scale-95 cursor-pointer"
                    >
                      Dispatch
                    </button>
                    <button
                      onClick={() => handleStatusChange(report.id!, 'acknowledged')}
                      className="flex-grow py-2 bg-slate-900 border border-slate-800 text-slate-350 hover:text-white uppercase font-bold rounded-lg text-[10px] tracking-wide transition cursor-pointer"
                    >
                      Acknowledge
                    </button>
                  </div>
                )}
                {report.status === 'acknowledged' && (
                  <div className="p-4 pt-0 flex gap-2 border-t border-slate-900/60 mt-2">
                    <button
                      onClick={() => handleStatusChange(report.id!, 'resolved')}
                      className="w-full py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:text-emerald-350 font-bold uppercase rounded-lg text-[10px] tracking-wide transition cursor-pointer"
                    >
                      Mark as Resolved
                    </button>
                  </div>
                )}
                {report.status === 'resolved' && (
                  <div className="p-4 pt-0 flex gap-2 border-t border-slate-900/60 mt-2">
                    <div className="w-full py-2 text-center text-slate-550 font-mono text-[9px] uppercase tracking-wider">
                      Incident Resolved
                    </div>
                  </div>
                )}

              </div>
            );
          })}

          {/* SENSOR ALERT - Special style card matching the screenshot! */}
          {(statusFilter === 'all' || statusFilter === 'pending') && (
            <div className="rounded-2xl bg-[#12080f] border border-red-500/20 shadow-[inset_0_0_20px_rgba(239,68,68,0.03)] flex flex-col justify-between overflow-hidden relative min-h-[360px] p-5">
              <div className="space-y-4 flex-grow flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded bg-red-500/25 text-red-400 border border-red-500/30 animate-pulse">
                      Sensor Alert
                    </span>
                    <span className="text-[8px] bg-red-500/10 text-red-450 border border-red-500/20 px-2 py-0.5 rounded font-bold uppercase tracking-wider">
                      Live
                    </span>
                  </div>

                  <div className="relative">
                    <h3 className="font-black text-lg text-red-500 uppercase tracking-widest animate-pulse">
                      Temp Anomaly
                    </h3>
                    
                    {/* Vertical bar graphic background decoration */}
                    <div className="flex gap-1 h-12 items-end mt-3 opacity-30 select-none">
                      <span className="h-4 w-1.5 bg-red-500 rounded" />
                      <span className="h-8 w-1.5 bg-red-500 rounded" />
                      <span className="h-10 w-1.5 bg-red-500 rounded animate-pulse" />
                      <span className="h-6 w-1.5 bg-red-500 rounded" />
                      <span className="h-12 w-1.5 bg-red-500 rounded animate-pulse" />
                      <span className="h-9 w-1.5 bg-red-500 rounded" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-200">Server Room B-4</p>
                    <span className="text-[8px] bg-slate-900 border border-slate-800 text-slate-450 px-1.5 py-0.5 rounded font-black tracking-widest uppercase">
                      Auto-Detect
                    </span>
                  </div>

                  <p className="text-[10px] text-red-400/90 leading-relaxed font-semibold">
                    ERR: Ambient temp exceeded 45C threshold. Rapid rise detected over 60s window.
                  </p>
                </div>

                <button
                  onClick={() => alert("Manual sensor alert override initiated.")}
                  className="w-full py-2 bg-slate-900 border border-red-500/30 hover:border-red-500/50 hover:bg-slate-950 text-red-400 font-extrabold uppercase rounded-lg text-[10px] tracking-widest transition active:scale-95 cursor-pointer shadow-lg mt-3"
                >
                  Override
                </button>
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
}
