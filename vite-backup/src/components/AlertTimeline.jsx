import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BellRing, Send, CheckCircle2, XCircle, AlertCircle, Calendar } from 'lucide-react';

export default function AlertTimeline({ alerts, onSendTestAlert, isDarkMode }) {
  const [showModal, setShowModal] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);

  const handleTriggerTest = async () => {
    setSendingTest(true);
    try {
      await onSendTestAlert();
      setShowModal(false);
    } catch (err) {
      console.error(err);
    } finally {
      setSendingTest(false);
    }
  };

  const formatTime = (ts) => {
    if (!ts) return '';
    const date = new Date(ts);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + 
           ' - ' + 
           date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  return (
    <div className={`rounded-2xl p-5 border h-full transition-colors duration-300 flex flex-col justify-between gap-4 ${
      isDarkMode ? 'glass text-white' : 'glass-light text-slate-800'
    }`}>
      {/* Component Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
            <BellRing size={18} className="text-orange-500 animate-pulse" />
            Alert Dispatch Timeline
          </h2>
          <p className={`text-xs mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Audit log of Twilio SMS dispatch events
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-600 hover:bg-orange-500 active:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-md transition-all uppercase tracking-wider"
        >
          <Send size={12} />
          <span>Test Alert</span>
        </button>
      </div>

      {/* Vertical Timeline Feed */}
      <div className="flex-grow overflow-y-auto max-h-[300px] mt-4 pr-1 space-y-4 relative border-l border-gray-500/20 pl-4 ml-2">
        <AnimatePresence initial={false}>
          {alerts.length === 0 ? (
            <div className="text-center py-10 -ml-4">
              <p className={`text-xs ${isDarkMode ? 'text-slate-500' : 'text-slate-400'} font-medium`}>
                No alert history logs found.
              </p>
              <p className={`text-[10px] ${isDarkMode ? 'text-slate-600' : 'text-slate-500'} mt-1`}>
                SMS timeline is empty. Trigger a fire state to inspect logs.
              </p>
            </div>
          ) : (
            alerts.map((alert, index) => (
              <motion.div
                key={alert.id || index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="relative text-xs"
              >
                {/* Timeline node dot indicator */}
                <div className={`absolute -left-[22px] top-0.5 rounded-full p-0.5 border ${
                  alert.status === 'success' 
                    ? 'bg-emerald-950/80 border-emerald-500 text-emerald-400' 
                    : 'bg-red-950/80 border-red-500 text-red-400'
                }`}>
                  {alert.status === 'success' ? (
                    <CheckCircle2 size={10} className="fill-emerald-500/10" />
                  ) : (
                    <XCircle size={10} className="fill-red-500/10" />
                  )}
                </div>

                <div className={`p-3 rounded-xl border flex flex-col gap-1.5 ${
                  isDarkMode 
                    ? 'bg-slate-900/40 border-slate-800/80 hover:bg-slate-900/60' 
                    : 'bg-slate-50 border-slate-100 hover:bg-slate-100/75'
                }`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] opacity-60 flex items-center gap-1 font-semibold">
                      <Calendar size={10} />
                      {formatTime(alert.timestamp)}
                    </span>
                    <span className={`px-2 py-0.5 rounded font-bold text-[9px] uppercase border ${
                      alert.status === 'success'
                        ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                        : 'bg-red-500/10 border-red-500/25 text-red-400'
                    }`}>
                      {alert.status === 'success' ? 'Dispatched' : 'Failed'}
                    </span>
                  </div>
                  
                  <p className="font-medium leading-relaxed opacity-95">
                    {alert.message}
                  </p>

                  <div className={`text-[10px] flex flex-wrap gap-1 border-t border-gray-500/10 pt-2 ${
                    isDarkMode ? 'text-slate-400' : 'text-slate-500'
                  }`}>
                    <span className="font-semibold">Notified:</span>
                    {alert.contactsNotified && alert.contactsNotified.length > 0 ? (
                      alert.contactsNotified.map((phone, i) => (
                        <span key={i} className="font-mono bg-black/10 px-1 rounded">
                          {phone}
                        </span>
                      ))
                    ) : (
                      <span>None</span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Confirmation Modal Backdrop */}
      {showModal && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={`w-full max-w-sm rounded-2xl border p-5 shadow-2xl ${
              isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-800'
            }`}
          >
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-orange-500/10 p-2 rounded-xl text-orange-500 animate-pulse">
                <AlertCircle size={24} />
              </div>
              <h3 className="text-sm font-bold uppercase tracking-wider">
                Confirm Manual Test Dispatch
              </h3>
            </div>
            
             <p className={`text-xs leading-relaxed mb-3 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              This action will simulate a fire condition on the server and trigger the Twilio SMS dispatch function. SMS notification will be sent to all configured contacts.
            </p>
            
            <div className={`p-3 rounded-xl text-[10px] leading-relaxed border mb-4 ${
              isDarkMode ? 'bg-amber-500/5 border-amber-500/10 text-amber-400' : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}>
              <strong className="block mb-1">⚠️ SMS Delivery Prerequisites:</strong>
              <ul className="list-decimal pl-3.5 space-y-1">
                <li>Ensure the Cloud Function in <code className="font-mono bg-black/20 px-0.5 rounded text-[9px]">/cloud-functions</code> is deployed.</li>
                <li>Twilio Account SID, Auth Token, and Sender number must be set in Firebase Config.</li>
                <li>In **Twilio Trial Accounts**, SMS can ONLY be sent to verified phone numbers added in your Twilio Console.</li>
                <li>Contacts must be stored in E.164 format (e.g., <code className="font-mono bg-black/20 px-0.5 rounded text-[9px]">+91XXXXXXXXXX</code> including country code).</li>
              </ul>
            </div>

            <div className="flex space-x-3 text-xs font-semibold">
              <button
                onClick={() => setShowModal(false)}
                disabled={sendingTest}
                className={`flex-1 py-2.5 rounded-xl border text-center transition ${
                  isDarkMode 
                    ? 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-white' 
                    : 'border-slate-200 bg-white hover:bg-slate-100 text-slate-600'
                }`}
              >
                Cancel
              </button>
              <button
                onClick={handleTriggerTest}
                disabled={sendingTest}
                className="flex-1 py-2.5 bg-orange-600 hover:bg-orange-500 active:bg-orange-700 text-white rounded-xl shadow-md transition flex items-center justify-center gap-1.5"
              >
                {sendingTest ? (
                  <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Send size={12} />
                    <span>Send SMS</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
