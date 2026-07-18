import React, { useState, useEffect } from 'react';
import { Email, MessageThread, CalendarEvent, CallLog, iOSNotification, SystemSettings, WallpaperPreset, ChatMessage } from './types';
import {
  initialEmails,
  initialOutlookEmails,
  initialMessageThreads,
  initialCalendarEvents,
  initialCallLogs,
  initialNotifications,
} from './utils/mockData';

// App imports
import MailApp from './components/MailApp';
import MessagesApp from './components/MessagesApp';
import OutlookApp from './components/OutlookApp';
import CalendarApp from './components/CalendarApp';
import PhoneApp from './components/PhoneApp';
import NotificationCenter from './components/NotificationCenter';
import ControlCenter, { wallpaperColors } from './components/ControlCenter';
import ActiveCallOverlay from './components/ActiveCallOverlay';

// Lucide icon imports
import {
  Mail,
  MessageSquare,
  Calendar,
  Phone,
  Bell,
  Sliders,
  Battery,
  Wifi,
  Signal,
  Lock,
  ChevronDown,
  Clock,
  Plus,
} from 'lucide-react';

export default function App() {
  // Sync page title
  useEffect(() => {
    document.title = 'iOS Unified Dashboard';
  }, []);

  // ----------------------------------------------------
  // STATE MANAGEMENT WITH LOCALSTORAGE PERSISTENCE
  // ----------------------------------------------------
  const [emails, setEmails] = useState<Email[]>(() => {
    const saved = localStorage.getItem('ios_dashboard_emails');
    return saved ? JSON.parse(saved) : [...initialEmails, ...initialOutlookEmails];
  });

  const [threads, setThreads] = useState<MessageThread[]>(() => {
    const saved = localStorage.getItem('ios_dashboard_threads');
    return saved ? JSON.parse(saved) : initialMessageThreads;
  });

  const [events, setEvents] = useState<CalendarEvent[]>(() => {
    const saved = localStorage.getItem('ios_dashboard_events');
    return saved ? JSON.parse(saved) : initialCalendarEvents;
  });

  const [callLogs, setCallLogs] = useState<CallLog[]>(() => {
    const saved = localStorage.getItem('ios_dashboard_call_logs');
    return saved ? JSON.parse(saved) : initialCallLogs;
  });

  const [notifications, setNotifications] = useState<iOSNotification[]>(() => {
    const saved = localStorage.getItem('ios_dashboard_notifications');
    return saved ? JSON.parse(saved) : initialNotifications;
  });

  const [settings, setSettings] = useState<SystemSettings>(() => {
    const saved = localStorage.getItem('ios_dashboard_settings');
    return saved
      ? JSON.parse(saved)
      : {
          airplaneMode: false,
          wifiConnected: true,
          cellularConnected: true,
          bluetoothOn: true,
          brightness: 85,
          volume: 75,
          batteryLevel: 100,
          isCharging: true,
          wallpaper: 'sunset' as WallpaperPreset,
          activeApp: 'lockscreen' as SystemSettings['activeApp'],
        };
  });

  // Current Call state
  const [activeCall, setActiveCall] = useState<{
    contactName: string;
    phoneNumber: string;
    callType: 'incoming' | 'outgoing' | 'connected';
  } | null>(null);

  // Control Center Drawer Toggle
  const [showControlCenter, setShowControlCenter] = useState(false);

  // Dynamic Current Time Clock
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Battery Drain Simulator
  useEffect(() => {
    const timer = setInterval(() => {
      setSettings((prev) => {
        let nextBattery = prev.batteryLevel;
        let isChg = prev.isCharging;

        if (isChg) {
          if (nextBattery < 100) nextBattery += 1;
          else isChg = false; // Stop charging at 100%
        } else {
          if (nextBattery > 1) nextBattery -= 1;
          else isChg = true; // Auto plug in at 1% for ease
        }

        return { ...prev, batteryLevel: nextBattery, isCharging: isChg };
      });
    }, 45000); // drain/charge slightly every 45s

    return () => clearInterval(timer);
  }, []);

  // Sync to LocalStorage on updates
  useEffect(() => {
    localStorage.setItem('ios_dashboard_emails', JSON.stringify(emails));
  }, [emails]);

  useEffect(() => {
    localStorage.setItem('ios_dashboard_threads', JSON.stringify(threads));
  }, [threads]);

  useEffect(() => {
    localStorage.setItem('ios_dashboard_events', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem('ios_dashboard_call_logs', JSON.stringify(callLogs));
  }, [callLogs]);

  useEffect(() => {
    localStorage.setItem('ios_dashboard_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('ios_dashboard_settings', JSON.stringify(settings));
  }, [settings]);

  // ----------------------------------------------------
  // CONVENIENCE CORE HANDLERS
  // ----------------------------------------------------

  // Mail/Outlook actions
  const handleAddEmail = (email: Email) => {
    setEmails((prev) => [email, ...prev]);

    // Push system notification
    const isOutlook = email.appType === 'outlook';
    handleAddNotification({
      id: `n-${Date.now()}`,
      app: email.appType,
      title: email.sender,
      body: `${isOutlook ? 'Outlook Work Mail: ' : 'Apple Mail: '}${email.subject}\n${email.preview}`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isCleared: false,
    });
  };

  const handleUpdateEmail = (id: string, updates: Partial<Email>) => {
    setEmails((prev) => prev.map((e) => (e.id === id ? { ...e, ...updates } : e)));
  };

  const handleDeleteEmail = (id: string) => {
    setEmails((prev) => prev.filter((e) => e.id !== id));
  };

  // iMessage Chat Threads
  const handleSendMessage = (threadId: string, message: ChatMessage) => {
    setThreads((prev) =>
      prev.map((t) => {
        if (t.id === threadId) {
          return {
            ...t,
            messages: [...t.messages, message],
            unread: message.sender === 'them', // Unread only if incoming
            lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          };
        }
        return t;
      })
    );
  };

  const handleAddThread = (thread: MessageThread) => {
    setThreads((prev) => [thread, ...prev]);
  };

  const handleMarkThreadRead = (threadId: string) => {
    setThreads((prev) => prev.map((t) => (t.id === threadId ? { ...t, unread: false } : t)));
  };

  // Calendar
  const handleAddEvent = (event: CalendarEvent) => {
    setEvents((prev) => [event, ...prev]);

    // Push system notification for upcoming calendar slot
    handleAddNotification({
      id: `n-${Date.now()}`,
      app: 'calendar',
      title: 'Calendar Update',
      body: `Added: ${event.title}\nSchedule: ${event.startTime} - ${event.endTime} today`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isCleared: false,
    });
  };

  // Calls
  const handleTriggerOutgoingCall = (name: string, number: string) => {
    setActiveCall({
      contactName: name,
      phoneNumber: number,
      callType: 'outgoing',
    });

    // Simulate connection after 2 seconds
    setTimeout(() => {
      setActiveCall((prev) => {
        if (prev && prev.callType === 'outgoing') {
          return { ...prev, callType: 'connected' };
        }
        return prev;
      });

      // Add to Call Logs
      const newLog: CallLog = {
        id: `c-${Date.now()}`,
        name,
        phoneNumber: number,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'outgoing',
        duration: '1m 15s',
      };
      setCallLogs((prev) => [newLog, ...prev]);
    }, 2000);
  };

  const handleTriggerIncomingCallSimulator = () => {
    // Closes any screen, opens system incoming overlay
    setActiveCall({
      contactName: 'Sarah Jenkins',
      phoneNumber: '+1 (555) 019-2834',
      callType: 'incoming',
    });
  };

  const handleAnswerCall = () => {
    setActiveCall((prev) => (prev ? { ...prev, callType: 'connected' } : null));

    // Register log as connected incoming call
    const newLog: CallLog = {
      id: `c-${Date.now()}`,
      name: activeCall?.contactName || 'Unknown Caller',
      phoneNumber: activeCall?.phoneNumber || '+1 (555) 019-2834',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'incoming',
      duration: '0m 45s',
    };
    setCallLogs((prev) => [newLog, ...prev]);
  };

  const handleDeclineCall = () => {
    // Adds a missed call log and triggers missed call notification
    const callerName = activeCall?.contactName || 'Unknown Caller';
    const callerNum = activeCall?.phoneNumber || '+1 (555) 019-2834';

    const newLog: CallLog = {
      id: `c-${Date.now()}`,
      name: callerName,
      phoneNumber: callerNum,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: 'missed',
    };
    setCallLogs((prev) => [newLog, ...prev]);

    handleAddNotification({
      id: `n-${Date.now()}`,
      app: 'phone',
      title: 'Missed Call',
      body: `from ${callerName} at ${newLog.time}`,
      time: newLog.time,
      isCleared: false,
    });

    setActiveCall(null);
  };

  const handleEndCall = () => {
    setActiveCall(null);
  };

  // Notifications
  const handleAddNotification = (notification: iOSNotification) => {
    setNotifications((prev) => [notification, ...prev]);
  };

  const handleClearNotification = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isCleared: true } : n)));
  };

  const handleClearAllNotifications = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isCleared: true })));
  };

  // Clear Call Logs
  const handleClearCallLogs = () => {
    setCallLogs([]);
  };

  // ----------------------------------------------------
  // AUXILIARY UTILS & COUNTERS
  // ----------------------------------------------------
  const unreadMailsCount = emails.filter((e) => e.appType === 'mail' && e.unread).length;
  const unreadOutlookCount = emails.filter((e) => e.appType === 'outlook' && e.unread).length;
  const unreadMessagesCount = threads.filter((t) => t.unread).length;
  const missedCallsCount = callLogs.filter((c) => c.type === 'missed').length;
  const activeAlerts = notifications.filter((n) => !n.isCleared);

  const getWallpaperClass = () => {
    return wallpaperColors[settings.wallpaper] || 'from-indigo-950 via-slate-900 to-emerald-950';
  };

  // Clock Formatting Utilities
  const formattedTime = currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const formattedDayAndMonth = currentTime.toLocaleDateString([], {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  // Get Today's next event details
  const todayStr = '2026-07-18'; // Locked in calendar timeline
  const todayEvents = events
    .filter((e) => e.date === todayStr)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  const nextEvent = todayEvents[0];

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-0 md:p-6 text-white font-sans overflow-hidden select-none">
      {/* Dynamic Brightness Overlay (using relative backdrop filter on the active device frame) */}
      <div
        className="pointer-events-none absolute inset-0 bg-black/60 z-[200] transition-opacity duration-300"
        style={{ opacity: (100 - settings.brightness) / 100 }}
      />

      {/* ----------------------------------------------------
          IPHONE PHYSICAL STYLE MOCKUP CHASSIS
         ---------------------------------------------------- */}
      <div className="relative w-full h-screen md:w-[410px] md:h-[840px] md:rounded-[50px] md:border-[12px] md:border-gray-800 md:shadow-[0_0_80px_rgba(0,0,0,0.8)] md:overflow-hidden bg-black flex flex-col transition-all">
        {/* Dynamic Wallpaper Screen Frame */}
        <div className={`flex-1 h-full flex flex-col relative bg-gradient-to-tr ${getWallpaperClass()} transition-all duration-700 overflow-hidden`}>
          {/* Animated Mesh Background Elements (Frosted Glass Theme) */}
          <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] rounded-full bg-indigo-600/30 blur-[80px] pointer-events-none" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-fuchsia-600/20 blur-[70px] pointer-events-none" />
          <div className="absolute top-[30%] right-[20%] w-[40%] h-[40%] rounded-full bg-blue-500/20 blur-[60px] pointer-events-none" />

          {/* iOS Status Bar */}
          <div className="h-11 px-6 flex justify-between items-center text-xs font-semibold select-none z-40 relative">
            <span className="text-[13px] tracking-tight text-white">{formattedTime.split(' ')[0]}</span>
            <div className="flex items-center gap-2">
              <Signal className="w-3.5 h-3.5 text-white" />
              <Wifi className="w-3.5 h-3.5 text-white" />
              <div className="flex items-center gap-1">
                <Battery className="w-4 h-4 text-white" />
                <span className="text-[10px] text-white/90">{settings.batteryLevel}%</span>
              </div>
            </div>
          </div>

          {/* ----------------------------------------------------
              STAGE 1: LOCK SCREEN VIEW
             ---------------------------------------------------- */}
          {settings.activeApp === 'lockscreen' && (
            <div className="flex-1 flex flex-col justify-between px-6 pb-12 pt-4 relative animate-fade-in">
              {/* Lock Clock Header */}
              <div className="text-center pt-8">
                <div className="flex items-center justify-center gap-1.5 text-white/70 mb-2">
                  <Lock className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-bold tracking-widest uppercase">Locked</span>
                </div>
                <h1 className="text-6xl font-black tracking-tighter text-white">{formattedTime.split(' ')[0]}</h1>
                <p className="text-sm font-semibold text-white/80 mt-1.5">{formattedDayAndMonth}</p>
              </div>

              {/* Stacked Notification Pile */}
              <div className="flex-1 my-6 overflow-y-auto min-h-0 space-y-3.5 pr-1 scrollbar-none">
                {activeAlerts.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-center text-white/40 text-xs font-normal">
                    No older notifications
                  </div>
                ) : (
                  activeAlerts.map((n) => {
                    const iconStyle =
                      n.app === 'mail'
                        ? 'bg-blue-500'
                        : n.app === 'messages'
                        ? 'bg-emerald-500'
                        : n.app === 'outlook'
                        ? 'bg-indigo-600'
                        : n.app === 'calendar'
                        ? 'bg-red-500'
                        : n.app === 'phone'
                        ? 'bg-emerald-500'
                        : 'bg-gray-600';

                    return (
                      <div
                        key={n.id}
                        onClick={() => {
                          setSettings((prev) => ({ ...prev, activeApp: n.app }));
                          handleClearNotification(n.id);
                        }}
                        className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/5 shadow-md flex items-start gap-3 cursor-pointer hover:bg-white/15 transition-all text-left"
                      >
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-white font-bold flex-shrink-0 ${iconStyle}`}>
                          {n.app === 'mail' && <Mail className="w-4 h-4" />}
                          {n.app === 'messages' && <MessageSquare className="w-4 h-4" />}
                          {n.app === 'outlook' && <Sliders className="w-4 h-4" />}
                          {n.app === 'calendar' && <Calendar className="w-4 h-4" />}
                          {n.app === 'phone' && <Phone className="w-4 h-4" />}
                          {n.app === 'system' && <Bell className="w-4 h-4" />}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-baseline mb-0.5">
                            <span className="text-[9px] font-black uppercase text-white/60 tracking-wider">
                              {n.app === 'outlook' ? 'Outlook' : n.app}
                            </span>
                            <span className="text-[9px] text-white/50">{n.time}</span>
                          </div>
                          <h4 className="font-extrabold text-white text-xs truncate">{n.title}</h4>
                          <p className="text-xs text-white/85 mt-0.5 leading-relaxed line-clamp-2 font-normal">
                            {n.body}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Slide to Unlock Action Swipe */}
              <div className="flex flex-col items-center">
                <button
                  onClick={() => setSettings((prev) => ({ ...prev, activeApp: 'home' }))}
                  className="bg-white/20 backdrop-blur-md hover:bg-white/30 border border-white/15 py-3 px-8 rounded-full text-xs font-black tracking-widest text-white shadow-lg cursor-pointer active:scale-95 transition-all animate-bounce"
                >
                  SWIPE UP TO UNLOCK
                </button>
                <div className="text-[10px] text-white/50 mt-3 flex gap-2 font-semibold">
                  <span onClick={handleTriggerIncomingCallSimulator} className="cursor-pointer hover:text-white">Simulate Call</span>
                  <span>•</span>
                  <span onClick={() => {
                    setSettings((prev) => ({ ...prev, activeApp: 'home' }));
                    setShowControlCenter(true);
                  }} className="cursor-pointer hover:text-white">Control Center</span>
                </div>
              </div>
            </div>
          )}

          {/* ----------------------------------------------------
              STAGE 2: HOME SCREEN & WIDGET DASHBOARD
             ---------------------------------------------------- */}
          {settings.activeApp === 'home' && (
            <div className="flex-1 flex flex-col justify-between px-5 pb-8 pt-2 relative overflow-y-auto scrollbar-none">
              {/* Notch Control Center trigger drawer handle */}
              <div className="absolute top-0 inset-x-0 h-4 flex justify-center cursor-pointer z-50 group" onClick={() => setShowControlCenter(true)}>
                <div className="w-16 h-1 bg-white/20 hover:bg-white/50 rounded-full transition-colors mt-1.5 flex items-center justify-center">
                  <ChevronDown className="w-3.5 h-3.5 text-white/60 -mt-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>

              {/* Widget Grid Layout */}
              <div className="space-y-4 pt-4">
                {/* Header Time and Search Widget */}
                <div className="flex justify-between items-center text-left">
                  <div>
                    <p className="text-xs font-black text-white/60 tracking-widest uppercase">Dashboard</p>
                    <h2 className="text-xl font-black text-white tracking-tight">{formattedDayAndMonth}</h2>
                  </div>
                  <button
                    onClick={() => setShowControlCenter(true)}
                    className="p-2.5 rounded-full bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/5 text-white/95 transition-transform active:scale-95 shadow-sm"
                    title="Control Center"
                  >
                    <Sliders className="w-4 h-4" />
                  </button>
                </div>

                {/* Grid container */}
                <div className="grid grid-cols-2 gap-4">
                  {/* Calendar Widget */}
                  <div
                    onClick={() => setSettings((prev) => ({ ...prev, activeApp: 'calendar' }))}
                    className="bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-[24px] p-4 shadow-xl cursor-pointer hover:scale-[1.02] hover:bg-white/15 active:scale-98 transition-all text-left relative overflow-hidden h-[155px]"
                  >
                    <div className="flex justify-between items-baseline mb-2">
                      <span className="text-xs uppercase font-extrabold tracking-wider text-red-400">Calendar</span>
                      <span className="text-xs font-bold text-white/50">18 Sat</span>
                    </div>

                    {nextEvent ? (
                      <div className="space-y-1 mt-1">
                        <p className="text-[10px] text-white/40 font-bold uppercase tracking-wider">Next Session</p>
                        <h4 className="text-xs font-black text-white line-clamp-1 leading-tight">{nextEvent.title}</h4>
                        <div className="flex items-center text-[10px] text-white/60 font-medium">
                          <Clock className="w-3 h-3 mr-1" />
                          {nextEvent.startTime} - {nextEvent.endTime}
                        </div>
                      </div>
                    ) : (
                      <div className="text-xs text-white/40 font-medium mt-4">
                        No more scheduled events for today.
                      </div>
                    )}
                    <span className="absolute bottom-3 right-3 text-[10px] text-red-400 font-bold flex items-center gap-0.5">
                      Open <Plus className="w-2.5 h-2.5" />
                    </span>
                  </div>

                  {/* iMessage Widget */}
                  <div
                    onClick={() => setSettings((prev) => ({ ...prev, activeApp: 'messages' }))}
                    className="bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-[24px] p-4 shadow-xl cursor-pointer hover:scale-[1.02] hover:bg-white/15 active:scale-98 transition-all text-left h-[155px] flex flex-col justify-between"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-[11px] uppercase font-black tracking-widest text-emerald-400">iMessage</span>
                      {unreadMessagesCount > 0 && (
                        <span className="bg-blue-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full shadow-sm">
                          {unreadMessagesCount} New
                        </span>
                      )}
                    </div>

                    <div className="my-1.5">
                      <h4 className="text-xs font-extrabold text-white">Sarah Jenkins</h4>
                      <p className="text-[11px] text-white/75 line-clamp-2 mt-0.5 font-normal leading-relaxed">
                        That new sushi spot downtown? They have great bento boxes 🍱
                      </p>
                    </div>

                    <p className="text-[9px] text-white/40 font-bold uppercase tracking-wider">Tap to Chat</p>
                  </div>

                  {/* Mail Widget (Apple Mail) */}
                  <div
                    onClick={() => setSettings((prev) => ({ ...prev, activeApp: 'mail' }))}
                    className="bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-[24px] p-4 shadow-xl cursor-pointer hover:scale-[1.02] hover:bg-white/15 active:scale-98 transition-all text-left h-[155px] flex flex-col justify-between"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] uppercase font-extrabold tracking-wider text-blue-400 flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5 text-blue-400 fill-current" />
                        Apple Mail
                      </span>
                      {unreadMailsCount > 0 && (
                        <span className="text-[10px] font-bold text-white/50">{unreadMailsCount} unread</span>
                      )}
                    </div>

                    <div className="my-1">
                      <h4 className="text-xs font-black text-white truncate">Apple Receipt</h4>
                      <p className="text-[11px] text-white/60 line-clamp-2 leading-relaxed font-normal mt-0.5">
                        Your iCloud+ 2TB storage subscription renewed successfully for $9.99.
                      </p>
                    </div>

                    <span className="text-[10px] text-blue-400 font-bold uppercase tracking-wider">Inbox</span>
                  </div>

                  {/* Microsoft Outlook Widget */}
                  <div
                    onClick={() => setSettings((prev) => ({ ...prev, activeApp: 'outlook' }))}
                    className="bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-[24px] p-4 shadow-xl cursor-pointer hover:scale-[1.02] hover:bg-white/15 active:scale-98 transition-all text-left h-[155px] flex flex-col justify-between"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] uppercase font-black tracking-widest text-sky-400">Outlook</span>
                      {unreadOutlookCount > 0 && (
                        <span className="bg-[#0078d4] text-[9px] font-black px-1.5 py-0.5 rounded-md">
                          {unreadOutlookCount} Work
                        </span>
                      )}
                    </div>

                    <div className="my-1">
                      <h4 className="text-xs font-extrabold text-white truncate">David Vance (VP)</h4>
                      <p className="text-[11px] text-white/60 line-clamp-2 leading-relaxed font-normal mt-0.5">
                        Review slide deck draft on Strategy Review next week. Feedback EOD...
                      </p>
                    </div>

                    <span className="text-[9px] text-sky-400 font-bold uppercase tracking-widest">Focused Mail</span>
                  </div>

                  {/* Phone / Call Logs Widget */}
                  <div
                    onClick={() => setSettings((prev) => ({ ...prev, activeApp: 'phone' }))}
                    className="bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-[24px] p-4 shadow-xl cursor-pointer hover:scale-[1.02] hover:bg-white/15 active:scale-98 transition-all text-left h-[155px] flex flex-col justify-between"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] uppercase font-extrabold tracking-wider text-emerald-400 flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5 text-emerald-500 fill-current" />
                        Phone Calls
                      </span>
                      {missedCallsCount > 0 && (
                        <span className="bg-red-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full">
                          {missedCallsCount} Missed
                        </span>
                      )}
                    </div>

                    <div className="my-1">
                      <h4 className="text-xs font-black text-white">Recents logs</h4>
                      <div className="space-y-1 mt-1">
                        {callLogs.slice(0, 2).map((log) => (
                          <p key={log.id} className="text-[10px] font-semibold text-white/70 truncate flex justify-between">
                            <span className={log.type === 'missed' ? 'text-red-400 font-extrabold' : ''}>{log.name}</span>
                            <span className="text-white/40 text-[9px] font-normal">{log.time}</span>
                          </p>
                        ))}
                      </div>
                    </div>

                    <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">Recents</span>
                  </div>

                  {/* Notifications Sandbox Console Widget */}
                  <div
                    onClick={() => setSettings((prev) => ({ ...prev, activeApp: 'notifications' }))}
                    className="bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-[24px] p-4 shadow-xl cursor-pointer hover:scale-[1.02] hover:bg-white/15 active:scale-98 transition-all text-left h-[155px] flex flex-col justify-between"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] uppercase font-black tracking-widest text-indigo-400">Console</span>
                      <Bell className="w-4 h-4 text-indigo-400" />
                    </div>

                    <div className="my-1.5 text-center">
                      <p className="text-2xl font-black text-white">{activeAlerts.length}</p>
                      <p className="text-[9px] text-white/50 uppercase font-extrabold mt-0.5">Active alerts in pile</p>
                    </div>

                    <span className="text-[9px] text-indigo-400 font-extrabold uppercase tracking-widest">Notification sandbox</span>
                  </div>
                </div>
              </div>

              {/* Bottom Quick Launch Dock Bar */}
              <div className="bg-white/20 backdrop-blur-xl border border-white/10 rounded-[32px] p-3.5 flex justify-around items-center mt-6 shadow-xl">
                {/* Phone icon */}
                <button
                  onClick={() => setSettings((prev) => ({ ...prev, activeApp: 'phone' }))}
                  className="relative w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-lg active:scale-90 hover:scale-105 transition-all"
                >
                  <Phone className="w-6 h-6 fill-current" />
                  {missedCallsCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white font-extrabold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-slate-900 shadow-sm animate-pulse">
                      {missedCallsCount}
                    </span>
                  )}
                </button>

                {/* iMessage icon */}
                <button
                  onClick={() => setSettings((prev) => ({ ...prev, activeApp: 'messages' }))}
                  className="relative w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-lg active:scale-90 hover:scale-105 transition-all"
                >
                  <MessageSquare className="w-6 h-6 fill-current" />
                  {unreadMessagesCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white font-extrabold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-slate-900 shadow-sm animate-pulse">
                      {unreadMessagesCount}
                    </span>
                  )}
                </button>

                {/* Mail icon */}
                <button
                  onClick={() => setSettings((prev) => ({ ...prev, activeApp: 'mail' }))}
                  className="relative w-12 h-12 rounded-2xl bg-blue-500 text-white flex items-center justify-center shadow-lg active:scale-90 hover:scale-105 transition-all"
                >
                  <Mail className="w-6 h-6" />
                  {unreadMailsCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white font-extrabold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-slate-900 shadow-sm animate-pulse">
                      {unreadMailsCount}
                    </span>
                  )}
                </button>

                {/* Outlook icon */}
                <button
                  onClick={() => setSettings((prev) => ({ ...prev, activeApp: 'outlook' }))}
                  className="relative w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg active:scale-90 hover:scale-105 transition-all"
                >
                  <Sliders className="w-6 h-6" />
                  {unreadOutlookCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white font-extrabold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-slate-900 shadow-sm animate-pulse">
                      {unreadOutlookCount}
                    </span>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* ----------------------------------------------------
              STAGE 3: ACTIVE APP VIEW (FULL SCREEN WRAPPER)
             ---------------------------------------------------- */}
          {settings.activeApp !== 'home' && settings.activeApp !== 'lockscreen' && (
            <div className="flex-1 bg-white/70 backdrop-blur-xl relative animate-fade-in flex flex-col overflow-hidden">
              {settings.activeApp === 'mail' && (
                <MailApp
                  emails={emails}
                  onAddEmail={handleAddEmail}
                  onUpdateEmail={handleUpdateEmail}
                  onDeleteEmail={handleDeleteEmail}
                  onClose={() => setSettings((prev) => ({ ...prev, activeApp: 'home' }))}
                />
              )}

              {settings.activeApp === 'messages' && (
                <MessagesApp
                  threads={threads}
                  onSendMessage={handleSendMessage}
                  onAddThread={handleAddThread}
                  onMarkRead={handleMarkThreadRead}
                  onTriggerIncomingNotification={(title, body, app) => {
                    handleAddNotification({
                      id: `n-${Date.now()}`,
                      app,
                      title,
                      body,
                      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                      isCleared: false,
                    });
                  }}
                  onClose={() => setSettings((prev) => ({ ...prev, activeApp: 'home' }))}
                />
              )}

              {settings.activeApp === 'outlook' && (
                <OutlookApp
                  emails={emails}
                  onAddEmail={handleAddEmail}
                  onUpdateEmail={handleUpdateEmail}
                  onDeleteEmail={handleDeleteEmail}
                  onClose={() => setSettings((prev) => ({ ...prev, activeApp: 'home' }))}
                />
              )}

              {settings.activeApp === 'calendar' && (
                <CalendarApp
                  events={events}
                  onAddEvent={handleAddEvent}
                  onClose={() => setSettings((prev) => ({ ...prev, activeApp: 'home' }))}
                />
              )}

              {settings.activeApp === 'phone' && (
                <PhoneApp
                  callLogs={callLogs}
                  onTriggerCall={handleTriggerOutgoingCall}
                  onClearLogs={handleClearCallLogs}
                  onClose={() => setSettings((prev) => ({ ...prev, activeApp: 'home' }))}
                />
              )}

              {settings.activeApp === 'notifications' && (
                <NotificationCenter
                  notifications={notifications}
                  onAddNotification={handleAddNotification}
                  onClearNotification={handleClearNotification}
                  onClearAll={handleClearAllNotifications}
                  onTriggerMockCall={handleTriggerIncomingCallSimulator}
                  onClose={() => setSettings((prev) => ({ ...prev, activeApp: 'home' }))}
                />
              )}
            </div>
          )}

          {/* ----------------------------------------------------
              STAGE 4: OVERLAYS (CONTROL CENTER, ACTIVE CALL)
             ---------------------------------------------------- */}

          {/* Control Center Slider Drawer Overlay */}
          {showControlCenter && (
            <div className="absolute inset-0 bg-black/40 z-[90]" onClick={() => setShowControlCenter(false)}>
              <ControlCenter
                settings={settings}
                onUpdateSettings={(updates) => setSettings((prev) => ({ ...prev, ...updates }))}
                onClose={() => setShowControlCenter(false)}
              />
            </div>
          )}

          {/* Full Screen Cinematic Calling Overlay */}
          {activeCall && (
            <ActiveCallOverlay
              contactName={activeCall.contactName}
              phoneNumber={activeCall.phoneNumber}
              callType={activeCall.callType}
              onAnswer={handleAnswerCall}
              onDecline={handleDeclineCall}
              onEndCall={handleEndCall}
            />
          )}

          {/* iOS Standard Bottom Swipe Home Navigation Bar */}
          {settings.activeApp !== 'lockscreen' && (
            <div className="h-6 flex items-center justify-center flex-shrink-0 z-40 relative bg-transparent pb-1">
              <button
                onClick={() => setSettings((prev) => ({ ...prev, activeApp: 'home' }))}
                className="w-32 h-1.5 bg-white/40 hover:bg-white/80 rounded-full cursor-pointer transition-colors active:scale-95"
                title="Go Home"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
