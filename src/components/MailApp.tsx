import React, { useState } from 'react';
import { Email } from '../types';
import { ArrowLeft, Search, Plus, Trash2, Flag, Mail, MailOpen, Send, Check } from 'lucide-react';
import { motion } from 'motion/react';

interface MailAppProps {
  emails: Email[];
  onAddEmail: (email: Email) => void;
  onUpdateEmail: (id: string, updates: Partial<Email>) => void;
  onDeleteEmail: (id: string) => void;
  onClose: () => void;
}

export default function MailApp({ emails, onAddEmail, onUpdateEmail, onDeleteEmail, onClose }: MailAppProps) {
  const mailEmails = emails.filter((e) => e.appType === 'mail');
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isComposing, setIsComposing] = useState(false);

  // Compose Form State
  const [to, setTo] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [showToast, setShowToast] = useState(false);

  const filteredEmails = mailEmails.filter(
    (e) =>
      e.sender.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.body.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectEmail = (email: Email) => {
    setSelectedEmail(email);
    if (email.unread) {
      onUpdateEmail(email.id, { unread: false });
    }
  };

  const handleSendMail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!to || !subject || !body) return;

    const newEmail: Email = {
      id: `m-${Date.now()}`,
      sender: to.split('@')[0] || to,
      emailAddress: to,
      subject,
      preview: body.slice(0, 60) + (body.length > 60 ? '...' : ''),
      body,
      time: 'Just now',
      date: new Date().toISOString().split('T')[0],
      unread: false,
      isFlagged: false,
      appType: 'mail',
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
    <div className="h-full flex flex-col bg-white/60 backdrop-blur-xl text-gray-900 relative">
      {/* Toast Alert */}
      {showToast && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 bg-gray-950/80 backdrop-blur-md text-white px-4 py-3 rounded-full flex items-center gap-2 shadow-lg text-sm font-medium">
          <Check className="w-4 h-4 text-emerald-400" />
          Mail sent successfully
        </div>
      )}

      {/* Header */}
      {!selectedEmail && !isComposing ? (
        <div className="px-4 pt-6 pb-2 border-b border-gray-200/30 flex-shrink-0 bg-white/30 backdrop-blur-sm">
          <div className="flex justify-between items-center mb-4">
            <button onClick={onClose} className="flex items-center text-blue-600 font-medium">
              <ArrowLeft className="w-5 h-5 mr-1" />
              Mailboxes
            </button>
            <h1 className="text-lg font-bold text-gray-950">Inbox</h1>
            <button onClick={() => setIsComposing(true)} className="text-blue-600">
              <Plus className="w-6 h-6" />
            </button>
          </div>

          {/* Search Box */}
          <div className="relative bg-black/5 rounded-lg flex items-center px-3 py-2 text-gray-600">
            <Search className="w-4 h-4 mr-2" />
            <input
              type="text"
              placeholder="Search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none outline-none text-sm w-full placeholder-gray-500"
            />
          </div>
        </div>
      ) : null}

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto min-h-0">
        {selectedEmail ? (
          /* Email Reading Pane */
          <div className="flex flex-col h-full bg-white/70 backdrop-blur-md">
            {/* Nav */}
            <div className="px-4 py-4 border-b border-gray-200/30 flex items-center justify-between bg-white/40 backdrop-blur-sm flex-shrink-0">
              <button
                onClick={() => setSelectedEmail(null)}
                className="flex items-center text-blue-600 font-medium text-sm"
              >
                <ArrowLeft className="w-5 h-5 mr-1" />
                Inbox
              </button>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => {
                    onUpdateEmail(selectedEmail.id, { isFlagged: !selectedEmail.isFlagged });
                    setSelectedEmail({ ...selectedEmail, isFlagged: !selectedEmail.isFlagged });
                  }}
                  className={`p-1.5 rounded-full hover:bg-black/5 ${
                    selectedEmail.isFlagged ? 'text-amber-500' : 'text-gray-400'
                  }`}
                >
                  <Flag className="w-4 h-4 fill-current" />
                </button>
                <button
                  onClick={() => {
                    onUpdateEmail(selectedEmail.id, { unread: !selectedEmail.unread });
                    setSelectedEmail({ ...selectedEmail, unread: !selectedEmail.unread });
                  }}
                  className="p-1.5 rounded-full hover:bg-black/5 text-gray-600"
                >
                  {selectedEmail.unread ? <MailOpen className="w-4 h-4" /> : <Mail className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => {
                    onDeleteEmail(selectedEmail.id);
                    setSelectedEmail(null);
                  }}
                  className="p-1.5 rounded-full hover:bg-black/5 text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Email Details */}
            <div className="p-5 flex-1 overflow-y-auto bg-transparent">
              <div className="flex items-start justify-between border-b border-gray-200/30 pb-4 mb-4">
                <div>
                  <h2 className="text-lg font-bold text-gray-950 leading-tight mb-1">
                    {selectedEmail.subject}
                  </h2>
                  <div className="text-sm text-gray-700 font-semibold">{selectedEmail.sender}</div>
                  <div className="text-xs text-gray-400">To: {selectedEmail.emailAddress}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-400">{selectedEmail.time}</div>
                  <div className="text-xs text-gray-400">{selectedEmail.date}</div>
                </div>
              </div>
              <div className="text-sm text-gray-800 leading-relaxed whitespace-pre-line font-normal">
                {selectedEmail.body}
              </div>
            </div>
          </div>
        ) : isComposing ? (
          /* Compose Overlay */
          <div className="flex flex-col h-full bg-white/70 backdrop-blur-md">
            <div className="px-4 py-4 border-b border-gray-200/30 flex items-center justify-between bg-white/40 backdrop-blur-sm flex-shrink-0">
              <button
                type="button"
                onClick={() => setIsComposing(false)}
                className="text-blue-600 font-medium text-sm"
              >
                Cancel
              </button>
              <span className="font-bold text-gray-950 text-base">New Message</span>
              <button
                onClick={handleSendMail}
                disabled={!to || !subject || !body}
                className="text-blue-600 font-bold disabled:opacity-40"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSendMail} className="p-4 flex flex-col flex-1 gap-3 overflow-y-auto bg-transparent">
              <div className="flex items-center border-b border-gray-200/30 py-2">
                <label className="text-sm text-gray-500 w-16">To:</label>
                <input
                  type="email"
                  required
                  placeholder="recipient@example.com"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  className="flex-1 text-sm outline-none border-none text-gray-900 bg-transparent"
                />
              </div>

              <div className="flex items-center border-b border-gray-200/30 py-2">
                <label className="text-sm text-gray-500 w-16">Subject:</label>
                <input
                  type="text"
                  required
                  placeholder="Review Meeting Notes"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="flex-1 text-sm outline-none border-none text-gray-900 bg-transparent"
                />
              </div>

              <div className="flex-1 flex flex-col py-2 min-h-0">
                <textarea
                  required
                  placeholder="Sent from my iPhone"
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="flex-1 text-sm outline-none border-none resize-none text-gray-900 bg-transparent"
                />
              </div>
            </form>
          </div>
        ) : (
          /* List View */
          <div className="divide-y divide-gray-200/30 bg-transparent">
            {filteredEmails.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                <Mail className="w-12 h-12 stroke-1 mb-2" />
                <p className="text-sm font-medium">No Mails Found</p>
              </div>
            ) : (
              filteredEmails.map((email) => (
                <div
                  key={email.id}
                  onClick={() => handleSelectEmail(email)}
                  className="p-4 hover:bg-black/5 flex gap-2 cursor-pointer transition-colors relative bg-transparent"
                >
                  {/* Unread indicator */}
                  <div className="w-2 flex-shrink-0 flex items-start pt-2 justify-center">
                    {email.unread && <span className="w-2 h-2 rounded-full bg-blue-500" />}
                  </div>

                  {/* Mail Brief */}
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-1">
                      <span className="font-bold text-gray-950 text-sm truncate max-w-[150px]">
                        {email.sender}
                      </span>
                      <span className="text-xs text-gray-500 whitespace-nowrap">{email.time}</span>
                    </div>
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-medium text-xs text-gray-800 truncate">{email.subject}</h4>
                      {email.isFlagged && <Flag className="w-3.5 h-3.5 text-amber-500 fill-current" />}
                    </div>
                    <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">{email.preview}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* iOS styled footer when not active reading */}
      {!selectedEmail && !isComposing && (
        <div className="bg-white/40 backdrop-blur-sm border-t border-gray-200/30 py-3 px-4 flex justify-between items-center text-xs text-gray-600 flex-shrink-0 font-normal">
          <span>Updated Just Now</span>
          <span className="font-semibold">{mailEmails.filter((e) => e.unread).length} Unread</span>
        </div>
      )}
    </div>
  );
}
