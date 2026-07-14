import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserPlus, Trash2, Phone, User, ShieldAlert, Check, X } from 'lucide-react';

export default function ContactManager({ contacts, addContact, deleteContact, isDarkMode }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  // Phone validator (+ followed by 10-14 digits)
  const validatePhone = (number) => {
    const phoneRegex = /^\+[1-9]\d{1,14}$/;
    return phoneRegex.test(number);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);

    if (!name.trim()) {
      setError('Please provide a contact name.');
      return;
    }

    const cleanPhone = phone.trim().replace(/\s+/g, '');
    if (!validatePhone(cleanPhone)) {
      setError('Provide number in international format (+[CountryCode][Number] e.g., +15551234567).');
      return;
    }

    try {
      await addContact(name.trim(), cleanPhone);
      setName('');
      setPhone('');
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);
    } catch (err) {
      setError('Failed to save contact. Please try again.');
    }
  };

  return (
    <div className={`rounded-2xl p-5 border h-full transition-colors duration-300 flex flex-col justify-between gap-5 ${
      isDarkMode ? 'glass text-white' : 'glass-light text-slate-800'
    }`}>
      {/* Component Header */}
      <div>
        <h2 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
          <UserPlus size={18} className="text-orange-500" />
          Emergency Contacts
        </h2>
        <p className={`text-xs mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
          Manage automated SMS notification targets
        </p>
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="space-y-3 mt-2">
        <div className="relative">
          <User size={14} className="absolute left-3 top-3.5 text-gray-400" />
          <input
            type="text"
            placeholder="Contact Name (e.g. Officer John)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={`w-full pl-9 pr-4 py-2.5 rounded-xl text-xs border focus:outline-none focus:ring-1 transition-all ${
              isDarkMode 
                ? 'bg-slate-900/60 border-slate-700/60 text-white focus:ring-orange-500 focus:border-orange-500' 
                : 'bg-white border-slate-200 text-slate-800 focus:ring-orange-500 focus:border-orange-500'
            }`}
          />
        </div>

        <div className="relative">
          <Phone size={14} className="absolute left-3 top-3.5 text-gray-400" />
          <input
            type="text"
            placeholder="Phone Number (e.g. +919876543210)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={`w-full pl-9 pr-4 py-2.5 rounded-xl text-xs border focus:outline-none focus:ring-1 transition-all ${
              isDarkMode 
                ? 'bg-slate-900/60 border-slate-700/60 text-white focus:ring-orange-500 focus:border-orange-500' 
                : 'bg-white border-slate-200 text-slate-800 focus:ring-orange-500 focus:border-orange-500'
            }`}
          />
        </div>

        {error && (
          <div className="text-[10px] text-red-400 bg-red-500/10 border border-red-500/20 p-2 rounded-lg flex items-center gap-1.5 font-medium">
            <ShieldAlert size={12} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 p-2 rounded-lg flex items-center gap-1.5 font-medium">
            <Check size={12} className="shrink-0" />
            <span>Contact added successfully!</span>
          </div>
        )}

        <button
          type="submit"
          className="w-full py-2.5 bg-orange-600 hover:bg-orange-500 active:bg-orange-700 text-white font-bold text-xs rounded-xl shadow-md transition-all uppercase tracking-wider"
        >
          Add Emergency Contact
        </button>
      </form>

      {/* Contacts List */}
      <div className="flex-grow overflow-y-auto max-h-[170px] mt-4 pr-1 space-y-2 border-t border-gray-500/10 pt-4">
        <AnimatePresence initial={false}>
          {contacts.length === 0 ? (
            <div className="text-center py-6">
              <p className={`text-xs ${isDarkMode ? 'text-slate-500' : 'text-slate-400'} font-medium`}>
                No alert contacts configured.
              </p>
              <p className={`text-[10px] ${isDarkMode ? 'text-slate-600' : 'text-slate-500'} mt-1`}>
                Automated SMS alerts will be skipped.
              </p>
            </div>
          ) : (
            contacts.map((contact) => (
              <motion.div
                key={contact.id}
                initial={{ opacity: 0, height: 0, scale: 0.95 }}
                animate={{ opacity: 1, height: 'auto', scale: 1 }}
                exit={{ opacity: 0, height: 0, scale: 0.95 }}
                className={`flex items-center justify-between p-3 rounded-xl border text-xs ${
                  isDarkMode 
                    ? 'bg-slate-900/40 border-slate-800/80 hover:bg-slate-900/80' 
                    : 'bg-slate-50 border-slate-100 hover:bg-slate-100'
                } transition-colors group`}
              >
                <div className="flex flex-col">
                  <span className="font-bold tracking-tight">{contact.name}</span>
                  <span className={`text-[10px] font-mono mt-0.5 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    {contact.phone}
                  </span>
                </div>
                
                <button
                  onClick={() => deleteContact(contact.id)}
                  className={`p-2 rounded-lg opacity-80 hover:opacity-100 transition-all ${
                    isDarkMode 
                      ? 'hover:bg-red-500/10 text-slate-400 hover:text-red-400' 
                      : 'hover:bg-red-50 text-slate-500 hover:text-red-600'
                  }`}
                  title="Remove contact"
                >
                  <Trash2 size={14} />
                </button>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
