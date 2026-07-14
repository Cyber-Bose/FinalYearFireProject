import React, { useState, useEffect } from 'react';
import Header from '../components/Header';
import StatusBanner from '../components/StatusBanner';
import SensorCard from '../components/SensorCard';
import GPSTracker from '../components/GPSTracker';
import IncidentMap from '../components/IncidentMap';
import TrendsChart from '../components/TrendsChart';
import ContactManager from '../components/ContactManager';
import AlertTimeline from '../components/AlertTimeline';
import DeviceSelector from '../components/DeviceSelector';
import Simulator from '../components/Simulator';
import CrowdfundReportForm from '../components/CrowdfundReportForm';
import ActiveOutbreaksList from '../components/ActiveOutbreaksList';
import MajorAccidents from '../components/MajorAccidents';
import ServicesWorks from '../components/ServicesWorks';
import PostfireReport from '../components/PostfireReport';
import { 
  useFirebaseConnection,
  useFirebaseLive,
  useFirebaseHistory,
  useFirebaseContacts,
  useFirebaseAlertHistory,
  useFirebaseCrowdfundedReports
} from '../hooks/useFirebaseListener';
import { ShieldCheck, Flame, AlertCircle, Map, Send, Calendar, PhoneCall, FileText, HardDrive } from 'lucide-react';
import { ref, set } from 'firebase/database';
import { db } from '../firebase/config';

export default function Dashboard({ user, onLogout }) {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [selectedDevice, setSelectedDevice] = useState('esp32_hardware');
  const [activeTab, setActiveTab] = useState('overview'); // For normal user: 'overview', 'report', 'services', 'accidents'
  const [mapFocus, setMapFocus] = useState(null);
  
  // Simulated state for mock nodes
  const [simulatedData, setSimulatedData] = useState({
    fire: false,
    flame: false,
    gas: 412,
    temperature: 30.5,
    humidity: 82.1,
    gpsFix: false,
    latitude: 0,
    longitude: 0,
    satellites: 0,
    googleMaps: 'Not Available',
    timestamp: Math.round(Date.now() / 1000)
  });

  // Firebase Realtime DB subscriptions
  const isConnected = useFirebaseConnection();
  const { data: liveTele, loading: liveLoading } = useFirebaseLive();
  const { history, loading: historyLoading } = useFirebaseHistory();
  const { contacts, addContact, deleteContact } = useFirebaseContacts();
  const { alerts, logAlert } = useFirebaseAlertHistory();
  const { reports: crowdfundedReports, addCrowdfundedReport, resolveCrowdfundedReport } = useFirebaseCrowdfundedReports();

  // Keep body HTML matching theme changes
  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      root.style.backgroundColor = '#080B13';
    } else {
      root.classList.remove('dark');
      root.style.backgroundColor = '#F3F4F6';
    }
  }, [isDarkMode]);

  // Handle local simulator data pushes
  const handleLocalSimulationChange = (newValues) => {
    setSimulatedData({
      ...newValues,
      timestamp: Math.round(Date.now() / 1000)
    });
  };

  // Trigger manual SMS test alert by writing fire: true to database
  const triggerManualSMSAlert = async () => {
    const activePhoneNumbers = contacts.map(c => c.phone).filter(Boolean);
    const dateStr = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

    // Derive current location string
    const locLat = selectedDevice === 'esp32_hardware' ? (liveTele?.latitude || 22.5726) : (simulatedData.latitude || 22.5726);
    const locLng = selectedDevice === 'esp32_hardware' ? (liveTele?.longitude || 88.3639) : (simulatedData.longitude || 88.3639);
    const isGpsLocked = selectedDevice === 'esp32_hardware' ? liveTele?.gpsFix : simulatedData.gpsFix;
    
    const locationText = isGpsLocked && locLat !== 0 
      ? `${locLat.toFixed(6)}° N, ${locLng.toFixed(6)}° E` 
      : 'Approximate Location (22.5726° N, 88.3639° E)';

    const sensorTemp = selectedDevice === 'esp32_hardware' ? (liveTele?.temperature || 31.0) : simulatedData.temperature;
    const sensorGas = selectedDevice === 'esp32_hardware' ? (liveTele?.gas || 400) : simulatedData.gas;

    const textMessage = `🔥 FIRE ALERT [TEST DISPATCH]: Detected at ${locationText} at ${dateStr}. Temp: ${sensorTemp}°C, Gas Level: ${sensorGas}. Please respond immediately.`;

    if (selectedDevice === 'esp32_hardware') {
      // Overwrite the Firebase fire telemetry node to true, which triggers the Twilio cloud function
      const fireRef = ref(db, 'FireDetection/Live/fire');
      await set(fireRef, true);
      
      // Also temporarily set gas/temp high to match alarm state in live database
      const liveRef = ref(db, 'FireDetection/Live');
      await set(liveRef, {
        ...(liveTele || {}),
        fire: true,
        flame: true,
        gas: Math.max(liveTele?.gas || 0, 1300),
        temperature: Math.max(liveTele?.temperature || 0, 49.0),
        timestamp: Math.round(Date.now() / 1000)
      });
    } else {
      // Simulated: Log receipt directly into historical timeline
      await logAlert(textMessage, 'success', activePhoneNumbers);
    }
  };

  // Compile active device variables based on dropdown choice
  const activeTelemetry = selectedDevice === 'esp32_hardware' 
    ? (liveTele || {
        fire: false,
        flame: false,
        gas: 0,
        temperature: 0,
        humidity: 0,
        gpsFix: false,
        latitude: 0,
        longitude: 0,
        satellites: 0,
        googleMaps: 'Not Available',
        timestamp: 0
      })
    : simulatedData;

  const showSkeleton = selectedDevice === 'esp32_hardware' && liveLoading;

  // Render Admin View
  const renderAdminDashboard = () => (
    <div className="flex flex-col gap-6">
      
      {/* Top section: Monitored telemetry & map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column - Monitored Status (Telemetry) & Configurations */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          <div>
            <span className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 pl-1">
              Product Monitoring Status
            </span>
            {/* 2x2 Grid of Live Sensor Cards */}
            <div className="grid grid-cols-2 gap-4">
              <SensorCard type="flame" value={activeTelemetry.flame} isDarkMode={isDarkMode} />
              <SensorCard type="gas" value={activeTelemetry.gas} isDarkMode={isDarkMode} />
              <SensorCard type="temperature" value={activeTelemetry.temperature} isDarkMode={isDarkMode} />
              <SensorCard type="humidity" value={activeTelemetry.humidity} isDarkMode={isDarkMode} />
            </div>
          </div>

          {/* GPS Fallback details card */}
          <GPSTracker 
            gpsFix={activeTelemetry.gpsFix}
            latitude={activeTelemetry.latitude}
            longitude={activeTelemetry.longitude}
            satellites={activeTelemetry.satellites}
            isDarkMode={isDarkMode}
          />

          {/* Manage Crowdfunded Outbreaks Card */}
          <div className={`rounded-2xl p-5 border flex flex-col transition-all duration-300 ${
            isDarkMode ? 'glass text-white' : 'glass-light text-slate-800'
          }`}>
            <div className="flex items-center space-x-2.5 mb-4">
              <div className="bg-amber-500/10 p-2 rounded-xl text-amber-500">
                <AlertCircle size={20} />
              </div>
              <div>
                <h2 className="text-sm font-bold uppercase tracking-wider">
                  Manage Crowdfunded Outbreaks
                </h2>
                <p className={`text-xs mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  Review reported fire spots and verification photos from users
                </p>
              </div>
            </div>

            <div className="overflow-y-auto max-h-[280px] pr-1 space-y-3.5 custom-scrollbar flex-grow">
              {crowdfundedReports.length === 0 ? (
                <div className="text-center py-10 text-slate-500 text-xs font-semibold">
                  No active user-reported fire incidents.
                </div>
              ) : (
                crowdfundedReports.map((report) => (
                  <div 
                    key={report.id}
                    className={`p-3 border rounded-xl flex items-center justify-between gap-3 text-xs transition-all duration-200 ${
                      isDarkMode ? 'bg-slate-900/40 border-slate-850 hover:bg-slate-900/60' : 'bg-white border-slate-200 hover:bg-slate-50 shadow-sm'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 max-w-[70%]">
                      {/* Base64 Photo Preview */}
                      {report.photo && (
                        <div className="h-10 w-10 rounded-lg overflow-hidden border border-slate-700/60 bg-black shrink-0 shadow-inner flex items-center justify-center">
                          <img src={report.photo} alt="outbreak preview" className="h-full w-full object-cover" />
                        </div>
                      )}
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className={`px-1.5 py-0.2 rounded text-[8px] font-bold border ${
                            report.severity === 'High' 
                              ? 'bg-red-500/15 border-red-500/30 text-red-400' 
                              : 'bg-orange-500/15 border-orange-500/30 text-orange-400'
                          }`}>
                            {report.severity}
                          </span>
                          <span className="font-mono text-[9px] text-slate-400 font-semibold">
                            {report.latitude.toFixed(4)}, {report.longitude.toFixed(4)}
                          </span>
                        </div>
                        <p className={`font-semibold truncate max-w-[130px] ${isDarkMode ? 'text-slate-350' : 'text-slate-655'}`}>{report.description}</p>
                        <p className="text-[8px] text-slate-500">
                          By {report.reportedBy?.split('@')[0]}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => setMapFocus([report.latitude, report.longitude])}
                        className="px-2 py-1 text-[9px] bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-semibold rounded-lg"
                      >
                        Locate
                      </button>
                      <button
                        onClick={() => resolveCrowdfundedReport(report.id)}
                        className="px-2 py-1 text-[9px] bg-emerald-500/15 hover:bg-emerald-500 text-emerald-400 hover:text-slate-950 font-bold border border-emerald-500/30 rounded-lg"
                      >
                        Resolve
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Device Selector Card */}
          <DeviceSelector 
            currentDevice={selectedDevice}
            onSelectDevice={setSelectedDevice}
            isDarkMode={isDarkMode}
          />

          {/* Contacts database management card */}
          <ContactManager 
            contacts={contacts}
            addContact={addContact}
            deleteContact={deleteContact}
            isDarkMode={isDarkMode}
          />
        </div>

        {/* Right Column - Map & Analytics */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Map Section */}
          <div className="h-[400px]">
            <IncidentMap 
              liveData={activeTelemetry}
              historyData={history}
              crowdfundedData={crowdfundedReports}
              mapFocus={mapFocus}
              isDarkMode={isDarkMode}
            />
          </div>

          {/* Historical charts trends */}
          <TrendsChart 
            history={history}
            isDarkMode={isDarkMode}
          />

          {/* SMS timelines dispatches */}
          <AlertTimeline 
            alerts={alerts}
            onSendTestAlert={triggerManualSMSAlert}
            isDarkMode={isDarkMode}
          />
        </div>
      </div>

      {/* Postfire Incident Analysis PDF builder section */}
      <div className="w-full">
        <span className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 pl-1">
          Incident Reports & PDF Generation
        </span>
        <PostfireReport 
          historyData={history}
          contactsList={contacts}
          alertsHistory={alerts}
          isDarkMode={isDarkMode}
        />
      </div>

    </div>
  );

  // Render User View
  const renderUserDashboard = () => (
    <div className="flex flex-col gap-6">
      
      {/* Navigation tabs for normal user */}
      <div className="flex border-b border-gray-500/10 pb-1 gap-2.5">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex items-center gap-1.5 pb-3 px-2 text-xs sm:text-sm font-bold uppercase tracking-wider border-b-2 transition-all duration-200 ${
            activeTab === 'overview'
              ? 'border-orange-500 text-orange-500 font-extrabold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Map size={16} />
          Active Outbreaks Map
        </button>
        <button
          onClick={() => setActiveTab('report')}
          className={`flex items-center gap-1.5 pb-3 px-2 text-xs sm:text-sm font-bold uppercase tracking-wider border-b-2 transition-all duration-200 ${
            activeTab === 'report'
              ? 'border-orange-500 text-orange-500 font-extrabold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Send size={14} />
          Report Outbreak (GPS)
        </button>
        <button
          onClick={() => setActiveTab('services')}
          className={`flex items-center gap-1.5 pb-3 px-2 text-xs sm:text-sm font-bold uppercase tracking-wider border-b-2 transition-all duration-200 ${
            activeTab === 'services'
              ? 'border-orange-500 text-orange-500 font-extrabold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <PhoneCall size={15} />
          Kolkata Fire Services
        </button>
        <button
          onClick={() => setActiveTab('reports')}
          className={`flex items-center gap-1.5 pb-3 px-2 text-xs sm:text-sm font-bold uppercase tracking-wider border-b-2 transition-all duration-200 ${
            activeTab === 'reports'
              ? 'border-orange-500 text-orange-500 font-extrabold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText size={15} />
          Incident Reports & PDF
        </button>
        <button
          onClick={() => setActiveTab('accidents')}
          className={`flex items-center gap-1.5 pb-3 px-2 text-xs sm:text-sm font-bold uppercase tracking-wider border-b-2 transition-all duration-200 ${
            activeTab === 'accidents'
              ? 'border-orange-500 text-orange-500 font-extrabold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Calendar size={15} />
          Kolkata Fire History
        </button>
      </div>

      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Active spots list, GPSTracker info and Contacts */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            
            {/* Live active outbreaks merged feed */}
            <ActiveOutbreaksList 
              liveData={activeTelemetry}
              crowdfundedReports={crowdfundedReports}
              onLocateIncident={(coords) => setMapFocus(coords)}
              isDarkMode={isDarkMode}
            />

            {/* GPS Lock status fallback details */}
            <GPSTracker 
              gpsFix={activeTelemetry.gpsFix}
              latitude={activeTelemetry.latitude}
              longitude={activeTelemetry.longitude}
              satellites={activeTelemetry.satellites}
              isDarkMode={isDarkMode}
            />

            {/* Shared Emergency Contacts database management card */}
            <ContactManager 
              contacts={contacts}
              addContact={addContact}
              deleteContact={deleteContact}
              isDarkMode={isDarkMode}
            />
          </div>

          {/* Right Column: Incident Map */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div className="h-[400px]">
              <IncidentMap 
                liveData={activeTelemetry}
                historyData={history}
                crowdfundedData={crowdfundedReports}
                mapFocus={mapFocus}
                isDarkMode={isDarkMode}
              />
            </div>

            <TrendsChart 
              history={history}
              isDarkMode={isDarkMode}
            />
          </div>
        </div>
      )}

      {activeTab === 'report' && (
        <div className="max-w-2xl mx-auto w-full py-2">
          <CrowdfundReportForm 
            addReport={addCrowdfundedReport} 
            userEmail={user.email} 
            isDarkMode={isDarkMode} 
          />
        </div>
      )}

      {activeTab === 'services' && (
        <div className="w-full">
          <ServicesWorks isDarkMode={isDarkMode} />
        </div>
      )}

      {activeTab === 'reports' && (
        <div className="w-full">
          <PostfireReport 
            historyData={history}
            contactsList={contacts}
            alertsHistory={alerts}
            isDarkMode={isDarkMode}
          />
        </div>
      )}

      {activeTab === 'accidents' && (
        <div className="w-full">
          <MajorAccidents isDarkMode={isDarkMode} />
        </div>
      )}

    </div>
  );

  // Strictly sense hardware signals for alarms (ignoring user crowdsource flags)
  const isHardwareFireActive = activeTelemetry.fire || activeTelemetry.flame;

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${
      isDarkMode ? 'bg-[#080B13] text-white' : 'bg-gray-50 text-slate-800'
    }`}>
      
      {/* Background Animated Gradient Mesh overlay */}
      <div className={isDarkMode ? 'bg-mesh' : 'bg-mesh-light'} />

      {/* Global Dashboard Navigation Header */}
      <Header 
        isDarkMode={isDarkMode} 
        setIsDarkMode={setIsDarkMode} 
        isFirebaseConnected={isConnected}
        lastTimestamp={activeTelemetry.timestamp}
        isSimulating={selectedDevice !== 'esp32_hardware'}
        user={user}
        onLogout={onLogout}
      />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 z-10 w-full">
        
        {showSkeleton ? (
          /* Premium loading skeleton screen */
          <div className="animate-pulse space-y-6">
            <div className="h-16 bg-gray-700/25 dark:bg-slate-800/35 rounded-2xl border border-gray-600/10" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-28 bg-gray-700/25 dark:bg-slate-800/35 rounded-2xl border border-gray-600/10" />
                  ))}
                </div>
                <div className="h-24 bg-gray-700/25 dark:bg-slate-800/35 rounded-2xl border border-gray-600/10" />
                <div className="h-44 bg-gray-700/25 dark:bg-slate-800/35 rounded-2xl border border-gray-600/10" />
              </div>
              <div className="lg:col-span-7 space-y-6">
                <div className="h-80 bg-gray-700/25 dark:bg-slate-800/35 rounded-2xl border border-gray-600/10" />
                <div className="h-64 bg-gray-700/25 dark:bg-slate-800/35 rounded-2xl border border-gray-600/10" />
              </div>
            </div>
          </div>
        ) : (
          /* Live telemetry visualization panel */
          <div className="flex flex-col gap-6">
            
            {/* Top Alert System banner (strictly sensing hardware fire) */}
            <StatusBanner 
              fire={isHardwareFireActive}
              flame={activeTelemetry.flame}
              gasAlert={activeTelemetry.gas > 1200}
              tempAlert={activeTelemetry.temperature > 45}
              isDarkMode={isDarkMode}
            />

            {/* Firebase Telemetry Connection Origin Educational Notice */}
            <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-start gap-3.5 transition-all ${
              isDarkMode ? 'bg-cyan-950/20 border-cyan-500/10 text-cyan-400' : 'bg-cyan-50 border-cyan-200 text-cyan-800'
            }`}>
              <div className="bg-cyan-500/10 p-2.5 rounded-xl text-cyan-400 shrink-0">
                <HardDrive size={18} className="animate-pulse" />
              </div>
              <div className="text-xs leading-relaxed font-medium">
                <h4 className="font-bold mb-1 uppercase tracking-wider">Firebase Real-time Connection Notice</h4>
                <p className={isDarkMode ? 'text-slate-400' : 'text-slate-600'}>
                  Ignis-Guard is communicating in real-time with the project's Firebase Realtime Database URL: <code className="bg-black/30 px-1 py-0.5 rounded font-mono text-[10px] text-cyan-400">https://final-year-c6892-default-rtdb.firebaseio.com</code>. The telemetry sensor logs and dispatches display preloaded data sitting on the cloud. Since you have not yet attached physical ESP32 hardware sensors, use the **IoT Telemetry Simulator** (available in Admin panel) to inject custom values directly to the cloud.
                </p>
              </div>
            </div>

            {/* Dynamic Dashboard Render based on Role */}
            {user.role === 'admin' ? renderAdminDashboard() : renderUserDashboard()}

          </div>
        )}
      </main>

      {/* Floating telemetry settings override drawer - visible to admins only */}
      {user.role === 'admin' && !showSkeleton && (
        <Simulator 
          isDarkMode={isDarkMode}
          onSimulateLocal={handleLocalSimulationChange}
          isFirebaseConnected={isConnected}
        />
      )}

      {/* Footer copyright with connection speed indicators */}
      <footer className={`mt-auto border-t py-4 text-center text-xs font-medium tracking-wide ${
        isDarkMode ? 'border-slate-800 bg-[#060810]/50 text-slate-500' : 'border-slate-200 bg-gray-100/50 text-slate-600'
      }`}>
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Powered by IGNIS-GUARD &copy; 2026. B.Tech Capstone Project.</span>
          <div className="flex items-center space-x-2.5 font-mono">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Connection Speed: Stable (RTDB-Live)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
