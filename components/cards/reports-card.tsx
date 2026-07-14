'use client';

import React, { useState, useMemo } from 'react';
import { HistoryTelemetry } from '@/lib/firebase/rtdb';
import { getSmokeDensity } from '@/lib/utils/smoke';
import { GlassCard } from '../ui/glass-card';
import { jsPDF } from 'jspdf';
import { Download, FileText, Table } from 'lucide-react';

interface ReportsCardProps {
  historyData: HistoryTelemetry[];
}

export function ReportsCard({ historyData }: ReportsCardProps) {
  const [dateRange, setDateRange] = useState<'day' | 'week' | 'month' | 'custom'>('week');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Filter history based on range selection
  const filteredData = useMemo(() => {
    if (!historyData || historyData.length === 0) return [];
    
    const nowMs = Date.now();
    let minTimeMs = 0;

    if (dateRange === 'day') {
      minTimeMs = nowMs - 1000 * 60 * 60 * 24;
    } else if (dateRange === 'week') {
      minTimeMs = nowMs - 1000 * 60 * 60 * 24 * 7;
    } else if (dateRange === 'month') {
      minTimeMs = nowMs - 1000 * 60 * 60 * 24 * 30;
    } else if (dateRange === 'custom' && startDate && endDate) {
      const startMs = new Date(startDate).getTime();
      const endMs = new Date(endDate).getTime();
      return historyData.filter(h => {
        const hMs = h.timestamp * 1000;
        return hMs >= startMs && hMs <= (endMs + 1000 * 60 * 60 * 24); // inclusive day
      });
    } else {
      // Default fallback range
      minTimeMs = nowMs - 1000 * 60 * 60 * 24 * 7;
    }

    return historyData.filter(h => h.timestamp * 1000 >= minTimeMs);
  }, [historyData, dateRange, startDate, endDate]);

  const handleDownloadCSV = () => {
    if (filteredData.length === 0) return;
    
    const headers = ['Timestamp', 'Temperature (C)', 'Humidity (%)', 'Gas (PPM)', 'Derived Smoke (%)', 'Flame Sensor', 'Fire Status'];
    const rows = filteredData.map(item => [
      `"${new Date(item.timestamp * 1000).toLocaleString()}"`,
      item.temperature,
      item.humidity,
      item.gas,
      getSmokeDensity(item.gas).toFixed(1),
      item.flame ? 'TRIGGERED' : 'CLEAR',
      item.fireStatus ? 'ALARM ACTIVE' : 'CLEAR'
    ]);
    
    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `ignis_guard_telemetry_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadPDF = () => {
    if (filteredData.length === 0) return;
    
    const doc = new jsPDF();
    
    // Header styling
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(239, 68, 68); // critical red logo
    doc.text('IGNIS-GUARD COMMAND CONTROL CENTER', 14, 20);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text(`Document Type: Telemetry Audit Log`, 14, 26);
    doc.text(`Generated Date: ${new Date().toLocaleString()}`, 14, 31);
    doc.text(`Log Entries Count: ${filteredData.length} readings`, 14, 36);

    // Stats calculations
    const avgTemp = filteredData.reduce((sum, item) => sum + item.temperature, 0) / filteredData.length;
    const avgGas = filteredData.reduce((sum, item) => sum + item.gas, 0) / filteredData.length;
    const avgHumid = filteredData.reduce((sum, item) => sum + item.humidity, 0) / filteredData.length;

    // Draw Summary box
    doc.setFillColor(248, 250, 252);
    doc.rect(14, 42, 182, 30, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.rect(14, 42, 182, 30, 'D');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text('Average Telemetry Baselines:', 18, 48);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(`Average Temperature: ${avgTemp.toFixed(1)} °C`, 18, 54);
    doc.text(`Average Gas Concentration: ${avgGas.toFixed(0)} PPM`, 18, 60);
    doc.text(`Average Humidity Level: ${avgHumid.toFixed(0)}%`, 18, 66);

    // List logs Table headers
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text('Chronological Telemetry Feed (Last 20 entries):', 14, 82);

    doc.setFontSize(8);
    doc.text('Timestamp', 14, 89);
    doc.text('Temp (C)', 65, 89);
    doc.text('Humid (%)', 95, 89);
    doc.text('Gas (PPM)', 125, 89);
    doc.text('Flame Pin', 155, 89);
    doc.text('Fire Alarm', 178, 89);

    doc.setDrawColor(15, 23, 42);
    doc.setLineWidth(0.4);
    doc.line(14, 91, 196, 91);

    doc.setFont('helvetica', 'normal');
    let y = 96;

    // Show last 20 entries to ensure readability and fit on page
    filteredData.slice(-20).forEach((item) => {
      if (y > 280) {
        doc.addPage();
        y = 20;
      }
      doc.text(new Date(item.timestamp * 1000).toLocaleString(), 14, y);
      doc.text(item.temperature.toFixed(1), 65, y);
      doc.text(`${item.humidity.toFixed(0)}%`, 95, y);
      doc.text(item.gas.toString(), 125, y);
      doc.text(item.flame ? 'ALERT' : 'CLEAR', 155, y);
      doc.text(item.fireStatus ? 'TRIGGERED' : 'CLEAR', 178, y);
      y += 8;
    });

    doc.save(`ignis_guard_report_${Date.now()}.pdf`);
  };

  return (
    <GlassCard className="p-6 border-slate-850 border-t-2 border-t-orange-500/40" hoverEffect={true}>
      <div className="flex items-center gap-2 mb-4 border-b border-slate-800/40 pb-3">
        <FileText className="text-orange-500" size={18} />
        <h3 className="font-extrabold text-sm text-white">Incident & Telemetry Auditor</h3>
      </div>

      <div className="space-y-4">
        {/* Date Selector Toggles */}
        <div className="flex flex-wrap gap-2 text-xs">
          {(['day', 'week', 'month', 'custom'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setDateRange(r)}
              className={`px-3 py-1.5 rounded-lg border font-bold capitalize transition cursor-pointer ${
                dateRange === r
                  ? 'bg-orange-500/10 border-orange-500/20 text-orange-500'
                  : 'text-slate-400 border-slate-850 hover:bg-white/5'
              }`}
            >
              {r === 'day' ? 'Last 24h' : r === 'week' ? 'Last 7 Days' : r === 'month' ? 'Last 30 Days' : 'Custom Range'}
            </button>
          ))}
        </div>

        {/* Custom Range picker inputs */}
        {dateRange === 'custom' && (
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-[9px] uppercase font-bold text-slate-500 mb-1">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[9px] uppercase font-bold text-slate-500 mb-1">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none"
              />
            </div>
          </div>
        )}

        <div className="text-[11px] text-slate-400">
          Selected range matches <span className="font-bold text-white font-mono">{filteredData.length}</span> recorded logs in system memory database.
        </div>

        {/* Actions buttons */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            onClick={handleDownloadCSV}
            disabled={filteredData.length === 0}
            className="py-2.5 bg-white/5 border border-slate-800 hover:border-slate-700 disabled:opacity-40 text-slate-200 hover:text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-95"
          >
            <Table size={13} />
            <span>Download CSV</span>
          </button>
          <button
            onClick={handleDownloadPDF}
            disabled={filteredData.length === 0}
            className="py-2.5 bg-orange-500 hover:bg-orange-600 disabled:opacity-40 text-slate-955 hover:text-black font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer active:scale-95"
          >
            <Download size={13} />
            <span>Download PDF</span>
          </button>
        </div>
      </div>
    </GlassCard>
  );
}
