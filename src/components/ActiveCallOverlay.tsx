import React, { useState, useEffect } from 'react';
import { Phone, PhoneOff, MicOff, Volume2, Grid, User, Plus, Video } from 'lucide-react';

interface ActiveCallOverlayProps {
  contactName: string;
  phoneNumber: string;
  callType: 'incoming' | 'outgoing' | 'connected';
  onAnswer: () => void;
  onDecline: () => void;
  onEndCall: () => void;
}

export default function ActiveCallOverlay({
  contactName,
  phoneNumber,
  callType,
  onAnswer,
  onDecline,
  onEndCall,
}: ActiveCallOverlayProps) {
  const [seconds, setSeconds] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(false);

  // Call timer effect when connected
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (callType === 'connected') {
      timer = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      setSeconds(0);
    }
    return () => clearInterval(timer);
  }, [callType]);

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="absolute inset-0 bg-slate-900/95 text-white flex flex-col justify-between p-8 z-[100] backdrop-blur-xl animate-fade-in font-sans">
      {/* Top Banner */}
      <div className="text-center pt-16">
        <p className="text-xs text-slate-400 uppercase tracking-widest mb-1 font-semibold">
          {callType === 'incoming'
            ? 'Incoming Call'
            : callType === 'outgoing'
            ? 'Calling...'
            : 'iCloud Call'}
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight mb-2 text-white">
          {contactName || phoneNumber || 'Unknown Number'}
        </h1>
        <p className="text-sm text-slate-300 font-medium">
          {callType === 'connected' ? formatTime(seconds) : phoneNumber}
        </p>
      </div>

      {/* Button Grid (Connected & Outgoing) */}
      {(callType === 'connected' || callType === 'outgoing') && (
        <div className="grid grid-cols-3 gap-y-8 gap-x-6 max-w-xs mx-auto my-auto text-center">
          {/* Mute Button */}
          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={() => setIsMuted(!isMuted)}
              className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
                isMuted ? 'bg-white text-slate-900' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <MicOff className="w-6 h-6" />
            </button>
            <span className="text-xs text-slate-400 mt-2 font-medium">mute</span>
          </div>

          {/* Keypad */}
          <div className="flex flex-col items-center">
            <button
              type="button"
              className="w-14 h-14 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all"
            >
              <Grid className="w-6 h-6" />
            </button>
            <span className="text-xs text-slate-400 mt-2 font-medium">keypad</span>
          </div>

          {/* Speaker Button */}
          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={() => setIsSpeakerOn(!isSpeakerOn)}
              className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
                isSpeakerOn ? 'bg-white text-slate-900' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Volume2 className="w-6 h-6" />
            </button>
            <span className="text-xs text-slate-400 mt-2 font-medium">speaker</span>
          </div>

          {/* Add Call */}
          <div className="flex flex-col items-center">
            <button
              type="button"
              className="w-14 h-14 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center opacity-40 cursor-not-allowed"
            >
              <Plus className="w-6 h-6" />
            </button>
            <span className="text-xs text-slate-400 mt-2 opacity-40 font-medium">add call</span>
          </div>

          {/* FaceTime */}
          <div className="flex flex-col items-center">
            <button
              type="button"
              className="w-14 h-14 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center opacity-40 cursor-not-allowed"
            >
              <Video className="w-6 h-6" />
            </button>
            <span className="text-xs text-slate-400 mt-2 opacity-40 font-medium">FaceTime</span>
          </div>

          {/* Contacts */}
          <div className="flex flex-col items-center">
            <button
              type="button"
              className="w-14 h-14 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all"
            >
              <User className="w-6 h-6" />
            </button>
            <span className="text-xs text-slate-400 mt-2 font-medium">contacts</span>
          </div>
        </div>
      )}

      {/* Decline / Accept Trigger Area (Incoming Call only) */}
      {callType === 'incoming' && (
        <div className="flex justify-around items-center max-w-sm w-full mx-auto mb-16 px-4">
          {/* Decline */}
          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={onDecline}
              className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow-lg transition-all active:scale-95 animate-pulse"
            >
              <PhoneOff className="w-7 h-7" />
            </button>
            <span className="text-xs text-slate-300 mt-3 font-semibold tracking-wide">Decline</span>
          </div>

          {/* Accept */}
          <div className="flex flex-col items-center">
            <button
              type="button"
              onClick={onAnswer}
              className="w-16 h-16 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white flex items-center justify-center shadow-lg transition-all active:scale-95 animate-bounce"
            >
              <Phone className="w-7 h-7" />
            </button>
            <span className="text-xs text-slate-300 mt-3 font-semibold tracking-wide">Accept</span>
          </div>
        </div>
      )}

      {/* Red End Call Footer Button (Outgoing & Connected only) */}
      {(callType === 'connected' || callType === 'outgoing') && (
        <div className="flex flex-col items-center mb-16">
          <button
            type="button"
            onClick={onEndCall}
            className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow-lg transition-all active:scale-95"
          >
            <PhoneOff className="w-7 h-7" />
          </button>
          <span className="text-xs text-slate-300 mt-3 font-semibold tracking-wide">End Call</span>
        </div>
      )}
    </div>
  );
}
