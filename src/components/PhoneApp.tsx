import React, { useState } from 'react';
import { CallLog } from '../types';
import { ArrowLeft, Phone, Search, Star, Clock, Users, Grid, Play, Trash, Check } from 'lucide-react';

interface PhoneAppProps {
  callLogs: CallLog[];
  onTriggerCall: (name: string, number: string) => void;
  onClearLogs: () => void;
  onClose: () => void;
}

export default function PhoneApp({ callLogs, onTriggerCall, onClearLogs, onClose }: PhoneAppProps) {
  const [activeTab, setActiveTab] = useState<'recents' | 'contacts' | 'keypad'>('recents');
  const [dialedNumber, setDialedNumber] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Contacts seed list
  const contacts = [
    { name: 'Alex Mercer', number: '+1 (555) 304-2918', initials: 'AM', color: 'bg-blue-500' },
    { name: 'David Vance', number: '+1 (555) 912-3012', initials: 'DV', color: 'bg-purple-500' },
    { name: 'Mom', number: '+1 (555) 014-9872', initials: 'MO', color: 'bg-pink-500' },
    { name: 'Sarah Jenkins', number: '+1 (555) 019-2834', initials: 'SJ', color: 'bg-emerald-500' },
    { name: 'Unknown Caller', number: '+1 (800) 412-9204', initials: 'UN', color: 'bg-gray-500' },
  ];

  const filteredContacts = contacts.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDialClick = (num: string) => {
    setDialedNumber((prev) => prev + num);
  };

  const handleBackspace = () => {
    setDialedNumber((prev) => prev.slice(0, -1));
  };

  const handleCallDialed = () => {
    if (!dialedNumber) return;
    // Find matching contact
    const match = contacts.find((c) => c.number.replace(/\D/g, '').includes(dialedNumber) || dialedNumber.includes(c.number.replace(/\D/g, '')));
    const name = match ? match.name : 'Unknown Number';
    onTriggerCall(name, dialedNumber);
    setDialedNumber('');
  };

  const handleCallContact = (name: string, number: string) => {
    onTriggerCall(name, number);
  };

  return (
    <div className="h-full flex flex-col bg-white/60 backdrop-blur-xl text-gray-950 font-sans">
      {/* Title / Search */}
      {activeTab !== 'keypad' && (
        <div className="px-4 pt-6 pb-2 border-b border-gray-200/30 bg-white/30 backdrop-blur-sm flex-shrink-0">
          <div className="flex justify-between items-center mb-3">
            <button onClick={onClose} className="flex items-center text-emerald-600 font-semibold text-sm">
              <ArrowLeft className="w-5 h-5 mr-1" />
              Apps
            </button>
            <h1 className="text-base font-extrabold text-gray-955 capitalize">
              {activeTab === 'recents' ? 'Recents' : 'Contacts'}
            </h1>
            {activeTab === 'recents' ? (
              <button onClick={onClearLogs} className="text-xs text-red-500 font-semibold hover:opacity-85">
                Clear All
              </button>
            ) : (
              <div className="w-10" />
            )}
          </div>

          {activeTab === 'contacts' && (
            <div className="relative bg-black/5 rounded-lg flex items-center px-3 py-1.5 text-gray-600">
              <Search className="w-4 h-4 mr-2" />
              <input
                type="text"
                placeholder="Search Contacts"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none outline-none text-xs w-full text-gray-900 placeholder-gray-500"
              />
            </div>
          )}
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto min-h-0 bg-transparent">
        {activeTab === 'recents' && (
          <div className="divide-y divide-gray-200/30 bg-transparent">
            {callLogs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-gray-400">
                <Clock className="w-12 h-12 stroke-1 text-gray-400 mb-2" />
                <p className="text-sm font-semibold text-gray-700">No Recent Calls</p>
                <p className="text-xs text-gray-500 mt-1">Your call history is empty.</p>
              </div>
            ) : (
              callLogs.map((log) => (
                <div
                  key={log.id}
                  onClick={() => handleCallContact(log.name, log.phoneNumber)}
                  className="p-4 flex items-center justify-between hover:bg-black/5 cursor-pointer transition-colors bg-transparent"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="mt-1 flex-shrink-0">
                      <Phone
                        className={`w-4 h-4 ${
                          log.type === 'missed' ? 'text-red-500 fill-current' : 'text-gray-400'
                        }`}
                      />
                    </div>
                    <div className="min-w-0">
                      <h3
                        className={`text-sm font-bold truncate ${
                          log.type === 'missed' ? 'text-red-500 font-extrabold' : 'text-gray-900'
                        }`}
                      >
                        {log.name}
                      </h3>
                      <p className="text-xs text-gray-500 font-normal truncate mt-0.5">{log.phoneNumber}</p>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0 font-normal">
                    <span className="text-xs text-gray-500">{log.time}</span>
                    {log.duration && (
                      <p className="text-[10px] text-gray-400 mt-0.5">{log.duration}</p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'contacts' && (
          <div className="divide-y divide-gray-200/30 bg-transparent">
            {filteredContacts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                <Users className="w-12 h-12 stroke-1 text-gray-400 mb-2" />
                <p className="text-sm font-semibold text-gray-700">No Contacts Found</p>
              </div>
            ) : (
              filteredContacts.map((contact) => (
                <div
                  key={contact.name}
                  onClick={() => handleCallContact(contact.name, contact.number)}
                  className="p-3.5 flex items-center gap-3 hover:bg-black/5 cursor-pointer transition-colors bg-transparent"
                >
                  <div
                    className={`w-9 h-9 rounded-full ${contact.color} text-white flex items-center justify-center font-bold text-sm shadow-sm flex-shrink-0`}
                  >
                    {contact.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-gray-950 truncate">{contact.name}</h3>
                    <p className="text-xs text-gray-500 font-normal truncate mt-0.5">{contact.number}</p>
                  </div>
                  <button
                    type="button"
                    className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-600 border border-emerald-500/30 flex items-center justify-center hover:bg-emerald-500/30 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 fill-current" />
                  </button>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'keypad' && (
          <div className="h-full flex flex-col justify-center items-center px-6 py-4 bg-transparent">
            {/* Call dial top number display */}
            <div className="h-16 flex items-center justify-center w-full mb-4 relative">
              <span className="text-3xl font-extrabold text-gray-950 tracking-tight select-none">
                {dialedNumber || ' '}
              </span>
              {dialedNumber && (
                <button
                  onClick={handleBackspace}
                  className="absolute right-4 text-xs font-bold text-gray-500 hover:text-gray-700 border border-slate-300/30 bg-white/20 px-2.5 py-1 rounded-lg shadow-sm"
                >
                  Delete
                </button>
              )}
            </div>

            {/* Dial Button Pad */}
            <div className="grid grid-cols-3 gap-y-4 gap-x-5 max-w-[270px] mx-auto text-center">
              {[
                { n: '1', l: '' },
                { n: '2', l: 'A B C' },
                { n: '3', l: 'D E F' },
                { n: '4', l: 'G H I' },
                { n: '5', l: 'J K L' },
                { n: '6', l: 'M N O' },
                { n: '7', l: 'P Q R S' },
                { n: '8', l: 'T U V' },
                { n: '9', l: 'W X Y Z' },
                { n: '*', l: '' },
                { n: '0', l: '+' },
                { n: '#', l: '' },
              ].map((key) => (
                <button
                  key={key.n}
                  type="button"
                  onClick={() => handleDialClick(key.n)}
                  className="w-16 h-16 rounded-full bg-white/40 border border-white/20 text-gray-950 active:bg-black/10 flex flex-col items-center justify-center select-none shadow-sm hover:shadow-md transition-all"
                >
                  <span className="text-xl font-bold leading-none">{key.n}</span>
                  {key.l && <span className="text-[8px] font-bold text-gray-550 mt-1 uppercase">{key.l}</span>}
                </button>
              ))}

              <div />
              {/* Green Call Key */}
              <button
                type="button"
                onClick={handleCallDialed}
                disabled={!dialedNumber}
                className="w-16 h-16 rounded-full bg-emerald-500 hover:bg-emerald-600 disabled:opacity-30 text-white flex items-center justify-center shadow-md active:scale-95 transition-all"
              >
                <Phone className="w-6 h-6 fill-current" />
              </button>
              <div />
            </div>
          </div>
        )}
      </div>

      {/* Footer tab-bar */}
      <div className="bg-white/40 backdrop-blur-sm border-t border-gray-200/30 flex py-2 flex-shrink-0 text-[10px] font-bold text-gray-500">
        <button
          onClick={() => setActiveTab('recents')}
          className={`flex-1 flex flex-col items-center gap-1 ${
            activeTab === 'recents' ? 'text-emerald-600' : 'hover:text-gray-750'
          }`}
        >
          <Clock className="w-5 h-5" />
          <span>Recents</span>
        </button>

        <button
          onClick={() => setActiveTab('contacts')}
          className={`flex-1 flex flex-col items-center gap-1 ${
            activeTab === 'contacts' ? 'text-emerald-600' : 'hover:text-gray-750'
          }`}
        >
          <Users className="w-5 h-5" />
          <span>Contacts</span>
        </button>

        <button
          onClick={() => setActiveTab('keypad')}
          className={`flex-1 flex flex-col items-center gap-1 ${
            activeTab === 'keypad' ? 'text-emerald-600' : 'hover:text-gray-750'
          }`}
        >
          <Grid className="w-5 h-5" />
          <span>Keypad</span>
        </button>
      </div>
    </div>
  );
}
