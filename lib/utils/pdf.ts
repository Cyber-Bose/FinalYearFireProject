import { jsPDF } from 'jspdf';
import { Device } from '@/lib/devices/registry';
import { LiveTelemetry, HistoryTelemetry } from '@/lib/firebase/rtdb';
import { CrowdsourcedReport } from '@/lib/firebase/reports';

// Generate Telemetry Report PDF
export function exportTelemetryPDF(
  device: Device,
  liveData: LiveTelemetry | null,
  history: HistoryTelemetry[]
) {
  const doc = new jsPDF();
  const timestamp = new Date().toLocaleString();

  // Draw Header Banner
  doc.setFillColor(239, 68, 68); // Red banner
  doc.rect(0, 0, 210, 30, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('IGNIS-GUARD TELEMETRY REPORT', 15, 20);

  // Metadata
  doc.setTextColor(51, 65, 85);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generated on: ${timestamp}`, 15, 40);
  doc.text(`Device ID: ${device.id}`, 15, 46);
  doc.text(`Device Name: ${device.name}`, 15, 52);
  doc.text(`Placement: ${device.building}, ${device.floor}, ${device.room}`, 15, 58);
  doc.text(`Data Source: ${device.isReal ? 'Live Physical Sensor Grid' : 'Simulated Node'}`, 15, 64);

  // Coordinates
  doc.text(`Latitude: ${device.latitude.toFixed(6)}° N`, 120, 46);
  doc.text(`Longitude: ${device.longitude.toFixed(6)}° E`, 120, 52);

  // Line separator
  doc.setDrawColor(226, 232, 240);
  doc.line(15, 70, 195, 70);

  // Live Readings Section
  doc.setTextColor(239, 68, 68);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('CURRENT LIVE READINGS', 15, 80);

  doc.setTextColor(51, 65, 85);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  if (liveData) {
    doc.text(`• Temperature: ${liveData.temperature.toFixed(1)} °C`, 20, 90);
    doc.text(`• Humidity: ${liveData.humidity.toFixed(1)} %`, 20, 97);
    doc.text(`• MQ-2 Gas Levels: ${liveData.gas} PPM`, 20, 104);
    doc.text(`• Flame Sensor Triggered: ${liveData.flame ? 'YES (FIRE ALARM ACTIVE)' : 'NO (CLEAR)'}`, 20, 111);
    doc.text(`• System Severity Status: ${liveData.fireStatus ? 'CRITICAL EMERGENCY' : 'SAFE'}`, 20, 118);
  } else {
    doc.text('No live telemetry reading available.', 20, 90);
  }

  // Line separator
  doc.line(15, 126, 195, 126);

  // History Log Section
  doc.setTextColor(239, 68, 68);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('HISTORICAL LOG (LAST 24 HOURS)', 15, 136);

  doc.setTextColor(51, 65, 85);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  
  // Table headers
  doc.text('Timestamp', 18, 146);
  doc.text('Temp (°C)', 70, 146);
  doc.text('Humid (%)', 100, 146);
  doc.text('Gas (PPM)', 130, 146);
  doc.text('Fire Status', 160, 146);
  
  doc.line(15, 149, 195, 149);
  
  doc.setFont('helvetica', 'normal');
  let y = 155;
  
  const historySlice = history.slice(-10); // Print last 10 records for layout simplicity
  historySlice.forEach((h, index) => {
    if (y > 280) return; // prevent overflow
    const dateStr = new Date(h.timestamp * 1000).toLocaleString();
    doc.text(dateStr, 18, y);
    doc.text(`${h.temperature.toFixed(1)}`, 70, y);
    doc.text(`${h.humidity.toFixed(1)}`, 100, y);
    doc.text(`${h.gas}`, 130, y);
    doc.text(h.fireStatus ? 'ACTIVE ALERT' : 'SAFE', 160, y);
    y += 8;
  });

  // Save the PDF
  doc.save(`telemetry_report_${device.id}_${Date.now()}.pdf`);
}

// Generate Crowdsourced Incident Report PDF
export function exportReportPDF(report: CrowdsourcedReport) {
  const doc = new jsPDF();
  const dateStr = new Date(report.timestamp).toLocaleString();

  // Draw Header Banner
  doc.setFillColor(220, 38, 38); // Bold red banner
  doc.rect(0, 0, 210, 35, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('IGNIS-GUARD HAZARD REPORT', 15, 22);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Official Dispatch Logs | Report ID: ${report.id || 'N/A'}`, 15, 29);

  // Left Column - Reporter Details
  doc.setTextColor(51, 65, 85);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('REPORTER DETAILS', 15, 50);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Name: ${report.reporterName}`, 15, 58);
  doc.text(`Phone: ${report.reporterPhone}`, 15, 65);
  doc.text(`Timestamp: ${dateStr}`, 15, 72);
  doc.text(`Severity Level: ${report.severity.toUpperCase()}`, 15, 79);

  // Right Column - Geo-Location
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('LOCATION DETAILS', 120, 50);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Latitude: ${report.latitude.toFixed(6)}° N`, 120, 58);
  doc.text(`Longitude: ${report.longitude.toFixed(6)}° E`, 120, 65);
  doc.text(`Nearest Station: ${report.nearestStation}`, 120, 72);
  doc.text(`Station Distance: ~${report.distanceToStation} km`, 120, 79);

  // Divider
  doc.setDrawColor(226, 232, 240);
  doc.line(15, 86, 195, 86);

  // Incident Description
  doc.setTextColor(51, 65, 85);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text('HAZARD DESCRIPTION', 15, 96);

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  const splitDesc = doc.splitTextToSize(report.description, 180);
  doc.text(splitDesc, 15, 104);

  // Footer Disclaimer
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text('This is an auto-generated official emergency log from the Ignis-Guard IoT fire detection dashboard.', 15, 275);
  doc.text('Emergency response lines: State Fire Brigade (101) | State Medical Emergency (102).', 15, 280);

  // Save the PDF
  doc.save(`incident_report_${report.id || Date.now()}.pdf`);
}
