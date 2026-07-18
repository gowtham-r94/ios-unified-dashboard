export interface Email {
  id: string;
  sender: string;
  emailAddress: string;
  subject: string;
  preview: string;
  body: string;
  time: string;
  date: string;
  unread: boolean;
  isFlagged: boolean;
  appType: 'mail' | 'outlook';
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  text: string;
  time: string;
}

export interface MessageThread {
  id: string;
  contactName: string;
  avatarColor: string;
  messages: ChatMessage[];
  unread: boolean;
  lastUpdated: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  location?: string;
  notes?: string;
  color: string; // Tailwind bg- class
}

export interface CallLog {
  id: string;
  name: string;
  phoneNumber: string;
  time: string;
  type: 'incoming' | 'outgoing' | 'missed';
  duration?: string;
}

export interface iOSNotification {
  id: string;
  app: 'mail' | 'messages' | 'outlook' | 'calendar' | 'phone' | 'system';
  title: string;
  body: string;
  time: string;
  isCleared: boolean;
}

export type WallpaperPreset = 'aurora' | 'sunset' | 'deep-ocean' | 'minimalist' | 'bloom';

export interface SystemSettings {
  airplaneMode: boolean;
  wifiConnected: boolean;
  cellularConnected: boolean;
  bluetoothOn: boolean;
  brightness: number; // 0-100
  volume: number; // 0-100
  batteryLevel: number;
  isCharging: boolean;
  wallpaper: WallpaperPreset;
  activeApp: 'home' | 'mail' | 'messages' | 'outlook' | 'calendar' | 'phone' | 'notifications' | 'lockscreen';
}
