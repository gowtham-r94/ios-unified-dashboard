import React, { useState } from 'react';
import { iOSNotification } from '../types';
import { ArrowLeft, Bell, Trash2, ShieldAlert, PlusCircle, Volume2, Sparkles } from 'lucide-react';

interface NotificationCenterProps {
  notifications: iOSNotification[];
  onAddNotification: (notification: iOSNotification) => void;
  onClearNotification: (id: string) => void;
  onClearAll: () => void;
  onTriggerMockCall: () => void;
  onClose: () => void;
}

export default function NotificationCenter({
  notifications,
  onAddNotification,
  onClearNotification,
  onClearAll,
  onTriggerMockCall,
  onClose,
}: NotificationCenterProps) {
  // Mock form values
  const [appType, setAppType] = useState<iOSNotification['app']>('messages');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  const activeNotifications = notifications.filter((n) => !n.isCleared);

  const handleInject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !body) return;

    const newNotification: iOSNotification = {
      id: `n-${Date.now()}`,
      app: appType,
      title,
      body,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isCleared: false,
    };

    onAddNotification(newNotification);
    setTitle('');
    setBody('');
  };

  const handleQuickSimulate = (type: 'personal_mail' | 'work_outlook' | 'imessage_alert' | 'calendar_alert') => {
    let mock: iOSNotification;
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (type === 'personal_mail') {
      mock = {
        id: `n-mock-${Date.now()}`,
        app: 'mail',
        title: 'Netflix Subscriptions',
        body: 'New arrivals matching your watchlist are available to stream today. Watch "Stranger Things Season 5" now!',
        time: timeStr,
        isCleared: false,
      };
    } else if (type === 'work_outlook') {
      mock = {
        id: `n-mock-${Date.now()}`,
        app: 'outlook',
        title: 'CEO Town Hall Q&A',
        body: 'Reminder: The quarterly workspace broad-sync town hall begins in 15 minutes. Join via MS Teams link.',
        time: timeStr,
        isCleared: false,
      };
    } else if (type === 'imessage_alert') {
      mock = {
        id: `n-mock-${Date.now()}`,
        app: 'messages',
        title: 'Sarah Jenkins',
        body: 'Oh cool, let\'s catch up then! ☕️ See you in a bit.',
        time: timeStr,
        isCleared: false,
      };
    } else {
      mock = {
        id: `n-mock-${Date.now()}`,
        app: 'calendar',
        title: 'Calendar Update',
        body: 'Product Design Review meeting was rescheduled to 14:00 (previously 13:30). Please confirm attendance.',
        time: timeStr,
        isCleared: false,
      };
    }

    onAddNotification(mock);
  };

  const appMeta = {
    mail: { label: 'Mail', color: 'bg-blue-500' },
    messages: { label: 'Messages', color: 'bg-emerald-500' },
    outlook: { label: 'Outlook', color: 'bg-indigo-600' },
    calendar: { label: 'Calendar', color: 'bg-red-500' },
    phone: { label: 'Phone', color: 'bg-emerald-500' },
    system: { label: 'System', color: 'bg-gray-600' },
  };

  return (
    <div className="h-full flex flex-col bg-white/60 backdrop-blur-xl text-slate-900 relative font-sans">
      {/* Header */}
      <div className="px-4 pt-6 pb-3 border-b border-slate-200/30 bg-white/30 backdrop-blur-sm flex-shrink-0">
        <div className="flex justify-between items-center">
          <button onClick={onClose} className="flex items-center text-indigo-600 font-semibold text-sm">
            <ArrowLeft className="w-5 h-5 mr-1" />
            Home
          </button>
          <h1 className="text-base font-extrabold text-slate-950">Notifications</h1>
          {activeNotifications.length > 0 ? (
            <button onClick={onClearAll} className="text-xs text-red-500 font-bold hover:opacity-85">
              Clear All
            </button>
          ) : (
            <div className="w-10" />
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto min-h-0 p-4 space-y-5 bg-transparent">
        {/* Quick Simulator Sandbox */}
        <div className="bg-white/40 backdrop-blur-sm rounded-2xl border border-white/20 p-4 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-indigo-500" />
            <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Quick Simulation Sandbox</h2>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
            <button
              onClick={() => handleQuickSimulate('imessage_alert')}
              className="bg-emerald-500/10 text-emerald-700 border border-emerald-500/15 py-2.5 px-3 rounded-xl hover:bg-emerald-500/20 active:scale-95 transition-all text-left"
            >
              💬 iMessage Text
            </button>
            <button
              onClick={onTriggerMockCall}
              className="bg-rose-500/10 text-rose-700 border border-rose-500/15 py-2.5 px-3 rounded-xl hover:bg-rose-500/20 active:scale-95 transition-all text-left"
            >
              📞 Ringing Incoming Call
            </button>
            <button
              onClick={() => handleQuickSimulate('work_outlook')}
              className="bg-indigo-500/10 text-indigo-700 border border-indigo-500/15 py-2.5 px-3 rounded-xl hover:bg-indigo-500/20 active:scale-95 transition-all text-left"
            >
              📧 Outlook Work Mail
            </button>
            <button
              onClick={() => handleQuickSimulate('personal_mail')}
              className="bg-blue-500/10 text-blue-700 border border-blue-500/15 py-2.5 px-3 rounded-xl hover:bg-blue-500/20 active:scale-95 transition-all text-left"
            >
              📬 Apple Mail Update
            </button>
          </div>
        </div>

        {/* Custom Injector Form */}
        <div className="bg-white/40 backdrop-blur-sm rounded-2xl border border-white/20 p-4 shadow-sm">
          <h2 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider mb-3">
            Custom Notification Injector
          </h2>

          <form onSubmit={handleInject} className="space-y-3.5 text-xs font-normal">
            <div className="grid grid-cols-3 items-center gap-2">
              <span className="text-slate-500 font-bold">Target App</span>
              <select
                value={appType}
                onChange={(e) => setAppType(e.target.value as any)}
                className="col-span-2 bg-white/45 border border-white/35 rounded-lg py-1.5 px-2.5 text-slate-800 font-medium focus:outline-none"
              >
                <option value="messages">iMessage (Messages)</option>
                <option value="mail">Apple Mail</option>
                <option value="outlook">Outlook Work</option>
                <option value="calendar">Calendar Sync</option>
                <option value="phone">Phone alert</option>
                <option value="system">System update</option>
              </select>
            </div>

            <div className="grid grid-cols-3 items-center gap-2">
              <span className="text-slate-500 font-bold">Title (Sender)</span>
              <input
                type="text"
                required
                placeholder="Sarah Jenkins"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="col-span-2 bg-white/45 border border-white/35 rounded-lg py-1.5 px-2.5 text-slate-800 placeholder-slate-400 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-3 items-start gap-2">
              <span className="text-slate-500 font-bold pt-1">Body Text</span>
              <textarea
                required
                placeholder="Where are you? Lunch starts soon!"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="col-span-2 bg-white/45 border border-white/35 rounded-lg py-1.5 px-2.5 h-16 text-slate-800 placeholder-slate-400 focus:outline-none resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-650 hover:bg-indigo-700 text-white py-2 rounded-xl font-bold flex items-center justify-center gap-1.5 shadow-md active:scale-98 transition-transform"
            >
              <PlusCircle className="w-4 h-4" />
              Inject Notification
            </button>
          </form>
        </div>

        {/* Current Active Pile */}
        <div className="space-y-2.5 bg-transparent">
          <h2 className="text-xs font-extrabold text-slate-500 uppercase tracking-wider px-1">
            Active Alerts Pile ({activeNotifications.length})
          </h2>

          {activeNotifications.length === 0 ? (
            <div className="bg-white/30 backdrop-blur-sm rounded-2xl border border-white/20 p-8 text-center text-slate-500 shadow-sm">
              <Bell className="w-10 h-10 stroke-1 mx-auto text-slate-400 mb-2" />
              <p className="text-sm font-semibold text-slate-800">Zero Active Notifications</p>
              <p className="text-xs text-slate-500 mt-1">Excellent job! Your workspace is clear.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {activeNotifications.map((n) => (
                <div
                  key={n.id}
                  className="bg-white/45 backdrop-blur-sm rounded-2xl border border-white/20 p-4 shadow-sm hover:shadow-md transition-all flex items-start gap-3 relative group"
                >
                  {/* Bullet color bar by application */}
                  <div className={`w-1 h-10 rounded-full flex-shrink-0 ${appMeta[n.app].color}`} />

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-0.5">
                      <span className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500">
                        {appMeta[n.app].label}
                      </span>
                      <span className="text-[10px] text-slate-500">{n.time}</span>
                    </div>
                    <h3 className="font-extrabold text-slate-900 text-xs truncate">{n.title}</h3>
                    <p className="text-xs text-slate-600 font-normal leading-normal mt-0.5 whitespace-pre-line">
                      {n.body}
                    </p>
                  </div>

                  <button
                    onClick={() => onClearNotification(n.id)}
                    className="text-slate-400 hover:text-red-500 transition-colors p-1"
                    title="Dismiss"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
