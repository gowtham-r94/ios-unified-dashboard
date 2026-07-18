import React, { useState } from 'react';
import { Email } from '../types';
import { ArrowLeft, Search, Edit3, Trash2, Flag, Mail, MailOpen, Send, Check } from 'lucide-react';

interface OutlookAppProps {
  emails: Email[];
  onAddEmail: (email: Email) => void;
  onUpdateEmail: (id: string, updates: Partial<Email>) => void;
  onDeleteEmail: (id: string) => void;
  onClose: () => void;
}

export default function OutlookApp({ emails, onAddEmail, onUpdateEmail, onDeleteEmail, onClose }: {
  emails: Email[];
  onAddEmail: (email: Email) => void;
  onUpdateEmail: (id: string, updates: Partial<Email>) => void;
  onDeleteEmail: (id: string) => void;
  onClose: () => void;
}) {
  const outlookEmails = emails.filter((e) => e.appType === 'outlook');
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'focused' | 'other'>('focused');
  const [isComposing, setIsComposing] = useState(false);

  // Form states
  const [to, setTo] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [showToast, setShowToast] = useState(false);

  // Mock Focused vs Other filtering (using flagging or simply even vs odd indices for display variety)
  const filterByTab = (e: Email, idx: number) => {
    if (activeTab === 'focused') return idx % 2 === 0 || e.isFlagged;
    return idx % 2 !== 0 && !e.isFlagged;
  };

  const filteredEmails = outlookEmails
    .filter(
      (e) =>
        e.sender.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.body.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .filter((e, idx) => filterByTab(e, idx));

  const handleSelect = (email: Email) => {
    setSelectedEmail(email);
    if (email.unread) {
      onUpdateEmail(email.id, { unread: false });
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!to || !subject || !body) return;

    const newEmail: Email = {
      id: `ot-${Date.now()}`,
      sender: to.split('@')[0] || to,
      emailAddress: to,
      subject,
      preview: body.slice(0, 60) + (body.length > 60 ? '...' : ''),
      body,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: new Date().toISOString().split('T')[0],
      unread: false,
      isFlagged: false,
      appType: 'outlook',
    };

    onAddEmail(newEmail);
    setIsComposing(false);
    setTo('');
    setSubject('');
    setBody('');
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <div className="h-full flex flex-col bg-white/60 backdrop-blur-xl text-slate-800 relative font-sans">
      {/* Outlook Toast */}
      {showToast && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 bg-[#0078d4]/90 backdrop-blur-md text-white px-4 py-3 rounded-xl flex items-center gap-2 shadow-lg text-sm font-semibold">
          <Check className="w-4 h-4" />
          Email sent (Outlook Workspace)
        </div>
      )}

      {/* Header */}
      {!selectedEmail && !isComposing ? (
        <div className="bg-[#0078d4]/85 text-white px-4 pt-5 pb-3 flex-shrink-0 shadow-md backdrop-blur-md">
          <div className="flex justify-between items-center mb-3">
            <button onClick={onClose} className="flex items-center text-sky-100 text-sm font-medium">
              <ArrowLeft className="w-5 h-5 mr-1" />
              Apps
            </button>
            <span className="font-extrabold tracking-wide text-base">Outlook</span>
            <button onClick={() => setIsComposing(true)} className="text-sky-100 p-1 hover:bg-blue-700 rounded-full">
              <Edit3 className="w-5 h-5" />
            </button>
          </div>

          {/* Search bar */}
          <div className="relative bg-blue-700/40 backdrop-blur-sm rounded-lg flex items-center px-3 py-1.5 text-sky-100 mb-3 border border-blue-400/10">
            <Search className="w-4 h-4 mr-2 text-sky-200" />
            <input
              type="text"
              placeholder="Search mail and files"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none outline-none text-xs w-full placeholder-sky-200 text-white"
            />
          </div>

          {/* Focused / Other Tabs */}
          <div className="flex border-b border-blue-500 text-sm font-semibold mt-1">
            <button
              onClick={() => setActiveTab('focused')}
              className={`flex-1 pb-1.5 text-center relative ${
                activeTab === 'focused' ? 'text-white' : 'text-sky-200'
              }`}
            >
              Focused
              {activeTab === 'focused' && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-0.5 bg-white rounded-full" />
              )}
            </button>
            <button
              onClick={() => setActiveTab('other')}
              className={`flex-1 pb-1.5 text-center relative ${
                activeTab === 'other' ? 'text-white' : 'text-sky-200'
              }`}
            >
              Other
              {activeTab === 'other' && (
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-10 h-0.5 bg-white rounded-full" />
              )}
            </button>
          </div>
        </div>
      ) : null}

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto min-h-0">
        {selectedEmail ? (
          /* Email Reading View */
          <div className="flex flex-col h-full bg-white/70 backdrop-blur-md">
            <div className="px-4 py-3 border-b border-slate-200/30 flex items-center justify-between bg-white/40 backdrop-blur-sm flex-shrink-0">
              <button
                onClick={() => setSelectedEmail(null)}
                className="flex items-center text-[#0078d4] font-semibold text-sm"
              >
                <ArrowLeft className="w-5 h-5 mr-1" />
                Inbox
              </button>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    onUpdateEmail(selectedEmail.id, { isFlagged: !selectedEmail.isFlagged });
                    setSelectedEmail({ ...selectedEmail, isFlagged: !selectedEmail.isFlagged });
                  }}
                  className={`p-1.5 rounded-full hover:bg-black/5 ${
                    selectedEmail.isFlagged ? 'text-orange-500' : 'text-slate-400'
                  }`}
                >
                  <Flag className="w-4.5 h-4.5 fill-current" />
                </button>
                <button
                  onClick={() => {
                    onUpdateEmail(selectedEmail.id, { unread: !selectedEmail.unread });
                    setSelectedEmail({ ...selectedEmail, unread: !selectedEmail.unread });
                  }}
                  className="p-1.5 rounded-full hover:bg-black/5 text-slate-600"
                >
                  {selectedEmail.unread ? <MailOpen className="w-4.5 h-4.5" /> : <Mail className="w-4.5 h-4.5" />}
                </button>
                <button
                  onClick={() => {
                    onDeleteEmail(selectedEmail.id);
                    setSelectedEmail(null);
                  }}
                  className="p-1.5 rounded-full hover:bg-black/5 text-red-500"
                >
                  <Trash2 className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>

            {/* Email Details */}
            <div className="p-5 flex-1 overflow-y-auto bg-transparent">
              <div className="border-b border-slate-200/30 pb-4 mb-4">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-[#0078d4]/10 text-[#0078d4] font-bold text-sm flex items-center justify-center">
                    {selectedEmail.sender.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-sm text-slate-800 truncate">{selectedEmail.sender}</h3>
                    <p className="text-xs text-slate-400 truncate">{selectedEmail.emailAddress}</p>
                  </div>
                  <span className="text-xs text-slate-400">{selectedEmail.time}</span>
                </div>
                <h2 className="text-base font-extrabold text-slate-800 leading-snug">
                  {selectedEmail.subject}
                </h2>
              </div>
              <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line font-normal">
                {selectedEmail.body}
              </div>
            </div>
          </div>
        ) : isComposing ? (
          /* Compose Workspace */
          <div className="flex flex-col h-full bg-white/70 backdrop-blur-md">
            <div className="px-4 py-3 border-b border-slate-200/30 flex items-center justify-between bg-white/40 backdrop-blur-sm flex-shrink-0">
              <button
                type="button"
                onClick={() => setIsComposing(false)}
                className="text-slate-500 font-semibold text-xs"
              >
                Discard
              </button>
              <span className="font-extrabold text-slate-800 text-sm">New Message</span>
              <button
                onClick={handleSend}
                disabled={!to || !subject || !body}
                className="text-[#0078d4] font-extrabold text-sm disabled:opacity-40"
              >
                Send
              </button>
            </div>

            <form onSubmit={handleSend} className="p-4 flex flex-col flex-1 gap-3 overflow-y-auto bg-transparent">
              <div className="flex items-center border-b border-slate-200/30 py-1.5">
                <label className="text-xs font-bold text-slate-500 w-12">To:</label>
                <input
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  className="flex-1 text-xs outline-none border-none text-slate-800 bg-transparent"
                />
              </div>

              <div className="flex items-center border-b border-slate-200/30 py-1.5">
                <label className="text-xs font-bold text-slate-500 w-12">Subject:</label>
                <input
                  type="text"
                  required
                  placeholder="Project update discussion"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="flex-1 text-xs outline-none border-none text-slate-800 bg-transparent"
                />
              </div>

              <div className="flex-1 flex flex-col py-2 min-h-0">
                <textarea
                  required
                  placeholder="Get Outlook for iOS"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="flex-1 text-xs outline-none border-none resize-none text-slate-800 bg-transparent font-normal leading-relaxed"
                />
              </div>
            </form>
          </div>
        ) : (
          /* List View */
          <div className="divide-y divide-slate-200/30 bg-transparent">
            {filteredEmails.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-slate-500">
                <div className="w-12 h-12 bg-white/20 border border-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-slate-400 mb-2">
                  <Mail className="w-6 h-6 stroke-1" />
                </div>
                <p className="text-xs font-bold text-slate-700">Nothing in {activeTab}</p>
                <p className="text-[10px] text-slate-500 mt-1">Excellent work, you are all caught up!</p>
              </div>
            ) : (
              filteredEmails.map((email) => (
                <div
                  key={email.id}
                  onClick={() => handleSelect(email)}
                  className={`p-4 hover:bg-black/5 flex gap-3 cursor-pointer transition-colors relative bg-transparent ${
                    email.unread ? 'bg-[#0078d4]/5' : ''
                  }`}
                >
                  {/* Avatar / Initials */}
                  <div className="w-9 h-9 rounded-full bg-slate-200/50 text-slate-700 font-bold text-xs flex items-center justify-center flex-shrink-0 mt-0.5 border border-slate-300/20 shadow-sm">
                    {email.sender.charAt(0)}
                  </div>

                  {/* Mail Brief */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-0.5">
                      <span className={`text-xs ${email.unread ? 'font-extrabold text-slate-900' : 'font-semibold text-slate-700'} truncate`}>
                        {email.sender}
                      </span>
                      <span className="text-[10px] text-slate-500">{email.time}</span>
                    </div>
                    <div className="flex items-center justify-between mb-0.5">
                      <h4 className={`text-xs truncate ${email.unread ? 'font-bold text-slate-950' : 'font-medium text-slate-600'}`}>
                        {email.subject}
                      </h4>
                      {email.isFlagged && <Flag className="w-3.5 h-3.5 text-orange-500 fill-current flex-shrink-0" />}
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-tight font-normal">{email.preview}</p>
                  </div>

                  {/* Unread dot in Outlook is next to the avatar */}
                  {email.unread && (
                    <span className="absolute left-3 top-4 w-2.5 h-2.5 rounded-full bg-[#0078d4] border-2 border-white/60 shadow-sm" />
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Footer statistics */}
      {!selectedEmail && !isComposing && (
        <div className="bg-white/40 backdrop-blur-sm border-t border-slate-200/30 py-2.5 px-4 flex justify-between items-center text-[10px] text-slate-500 flex-shrink-0 font-normal">
          <span>Outlook Workspace Connected</span>
          <span className="font-bold text-[#0078d4]">{outlookEmails.filter((e) => e.unread).length} Unread</span>
        </div>
      )}
    </div>
  );
}
