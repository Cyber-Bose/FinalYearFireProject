'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { devicesRegistry } from '@/lib/devices/registry';
import { firestore } from '@/lib/firebase/config';
import { 
  collection, 
  onSnapshot, 
  doc, 
  setDoc,
  addDoc, 
  deleteDoc, 
  updateDoc
} from 'firebase/firestore';
import { useGlobalSettings } from '@/lib/firebase/settings';
import { useAuth } from '@/lib/firebase/auth';
import { GlassCard } from '@/components/ui/glass-card';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Cpu, 
  FileText,
  Users, 
  Plus, 
  Trash2, 
  ShieldAlert, 
  Search, 
  AlertTriangle,
  Sliders,
  Ban,
  Lock,
  Volume2,
  VolumeX,
  RefreshCw
} from 'lucide-react';

interface Device {
  id: string;
  name: string;
  rtdbPath: string; // Dynamic path for scaling IoT streams
  building: string;
  floor: string;
  room: string;
  technician: string;
  maintenanceDate: string;
  enabled: boolean;
  userId?: string;
  thresholdValue?: number;
  alertLimit?: number;
  calibrationValue?: number;
}

interface UserProfile {
  id: string;
  email: string;
  role: 'admin' | 'user';
  status?: 'active' | 'blocked';
  createdAt?: string;
}

interface SmsRouting {
  id: string;
  deviceId: string;
  deviceName?: string;
  emergencyContact: string;
  enabled: boolean;
}

const withTimeout = <T,>(promise: Promise<T>, timeoutMs: number = 3000): Promise<T> => {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("Database operation timed out. Firestore API might be disabled or offline.")), timeoutMs)
    )
  ]);
};

export default function SettingsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'devices' | 'users' | 'thresholds' | 'twilio'>('devices');
  const [loadingDevices, setLoadingDevices] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [devices, setDevices] = useState<Device[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);

  // Edit Device states
  const [editDeviceModal, setEditDeviceModal] = useState(false);
  const [selectedEditDevice, setSelectedEditDevice] = useState<Device | null>(null);

  // Search/Filters states
  const [userSearch, setUserSearch] = useState('');
  const [deviceSearch, setDeviceSearch] = useState('');

  // SMS Alert Routing mapping rules states
  const [smsRoutings, setSmsRoutings] = useState<SmsRouting[]>([]);
  const [loadingSmsRouting, setLoadingSmsRouting] = useState(true);
  const [addSmsModal, setAddSmsModal] = useState(false);
  const [newSmsRule, setNewSmsRule] = useState({
    deviceId: '',
    emergencyContact: '',
    enabled: true
  });

  // Global Settings sync states
  const { settings: globalSettings, loading: loadingSettings } = useGlobalSettings();
  const [thresholds, setThresholds] = useState({
    tempWarningThreshold: 40,
    tempCriticalThreshold: 52,
    gasWarningThreshold: 600,
    gasCriticalThreshold: 1100,
    soundEnabled: true,
    refreshRate: 5,
  });

  // Load Firestore thresholds values when available
  useEffect(() => {
    if (globalSettings) {
      setThresholds({
        tempWarningThreshold: globalSettings.tempWarningThreshold,
        tempCriticalThreshold: globalSettings.tempCriticalThreshold,
        gasWarningThreshold: globalSettings.gasWarningThreshold,
        gasCriticalThreshold: globalSettings.gasCriticalThreshold,
        soundEnabled: globalSettings.soundEnabled,
        refreshRate: globalSettings.refreshRate,
      });
    }
  }, [globalSettings]);

  // Load SMS Routing mappings from Firestore on mount
  useEffect(() => {
    const routingColRef = collection(firestore, 'sms_alert_routing');
    const unsubscribe = onSnapshot(routingColRef, (snapshot) => {
      const list = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as SmsRouting[];
      setSmsRoutings(list);
      setLoadingSmsRouting(false);
    }, (error) => {
      console.error("Firestore subscription error for SMS routing:", error);
      setSmsRoutings([]);
      setLoadingSmsRouting(false);
      showToast(`SMS Routing mappings failed to sync: ${error.message}`, true);
    });
    return () => unsubscribe();
  }, []);

  const handleAddSmsRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSmsRule.deviceId || !newSmsRule.emergencyContact.trim()) {
      showToast('Device selection and Emergency Contact are required.', true);
      return;
    }

    const matchedDevice = devices.find(d => d.id === newSmsRule.deviceId);
    const deviceName = matchedDevice ? matchedDevice.name : 'Unknown Device';

    try {
      await withTimeout(addDoc(collection(firestore, 'sms_alert_routing'), {
        deviceId: newSmsRule.deviceId,
        deviceName,
        emergencyContact: newSmsRule.emergencyContact.trim(),
        enabled: newSmsRule.enabled,
        createdAt: new Date().toISOString()
      }));
      setAddSmsModal(false);
      setNewSmsRule({ deviceId: '', emergencyContact: '', enabled: true });
      showToast('SMS Alert Routing rule registered successfully.');
    } catch (err: any) {
      showToast(`Add failed: ${err.message}`, true);
    }
  };

  const handleDeleteSmsRule = async (id: string) => {
    try {
      await withTimeout(deleteDoc(doc(firestore, 'sms_alert_routing', id)));
      showToast('SMS Routing rule removed successfully.');
    } catch (err: any) {
      showToast(`Delete failed: ${err.message}`, true);
    }
  };

  const handleToggleSmsRule = async (id: string, currentStatus: boolean) => {
    try {
      await withTimeout(updateDoc(doc(firestore, 'sms_alert_routing', id), {
        enabled: !currentStatus
      }));
      showToast(`SMS Alert Routing rule ${!currentStatus ? 'enabled' : 'disabled'} successfully.`);
    } catch (err: any) {
      showToast(`Toggle failed: ${err.message}`, true);
    }
  };

  // Device Add state modal
  const [addDeviceModal, setAddDeviceModal] = useState(false);
  const [newDevice, setNewDevice] = useState({
    name: '',
    rtdbPath: 'FireDetection/Live',
    building: '',
    floor: '',
    room: '',
    technician: '',
    maintenanceDate: new Date().toISOString().split('T')[0],
    userId: '',
    thresholdValue: 45,
    alertLimit: 60,
    calibrationValue: 0
  });

  // User Add state modal
  const [addUserModal, setAddUserModal] = useState(false);
  const [newUser, setNewUser] = useState({
    email: '',
    role: 'user' as 'admin' | 'user',
    password: ''
  });

  // Password reset state modal
  const [resetPassModal, setResetPassModal] = useState<string | null>(null);
  const [newPasswordValue, setNewPasswordValue] = useState('');

  // Confirm delete states
  const [confirmDeleteId, setConfirmDeleteId] = useState<{ type: 'device' | 'user', id: string } | null>(null);

  // Success/Error Toast states
  const [toastMsg, setToastMsg] = useState<{ text: string, isError?: boolean } | null>(null);

  const showToast = (text: string, isError = false) => {
    setToastMsg({ text, isError });
    setTimeout(() => setToastMsg(null), 4000);
  };

  // 1. Subscribe to Devices collection
  useEffect(() => {
    const devicesColRef = collection(firestore, 'devices');
    const unsubscribe = onSnapshot(devicesColRef, (snapshot) => {
      const list = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Device[];
      setDevices(list);
      setLoadingDevices(false);
    }, (error) => {
      console.error("Firestore subscription error for devices:", error);
      setDevices([]);
      setLoadingDevices(false);
      showToast(`Devices list failed to sync: ${error.message}`, true);
    });
    return () => unsubscribe();
  }, []);

  // 2. Subscribe to Users collection
  useEffect(() => {
    const usersColRef = collection(firestore, 'users');
    const unsubscribe = onSnapshot(usersColRef, (snapshot) => {
      const list = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as UserProfile[];
      setUsers(list);
      setLoadingUsers(false);
    }, (error) => {
      console.error("Firestore subscription error for users:", error);
      setUsers([]);
      setLoadingUsers(false);
      showToast(`Users list failed to sync: ${error.message}`, true);
    });
    return () => unsubscribe();
  }, []);

  // 3. CRUD actions: Device Management
  const handleAddDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDevice.name || !newDevice.rtdbPath) {
      showToast('Device Name and RTDB Path are required.', true);
      return;
    }
    try {
      await withTimeout(addDoc(collection(firestore, 'devices'), {
        name: newDevice.name,
        rtdbPath: newDevice.rtdbPath,
        building: newDevice.building,
        floor: newDevice.floor,
        room: newDevice.room,
        technician: newDevice.technician,
        maintenanceDate: newDevice.maintenanceDate,
        userId: newDevice.userId || '',
        thresholdValue: Number(newDevice.thresholdValue || 45),
        alertLimit: Number(newDevice.alertLimit || 60),
        calibrationValue: Number(newDevice.calibrationValue || 0),
        enabled: true,
        updatedByUid: user?.uid // Securely pass actor UID for trigger
      }));
      setAddDeviceModal(false);
      setNewDevice({
        name: '',
        rtdbPath: 'FireDetection/Live',
        building: '',
        floor: '',
        room: '',
        technician: '',
        maintenanceDate: new Date().toISOString().split('T')[0],
        userId: '',
        thresholdValue: 45,
        alertLimit: 60,
        calibrationValue: 0
      });
      showToast('Device registered in system.');
    } catch (err: any) {
      showToast(`Add failed: ${err.message}`, true);
    }
  };

  const handleDeleteDevice = async (id: string) => {
    try {
      await withTimeout(deleteDoc(doc(firestore, 'devices', id)));
      setConfirmDeleteId(null);
      showToast('Device decommissioned.');
    } catch (err: any) {
      showToast(`Delete failed: ${err.message}`, true);
    }
  };

  const handleToggleDevice = async (id: string, currentStatus: boolean) => {
    try {
      await withTimeout(updateDoc(doc(firestore, 'devices', id), {
        enabled: !currentStatus,
        updatedByUid: user?.uid // Securely pass actor UID for trigger
      }));
      showToast(`Device ${!currentStatus ? 'enabled' : 'disabled'} successfully.`);
    } catch (err: any) {
      showToast(`Toggle failed: ${err.message}`, true);
    }
  };

  const handleEditDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEditDevice) return;
    try {
      const docRef = doc(firestore, 'devices', selectedEditDevice.id);
      await withTimeout(updateDoc(docRef, {
        name: selectedEditDevice.name,
        rtdbPath: selectedEditDevice.rtdbPath,
        building: selectedEditDevice.building,
        floor: selectedEditDevice.floor,
        room: selectedEditDevice.room,
        technician: selectedEditDevice.technician,
        maintenanceDate: selectedEditDevice.maintenanceDate,
        userId: selectedEditDevice.userId || '',
        thresholdValue: Number(selectedEditDevice.thresholdValue || 45),
        alertLimit: Number(selectedEditDevice.alertLimit || 60),
        calibrationValue: Number(selectedEditDevice.calibrationValue || 0),
        enabled: selectedEditDevice.enabled,
        updatedByUid: user?.uid // Securely pass actor UID for trigger
      }));
      setEditDeviceModal(false);
      setSelectedEditDevice(null);
      showToast('Device settings updated successfully.');
    } catch (err: any) {
      showToast(`Update failed: ${err.message}`, true);
    }
  };

  // 4. CRUD actions: User Management
  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.email || !newUser.password) {
      showToast('Email and Password are required.', true);
      return;
    }
    try {
      const fakeUid = `user_gen_${Math.random().toString(36).substring(2, 9)}`;
      await withTimeout(setDoc(doc(firestore, 'users', fakeUid), {
        email: newUser.email,
        role: newUser.role,
        status: 'active',
        createdAt: new Date().toISOString()
      }));
      setAddUserModal(false);
      setNewUser({ email: '', role: 'user', password: '' });
      showToast('User profile registered in directory.');
    } catch (err: any) {
      showToast(`Add failed: ${err.message}`, true);
    }
  };

  const handleDeleteUser = async (id: string) => {
    try {
      await withTimeout(deleteDoc(doc(firestore, 'users', id)));
      setConfirmDeleteId(null);
      showToast('User directory record removed.');
    } catch (err: any) {
      showToast(`Delete failed: ${err.message}`, true);
    }
  };

  const handleToggleUserBlock = async (id: string, currentStatus?: string) => {
    try {
      const nextStatus = currentStatus === 'blocked' ? 'active' : 'blocked';
      await withTimeout(updateDoc(doc(firestore, 'users', id), {
        status: nextStatus
      }));
      showToast(`User account status updated to ${nextStatus}.`);
    } catch (err: any) {
      showToast(`Update failed: ${err.message}`, true);
    }
  };

  const handleChangeRole = async (id: string, newRole: 'admin' | 'user') => {
    try {
      await withTimeout(updateDoc(doc(firestore, 'users', id), {
        role: newRole
      }));
      showToast(`User role updated to ${newRole}.`);
    } catch (err: any) {
      showToast(`Update failed: ${err.message}`, true);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetPassModal || !newPasswordValue.trim()) return;

    try {
      const response = await fetch('/api/users/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid: resetPassModal,
          newPassword: newPasswordValue.trim()
        })
      });
      const data = await response.json();
      if (response.ok) {
        showToast(data.message || 'Password reset triggered via Admin SDK successfully.');
        setResetPassModal(null);
        setNewPasswordValue('');
      } else {
        showToast(data.error || 'Server error during password reset.', true);
      }
    } catch (err: any) {
      showToast(err.message, true);
    }
  };

  // 5. Threshold Configuration update
  const handleSaveThresholds = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validations
    if (thresholds.tempCriticalThreshold <= thresholds.tempWarningThreshold) {
      showToast('Critical temp threshold must exceed warning temperature.', true);
      return;
    }
    if (thresholds.gasCriticalThreshold <= thresholds.gasWarningThreshold) {
      showToast('Critical gas threshold must exceed warning gas levels.', true);
      return;
    }

    try {
      const docRef = doc(firestore, 'settings', 'global');
      await withTimeout(setDoc(docRef, thresholds));
      showToast('Global alarm thresholds synchronized successfully.');
    } catch (err: any) {
      showToast(`Save failed: ${err.message}`, true);
    }
  };

  // Filters listings and builds lookup maps
  const filteredDevices = useMemo(() => {
    const search = deviceSearch.toLowerCase();
    return devices.filter(d => 
      d.name.toLowerCase().includes(search) ||
      d.rtdbPath.toLowerCase().includes(search) ||
      d.building.toLowerCase().includes(search)
    );
  }, [devices, deviceSearch]);

  const filteredUsers = useMemo(() => {
    const search = userSearch.toLowerCase();
    return users.filter(u => 
      u.email.toLowerCase().includes(search)
    );
  }, [users, userSearch]);

  const userEmailMap = useMemo(() => {
    const map: Record<string, string> = {};
    users.forEach(u => {
      map[u.id] = u.email;
    });
    return map;
  }, [users]);

  const deviceNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    devices.forEach(d => {
      map[d.id] = d.name;
    });
    return map;
  }, [devices]);

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="border-b border-slate-800/40 pb-4">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <Cpu className="text-orange-500" size={24} />
          Station Master Settings Console
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Scale registered hardware device streams and configure system authorization directories.
        </p>
      </div>

      {/* Tabs Menu */}
      <div className="flex border-b border-slate-800 gap-1.5 pb-0.5 overflow-x-auto custom-scrollbar">
        <button
          onClick={() => setActiveTab('devices')}
          className={`px-4 py-2.5 text-xs font-bold transition rounded-xl ${
            activeTab === 'devices'
              ? 'bg-orange-500/10 text-orange-500 border border-orange-500/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
          } flex items-center gap-1.5 cursor-pointer shrink-0`}
        >
          <Cpu size={14} />
          <span>Device Configuration Grid</span>
        </button>
        
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2.5 text-xs font-bold transition rounded-xl ${
            activeTab === 'users'
              ? 'bg-orange-500/10 text-orange-500 border border-orange-500/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
          } flex items-center gap-1.5 cursor-pointer shrink-0`}
        >
          <Users size={14} />
          <span>User Directory</span>
        </button>

        <button
          onClick={() => setActiveTab('thresholds')}
          className={`px-4 py-2.5 text-xs font-bold transition rounded-xl ${
            activeTab === 'thresholds'
              ? 'bg-orange-500/10 text-orange-500 border border-orange-500/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
          } flex items-center gap-1.5 cursor-pointer shrink-0`}
        >
          <Sliders size={14} />
          <span>Global Thresholds</span>
        </button>

        <button
          onClick={() => setActiveTab('twilio')}
          className={`px-4 py-2.5 text-xs font-bold transition rounded-xl ${
            activeTab === 'twilio'
              ? 'bg-orange-500/10 text-orange-500 border border-orange-500/20'
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
          } flex items-center gap-1.5 cursor-pointer shrink-0`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-message-square"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          <span>SMS Routing Rules</span>
        </button>
      </div>

      {/* Toasts */}
      {toastMsg && (
        <div className={`p-3 text-xs font-bold rounded-xl border flex items-center gap-2 fixed bottom-6 right-6 z-55 shadow-2xl ${
          toastMsg.isError 
            ? 'bg-red-500/10 border-red-500/20 text-red-400 animate-shake' 
            : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-450'
        }`}>
          <AlertTriangle size={14} />
          <span>{toastMsg.text}</span>
        </div>
      )}

      {/* TAB PANEL: DEVICES */}
      {activeTab === 'devices' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center flex-wrap gap-3">
            <div className="relative w-64">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <Search size={14} />
              </span>
              <input
                type="text"
                value={deviceSearch}
                onChange={(e) => setDeviceSearch(e.target.value)}
                placeholder="Search registered nodes..."
                className="w-full pl-9 pr-4 py-2 bg-slate-950/45 border border-slate-800 rounded-xl text-xs focus:outline-none focus:border-orange-500 text-white"
              />
            </div>
            <button
              onClick={() => setAddDeviceModal(true)}
              className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-slate-950 hover:text-black font-extrabold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer transition active:scale-95 shadow-md"
            >
              <Plus size={14} />
              <span>Add IOT Node</span>
            </button>
          </div>

          {loadingDevices ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-44 rounded-2xl bg-slate-900/15" />
              ))}
            </div>
          ) : filteredDevices.length === 0 ? (
            <GlassCard className="p-12 text-center text-xs text-slate-500 font-mono border-slate-800/10">
              NO IOT NODES FOUND MATCHING FILTER
            </GlassCard>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredDevices.map((dev) => (
                <GlassCard key={dev.id} className={`flex flex-col justify-between border-slate-800/10 hover:border-slate-800/30 ${
                  !dev.enabled ? 'opacity-50' : ''
                }`}>
                  <div>
                    <div className="flex items-center justify-between border-b border-slate-850 pb-2.5 mb-3">
                      <div className="flex items-center gap-2">
                        <Cpu size={16} className={dev.enabled ? 'text-orange-500' : 'text-slate-500'} />
                        <span className="font-extrabold text-xs text-white truncate max-w-[150px]">{dev.name}</span>
                      </div>
                      <button
                        onClick={() => handleToggleDevice(dev.id, dev.enabled)}
                        className={`text-[9px] px-2 py-0.5 rounded font-extrabold cursor-pointer border ${
                          dev.enabled 
                            ? 'bg-emerald-500/10 text-emerald-450 border-emerald-500/20' 
                            : 'bg-slate-800 text-slate-400 border-slate-700'
                        }`}
                      >
                        {dev.enabled ? 'ENABLED' : 'DISABLED'}
                      </button>
                    </div>

                    <div className="space-y-2 text-[11px]">
                      <div>
                        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">RTDB Fetch Path</span>
                        <code className="text-[10px] text-slate-300 font-mono">{dev.rtdbPath}</code>
                      </div>
                      <div>
                        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Placement Detail</span>
                        <span className="text-slate-350">{dev.building}, {dev.floor}, {dev.room}</span>
                      </div>
                      <div>
                        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Owner / Operator</span>
                        <span className="text-slate-350 font-semibold">{(dev.userId && userEmailMap[dev.userId]) || 'Unassigned / No Owner'}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-1 pt-1 text-center bg-black/25 rounded-lg p-1.5 border border-slate-900/60">
                        <div>
                          <span className="text-[7.5px] font-black text-slate-500 block uppercase tracking-wider">Thresh</span>
                          <span className="text-slate-200 font-mono font-bold">{dev.thresholdValue ?? '--'}°C</span>
                        </div>
                        <div>
                          <span className="text-[7.5px] font-black text-slate-500 block uppercase tracking-wider">Limit</span>
                          <span className="text-slate-200 font-mono font-bold">{dev.alertLimit ?? '--'}</span>
                        </div>
                        <div>
                          <span className="text-[7.5px] font-black text-slate-500 block uppercase tracking-wider">Calib</span>
                          <span className="text-slate-200 font-mono font-bold">{dev.calibrationValue ?? '0'}</span>
                        </div>
                      </div>
                      <div>
                        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Last Maintenance</span>
                        <span className="text-slate-350 font-mono">{dev.maintenanceDate}</span>
                      </div>
                      <div>
                        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block">Assigned Support</span>
                        <span className="text-slate-350">{dev.technician || 'None'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-850 mt-4 flex items-center justify-end gap-2">
                    <button
                      onClick={() => {
                        setSelectedEditDevice(dev);
                        setEditDeviceModal(true);
                      }}
                      className="p-2 bg-blue-500/10 border border-blue-500/20 text-blue-400 rounded-xl hover:bg-blue-500/20 transition cursor-pointer"
                      title="Edit Device Settings"
                    >
                      <Sliders size={13} />
                    </button>
                    <button
                      onClick={() => setConfirmDeleteId({ type: 'device', id: dev.id })}
                      className="p-2 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl hover:bg-red-500/20 transition cursor-pointer"
                      title="Decommission Node"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB PANEL: USERS */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center flex-wrap gap-3">
            <div className="relative w-64">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-500">
                <Search size={14} />
              </span>
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search staff accounts..."
                className="w-full pl-9 pr-4 py-2 bg-slate-950/45 border border-slate-800 rounded-xl text-xs focus:outline-none focus:border-orange-500 text-white"
              />
            </div>
            <button
              onClick={() => setAddUserModal(true)}
              className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-slate-950 hover:text-black font-extrabold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer transition active:scale-95 shadow-md"
            >
              <Plus size={14} />
              <span>Create Credentials</span>
            </button>
          </div>

          {loadingUsers ? (
            <Skeleton className="h-44 w-full rounded-2xl bg-slate-900/10 dark:bg-slate-100/10" />
          ) : filteredUsers.length === 0 ? (
            <GlassCard className="p-12 text-center text-xs text-slate-500 font-mono border-slate-800/10">
              NO USERS REGISTERED IN SYSTEM
            </GlassCard>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200/10 bg-slate-950/20">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800/40 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                    <th className="p-4">Staff Email Address</th>
                    <th className="p-4">Access Clearance</th>
                    <th className="p-4">Auth Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {filteredUsers.map((item) => (
                    <tr key={item.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-4 font-semibold text-slate-200">{item.email}</td>
                      <td className="p-4">
                        <select
                          value={item.role}
                          onChange={(e) => handleChangeRole(item.id, e.target.value as 'admin' | 'user')}
                          className="px-2 py-1 bg-slate-900 border border-slate-800 text-slate-200 font-bold rounded-lg text-[10px] outline-none cursor-pointer"
                        >
                          <option value="admin">Administrator</option>
                          <option value="user">Citizen Operator</option>
                        </select>
                      </td>
                      <td className="p-4">
                        <span className={`font-mono text-[9px] font-bold px-2 py-0.5 rounded border uppercase ${
                          item.status === 'blocked'
                            ? 'bg-red-500/10 border-red-500/20 text-red-400'
                            : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-450'
                        }`}>
                          {item.status || 'active'}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => handleToggleUserBlock(item.id, item.status)}
                          className="p-1.5 bg-slate-800 border border-slate-750 text-slate-350 hover:text-white rounded-xl hover:bg-slate-700 transition cursor-pointer"
                          title={item.status === 'blocked' ? 'Unblock User' : 'Suspend/Block User'}
                        >
                          <Ban size={12} />
                        </button>
                        <button
                          onClick={() => setResetPassModal(item.id)}
                          className="p-1.5 bg-slate-800 border border-slate-750 text-slate-350 hover:text-white rounded-xl hover:bg-slate-700 transition cursor-pointer"
                          title="Reset Password via Admin SDK"
                        >
                          <Lock size={12} />
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId({ type: 'user', id: item.id })}
                          className="p-1.5 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl hover:bg-red-500/20 transition cursor-pointer"
                          title="Revoke Clearances"
                        >
                          <Trash2 size={12} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB PANEL: THRESHOLDS */}
      {activeTab === 'thresholds' && (
        <GlassCard className="p-6 border-slate-850 max-w-xl">
          <div className="flex items-center gap-2 text-slate-400 mb-4 pb-2 border-b border-slate-800">
            <Sliders size={18} className="text-orange-500" />
            <h3 className="font-extrabold text-sm text-white">Global Emergency Threshold Settings</h3>
          </div>

          {loadingSettings ? (
            <div className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : (
            <form onSubmit={handleSaveThresholds} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Temp Warning (°C)
                  </label>
                  <input
                    type="number"
                    value={thresholds.tempWarningThreshold}
                    onChange={(e) => setThresholds({ ...thresholds, tempWarningThreshold: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Temp Critical (°C)
                  </label>
                  <input
                    type="number"
                    value={thresholds.tempCriticalThreshold}
                    onChange={(e) => setThresholds({ ...thresholds, tempCriticalThreshold: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Gas Warning (PPM)
                  </label>
                  <input
                    type="number"
                    value={thresholds.gasWarningThreshold}
                    onChange={(e) => setThresholds({ ...thresholds, gasWarningThreshold: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Gas Critical (PPM)
                  </label>
                  <input
                    type="number"
                    value={thresholds.gasCriticalThreshold}
                    onChange={(e) => setThresholds({ ...thresholds, gasCriticalThreshold: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Audio Siren Status
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setThresholds({ ...thresholds, soundEnabled: !thresholds.soundEnabled })}
                      className={`px-3 py-2 border rounded-xl font-bold flex items-center gap-1.5 transition cursor-pointer ${
                        thresholds.soundEnabled
                          ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-450'
                          : 'bg-red-500/10 border-red-500/20 text-red-400'
                      }`}
                    >
                      {thresholds.soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
                      <span>{thresholds.soundEnabled ? 'Sirens Active' : 'Sirens Silent'}</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Uptime refresh rate (sec)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={thresholds.refreshRate}
                    onChange={(e) => setThresholds({ ...thresholds, refreshRate: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 text-slate-950 hover:text-black font-extrabold rounded-xl transition cursor-pointer mt-4 flex items-center justify-center gap-1.5"
              >
                <RefreshCw size={14} />
                <span>Save and Propagate Thresholds</span>
              </button>
            </form>
          )}
        </GlassCard>
      )}

      {/* TAB PANEL: SMS ROUTING CONTROLS */}
      {activeTab === 'twilio' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center flex-wrap gap-3">
            <div>
              <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-orange-500"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                <span>SMS Alert Routing Directory</span>
              </h3>
              <p className="text-[11px] text-slate-400 mt-1 font-semibold">
                Map registered IoT devices to specific responder mobile contacts. The system automatically broadcasts localized SMS alerts to target contacts when thresholds trigger.
              </p>
            </div>
            
            <button
              onClick={() => setAddSmsModal(true)}
              className="px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-slate-950 hover:text-black text-xs font-black rounded-xl transition cursor-pointer flex items-center gap-1.5 shadow-lg shadow-orange-500/10"
            >
              <Plus size={14} />
              <span>Register Emergency Contact</span>
            </button>
          </div>

          <GlassCard className="border-slate-850 p-6 overflow-hidden">
            {loadingSmsRouting ? (
              <div className="space-y-4">
                <Skeleton className="h-10 w-full rounded-xl bg-slate-900/10 dark:bg-slate-100/15" />
                <Skeleton className="h-10 w-full rounded-xl bg-slate-900/10 dark:bg-slate-100/15" />
              </div>
            ) : smsRoutings.length === 0 ? (
              <div className="py-12 text-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-slate-650 mx-auto mb-2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                <p className="text-xs text-slate-500 font-mono uppercase tracking-wider">No Emergency Contact mappings registered</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-450 uppercase text-[9px] font-bold tracking-wider">
                      <th className="pb-3 font-bold">Device Connection</th>
                      <th className="pb-3 font-bold">Emergency Contact</th>
                      <th className="pb-3 font-bold">Rule Status</th>
                      <th className="pb-3 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900/40">
                    {smsRoutings.map((rule) => (
                      <tr key={rule.id} className="hover:bg-slate-900/20 transition-colors">
                        <td className="py-3.5 pr-4">
                          <span className="font-extrabold text-white block">{rule.deviceName}</span>
                          <span className="text-[10px] text-slate-455 font-mono block">ID: {rule.deviceId}</span>
                        </td>
                        <td className="py-3.5 pr-4">
                          <span className="font-mono text-slate-200">{rule.emergencyContact}</span>
                        </td>
                        <td className="py-3.5 pr-4">
                          <button
                            onClick={() => handleToggleSmsRule(rule.id, rule.enabled)}
                            className={`text-[9px] px-2 py-0.5 rounded font-extrabold cursor-pointer border ${
                              rule.enabled 
                                ? 'bg-emerald-500/10 text-emerald-450 border-emerald-500/20' 
                                : 'bg-slate-800 text-slate-400 border-slate-700'
                            }`}
                          >
                            {rule.enabled ? 'ACTIVE' : 'DISABLED'}
                          </button>
                        </td>
                        <td className="py-3.5 text-right">
                          <button
                            onClick={() => handleDeleteSmsRule(rule.id)}
                            className="p-1.5 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg hover:bg-red-500/20 transition cursor-pointer"
                            title="Remove SMS routing rule"
                          >
                            <Trash2 size={12} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </GlassCard>

          {/* MODAL: Register Emergency Contact */}
          {addSmsModal && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <GlassCard className="w-full max-w-md border-slate-850 p-6" delay={0}>
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                  <h3 className="font-extrabold text-sm text-white">Register Emergency Contact</h3>
                  <button onClick={() => setAddSmsModal(false)} className="text-slate-500 hover:text-white text-xs font-bold cursor-pointer">Cancel</button>
                </div>
                <form onSubmit={handleAddSmsRule} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Select Target Device</label>
                    <select
                      required
                      value={newSmsRule.deviceId}
                      onChange={(e) => setNewSmsRule({ ...newSmsRule, deviceId: e.target.value })}
                      className="w-full px-3 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white focus:outline-none focus:border-orange-500 text-xs"
                    >
                      <option value="">-- Choose registered sensor node --</option>
                      {devices.map(d => (
                        <option key={d.id} value={d.id}>{d.name} ({d.building})</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Emergency Contact Number (SMS Recipient)</label>
                    <input
                      type="text"
                      required
                      value={newSmsRule.emergencyContact}
                      onChange={(e) => setNewSmsRule({ ...newSmsRule, emergencyContact: e.target.value })}
                      placeholder="e.g. +919876543210"
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-white font-mono"
                    />
                  </div>
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="checkbox"
                      id="sms_rule_enabled"
                      checked={newSmsRule.enabled}
                      onChange={(e) => setNewSmsRule({ ...newSmsRule, enabled: e.target.checked })}
                      className="rounded bg-slate-900 border-slate-800 text-orange-500 focus:ring-orange-500 h-4 w-4"
                    />
                    <label htmlFor="sms_rule_enabled" className="text-[11px] font-bold uppercase tracking-wider text-slate-350 cursor-pointer">Enable rule immediately</label>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 text-slate-950 hover:text-black font-extrabold rounded-xl transition cursor-pointer mt-3 flex items-center justify-center gap-1.5"
                  >
                    <span>Save SMS Routing Rule</span>
                  </button>
                </form>
              </GlassCard>
            </div>
          )}
        </div>
      )}



      {/* MODAL: Add IOT Node */}
      {addDeviceModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <GlassCard className="w-full max-w-md border-slate-850 p-6" delay={0}>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <h3 className="font-extrabold text-sm text-white">Register Telemetry Device</h3>
              <button onClick={() => setAddDeviceModal(false)} className="text-slate-500 hover:text-white text-xs font-bold cursor-pointer">Cancel</button>
            </div>
            <form onSubmit={handleAddDevice} className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Device Name</label>
                <input
                  type="text"
                  required
                  value={newDevice.name}
                  onChange={(e) => setNewDevice({ ...newDevice, name: e.target.value })}
                  placeholder="e.g. Lobby MQ-2 Sensor"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">RTDB Database Stream Path</label>
                <input
                  type="text"
                  required
                  value={newDevice.rtdbPath}
                  onChange={(e) => setNewDevice({ ...newDevice, rtdbPath: e.target.value })}
                  placeholder="FireDetection/Live"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-white font-mono"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Building</label>
                  <input
                    type="text"
                    value={newDevice.building}
                    onChange={(e) => setNewDevice({ ...newDevice, building: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Floor</label>
                  <input
                    type="text"
                    value={newDevice.floor}
                    onChange={(e) => setNewDevice({ ...newDevice, floor: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Room</label>
                  <input
                    type="text"
                    value={newDevice.room}
                    onChange={(e) => setNewDevice({ ...newDevice, room: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Assigned Maintenance Technician</label>
                <select
                  value={newDevice.technician}
                  onChange={(e) => setNewDevice({ ...newDevice, technician: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-slate-350 font-bold"
                >
                  <option value="">Unassigned</option>
                  <option value="Rohan Sharma (Hardware Field Lead)">Rohan Sharma (Hardware Field Lead)</option>
                  <option value="Ananya Sen (GIS Safety Auditor)">Ananya Sen (GIS Safety Auditor)</option>
                  <option value="Vikram Chatterji (Systems Engineer)">Vikram Chatterji (Systems Engineer)</option>
                  <option value="Pooja Banerjee (Emergency Dispatch Coordinator)">Pooja Banerjee (Emergency Coordinator)</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Last Maintenance Audit</label>
                <input
                  type="date"
                  value={newDevice.maintenanceDate}
                  onChange={(e) => setNewDevice({ ...newDevice, maintenanceDate: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Device Owner / Operator</label>
                <select
                  value={newDevice.userId}
                  onChange={(e) => setNewDevice({ ...newDevice, userId: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-slate-350 font-bold"
                >
                  <option value="">Unassigned / No Owner</option>
                  {users.map(u => (
                    <option key={u.id} value={u.id}>{u.email} ({u.role})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Threshold</label>
                  <input
                    type="number"
                    value={newDevice.thresholdValue}
                    onChange={(e) => setNewDevice({ ...newDevice, thresholdValue: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Alert Limit</label>
                  <input
                    type="number"
                    value={newDevice.alertLimit}
                    onChange={(e) => setNewDevice({ ...newDevice, alertLimit: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Calibration</label>
                  <input
                    type="number"
                    value={newDevice.calibrationValue}
                    onChange={(e) => setNewDevice({ ...newDevice, calibrationValue: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-white"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 text-slate-950 hover:text-black font-extrabold rounded-xl transition cursor-pointer mt-3"
              >
                Mount and Enable IOT Node
              </button>
            </form>
          </GlassCard>
        </div>
      )}

      {/* MODAL: Register credentials */}
      {addUserModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <GlassCard className="w-full max-w-md border-slate-850 p-6" delay={0}>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <h3 className="font-extrabold text-sm text-white">Create Staff Directory Profile</h3>
              <button onClick={() => setAddUserModal(false)} className="text-slate-500 hover:text-white text-xs font-bold cursor-pointer">Cancel</button>
            </div>
            <form onSubmit={handleAddUser} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  placeholder="e.g. security.chief@ignisguard.com"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Temporary Password</label>
                <input
                  type="password"
                  required
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Clearance Tier</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value as 'admin' | 'user' })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-slate-350 font-bold"
                >
                  <option value="user">Citizen Operator (General access)</option>
                  <option value="admin">Station Master (Admin clearance)</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 text-slate-950 hover:text-black font-extrabold rounded-xl transition cursor-pointer mt-2"
              >
                Add Account
              </button>
            </form>
          </GlassCard>
        </div>
      )}

      {/* MODAL: Server Password Reset */}
      {resetPassModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <GlassCard className="w-full max-w-sm border-slate-850 p-6" delay={0}>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <h3 className="font-extrabold text-sm text-white">Reset Staff Password</h3>
              <button onClick={() => setResetPassModal(null)} className="text-slate-500 hover:text-white text-xs font-bold cursor-pointer">Cancel</button>
            </div>
            <form onSubmit={handleResetPassword} className="space-y-4 text-xs">
              <p className="text-[11px] text-slate-400 leading-relaxed">
                This triggers a secure password update via the Next.js API server utilizing the dynamic **Firebase Admin SDK**.
              </p>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">New Password</label>
                <input
                  type="password"
                  required
                  value={newPasswordValue}
                  onChange={(e) => setNewPasswordValue(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-white"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 text-slate-950 hover:text-black font-extrabold rounded-xl transition cursor-pointer"
              >
                Commit Server Reset
              </button>
            </form>
          </GlassCard>
        </div>
      )}



      {/* MODAL: Destructive Confirm dialog */}
      {confirmDeleteId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-55 flex items-center justify-center p-4">
          <GlassCard className="w-full max-w-sm border-red-550/20 p-6" delay={0}>
            <div className="flex items-center gap-3 text-red-400 mb-3">
              <ShieldAlert size={28} />
              <h3 className="font-bold text-sm text-white">Destructive Action Warning</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-6">
              Are you sure you want to permanently delete this {confirmDeleteId.type} from the database? This action is irreversible.
            </p>
            <div className="flex justify-end gap-2.5 text-xs">
              <button
                onClick={() => setConfirmDeleteId(null)}
                className="px-4 py-2 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 font-bold rounded-xl transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (confirmDeleteId.type === 'device') {
                    handleDeleteDevice(confirmDeleteId.id);
                  } else {
                    handleDeleteUser(confirmDeleteId.id);
                  }
                }}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-extrabold rounded-xl transition cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </GlassCard>
        </div>
      )}
      {/* MODAL: Edit Telemetry Device */}
      {editDeviceModal && selectedEditDevice && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <GlassCard className="w-full max-w-md border-slate-850 p-6" delay={0}>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <h3 className="font-extrabold text-sm text-white">Edit Telemetry Device</h3>
              <button 
                onClick={() => {
                  setEditDeviceModal(false);
                  setSelectedEditDevice(null);
                }} 
                className="text-slate-500 hover:text-white text-xs font-bold cursor-pointer"
              >
                Cancel
              </button>
            </div>
            <form onSubmit={handleEditDevice} className="space-y-3 text-xs">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Device Name</label>
                <input
                  type="text"
                  required
                  value={selectedEditDevice.name || ''}
                  onChange={(e) => setSelectedEditDevice({ ...selectedEditDevice, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">RTDB Database Stream Path</label>
                <input
                  type="text"
                  required
                  value={selectedEditDevice.rtdbPath || ''}
                  onChange={(e) => setSelectedEditDevice({ ...selectedEditDevice, rtdbPath: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-white font-mono"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Building</label>
                  <input
                    type="text"
                    value={selectedEditDevice.building || ''}
                    onChange={(e) => setSelectedEditDevice({ ...selectedEditDevice, building: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Floor</label>
                  <input
                    type="text"
                    value={selectedEditDevice.floor || ''}
                    onChange={(e) => setSelectedEditDevice({ ...selectedEditDevice, floor: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Room</label>
                  <input
                    type="text"
                    value={selectedEditDevice.room || ''}
                    onChange={(e) => setSelectedEditDevice({ ...selectedEditDevice, room: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Assigned Maintenance Technician</label>
                <select
                  value={selectedEditDevice.technician || ''}
                  onChange={(e) => setSelectedEditDevice({ ...selectedEditDevice, technician: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-slate-350 font-bold"
                >
                  <option value="">Unassigned</option>
                  <option value="Rohan Sharma (Hardware Field Lead)">Rohan Sharma (Hardware Field Lead)</option>
                  <option value="Ananya Sen (GIS Safety Auditor)">Ananya Sen (GIS Safety Auditor)</option>
                  <option value="Vikram Chatterji (Systems Engineer)">Vikram Chatterji (Systems Engineer)</option>
                  <option value="Pooja Banerjee (Emergency Dispatch Coordinator)">Pooja Banerjee (Emergency Coordinator)</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Last Maintenance Audit</label>
                <input
                  type="date"
                  value={selectedEditDevice.maintenanceDate || ''}
                  onChange={(e) => setSelectedEditDevice({ ...selectedEditDevice, maintenanceDate: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Device Owner / Operator</label>
                <select
                  value={selectedEditDevice.userId || ''}
                  onChange={(e) => setSelectedEditDevice({ ...selectedEditDevice, userId: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-slate-350 font-bold"
                >
                  <option value="">Unassigned / No Owner</option>
                  {users.map(u => (
                    <option key={u.id} value={u.id}>{u.email} ({u.role})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Threshold</label>
                  <input
                    type="number"
                    value={selectedEditDevice.thresholdValue || ''}
                    onChange={(e) => setSelectedEditDevice({ ...selectedEditDevice, thresholdValue: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Alert Limit</label>
                  <input
                    type="number"
                    value={selectedEditDevice.alertLimit || ''}
                    onChange={(e) => setSelectedEditDevice({ ...selectedEditDevice, alertLimit: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Calibration</label>
                  <input
                    type="number"
                    value={selectedEditDevice.calibrationValue ?? ''}
                    onChange={(e) => setSelectedEditDevice({ ...selectedEditDevice, calibrationValue: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl focus:outline-none focus:border-orange-500 text-white"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2 pt-1.5">
                <input
                  type="checkbox"
                  id="edit_device_enabled"
                  checked={selectedEditDevice.enabled}
                  onChange={(e) => setSelectedEditDevice({ ...selectedEditDevice, enabled: e.target.checked })}
                  className="rounded bg-slate-900 border-slate-800 text-orange-500 focus:ring-orange-500 h-4 w-4"
                />
                <label htmlFor="edit_device_enabled" className="text-[11px] font-bold uppercase tracking-wider text-slate-350 cursor-pointer">Device Status Enabled</label>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 text-slate-950 hover:text-black font-extrabold rounded-xl transition cursor-pointer mt-3"
              >
                Save Device Configuration Changes
              </button>
            </form>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
