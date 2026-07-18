import React from 'react';
import { SystemSettings, WallpaperPreset } from '../types';
import { Wifi, WifiOff, Bluetooth, Plane, Radio, Sun, Volume2, ArrowLeft, Image } from 'lucide-react';

interface ControlCenterProps {
  settings: SystemSettings;
  onUpdateSettings: (updates: Partial<SystemSettings>) => void;
  onClose: () => void;
}

export const wallpaperColors: Record<WallpaperPreset, string> = {
  aurora: 'from-teal-900 via-indigo-950 to-emerald-950',
  sunset: 'from-amber-600 via-rose-800 to-violet-950',
  'deep-ocean': 'from-blue-950 via-slate-900 to-sky-950',
  minimalist: 'from-zinc-900 via-stone-950 to-neutral-950',
  bloom: 'from-fuchsia-950 via-rose-950 to-amber-950',
};

const presetDetails: Record<WallpaperPreset, { name: string; class: string }> = {
  aurora: { name: 'Aurora Borealis', class: 'bg-gradient-to-br from-teal-600 via-indigo-800 to-emerald-800' },
  sunset: { name: 'Pacific Sunset', class: 'bg-gradient-to-br from-amber-500 via-rose-600 to-violet-800' },
  'deep-ocean': { name: 'Deep Abyssal', class: 'bg-gradient-to-br from-blue-900 via-slate-800 to-sky-900' },
  minimalist: { name: 'Absolute Dark', class: 'bg-gradient-to-br from-zinc-800 via-stone-900 to-neutral-800' },
  bloom: { name: 'Ethereal Bloom', class: 'bg-gradient-to-br from-fuchsia-800 via-rose-800 to-amber-700' },
};

export default function ControlCenter({ settings, onUpdateSettings, onClose }: ControlCenterProps) {
  const toggleAirplaneMode = () => {
    const isAirplane = !settings.airplaneMode;
    onUpdateSettings({
      airplaneMode: isAirplane,
      wifiConnected: isAirplane ? false : settings.wifiConnected,
      cellularConnected: isAirplane ? false : settings.cellularConnected,
    });
  };

  return (
    <div className="absolute inset-x-0 top-0 bg-black/40 text-white rounded-t-3xl p-6 pb-8 z-50 backdrop-blur-3xl animate-slide-down border-b border-white/20 font-sans shadow-2xl">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <button onClick={onClose} className="flex items-center text-sm font-semibold text-slate-300 hover:text-white">
          <ArrowLeft className="w-4 h-4 mr-1.5" />
          Back
        </button>
        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Control Center</span>
        <div className="w-10" />
      </div>

      <div className="space-y-6">
        {/* Toggle Grid */}
        <div className="grid grid-cols-2 gap-4">
          {/* Connections Block */}
          <div className="bg-white/10 rounded-2xl p-3.5 grid grid-cols-2 gap-3 border border-white/10 backdrop-blur-md">
            {/* Wi-Fi */}
            <button
              onClick={() => !settings.airplaneMode && onUpdateSettings({ wifiConnected: !settings.wifiConnected })}
              disabled={settings.airplaneMode}
              className={`p-2.5 rounded-xl flex flex-col items-center justify-center transition-all ${
                settings.wifiConnected
                  ? 'bg-blue-500 text-white shadow-md'
                  : 'bg-white/10 text-slate-300 disabled:opacity-30'
              }`}
            >
              {settings.wifiConnected ? <Wifi className="w-5 h-5" /> : <WifiOff className="w-5 h-5" />}
              <span className="text-[9px] font-bold mt-1.5">Wi-Fi</span>
            </button>

            {/* Bluetooth */}
            <button
              onClick={() => onUpdateSettings({ bluetoothOn: !settings.bluetoothOn })}
              className={`p-2.5 rounded-xl flex flex-col items-center justify-center transition-all ${
                settings.bluetoothOn
                  ? 'bg-blue-500 text-white shadow-md'
                  : 'bg-white/10 text-slate-300'
              }`}
            >
              <Bluetooth className="w-5 h-5" />
              <span className="text-[9px] font-bold mt-1.5">Bluetooth</span>
            </button>

            {/* Airplane Mode */}
            <button
              onClick={toggleAirplaneMode}
              className={`p-2.5 rounded-xl flex flex-col items-center justify-center transition-all ${
                settings.airplaneMode
                  ? 'bg-amber-500 text-white shadow-md'
                  : 'bg-white/10 text-slate-300'
              }`}
            >
              <Plane className="w-5 h-5" />
              <span className="text-[9px] font-bold mt-1.5">Airplane</span>
            </button>

            {/* Cellular */}
            <button
              onClick={() => !settings.airplaneMode && onUpdateSettings({ cellularConnected: !settings.cellularConnected })}
              disabled={settings.airplaneMode}
              className={`p-2.5 rounded-xl flex flex-col items-center justify-center transition-all ${
                settings.cellularConnected
                  ? 'bg-emerald-500 text-white shadow-md'
                  : 'bg-white/10 text-slate-300 disabled:opacity-30'
              }`}
            >
              <Radio className="w-5 h-5" />
              <span className="text-[9px] font-bold mt-1.5">Cellular</span>
            </button>
          </div>

          {/* Quick Info Block */}
          <div className="bg-white/10 rounded-2xl p-4 border border-white/10 backdrop-blur-md flex flex-col justify-between text-xs font-semibold">
            <div>
              <p className="text-slate-400 text-[10px] uppercase font-bold mb-1">Battery State</p>
              <p className="text-xl font-black text-white">
                {settings.batteryLevel}% <span className="text-xs text-emerald-400">{settings.isCharging ? '⚡' : ''}</span>
              </p>
            </div>
            <div>
              <p className="text-slate-400 text-[10px] uppercase font-bold mb-1">Signal Quality</p>
              <p className="text-white">
                {settings.airplaneMode ? 'Airplane Active' : settings.cellularConnected ? '5G LTE Active' : 'No Connection'}
              </p>
            </div>
          </div>
        </div>

        {/* Sliders Area */}
        <div className="bg-white/10 rounded-2xl p-4 border border-white/10 backdrop-blur-md space-y-4">
          {/* Brightness */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-bold text-slate-300">
              <span className="flex items-center gap-1.5">
                <Sun className="w-4 h-4 text-amber-400" />
                Brightness
              </span>
              <span>{settings.brightness}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={settings.brightness}
              onChange={(e) => onUpdateSettings({ brightness: parseInt(e.target.value) })}
              className="w-full accent-amber-400 h-1.5 bg-white/10 rounded-lg cursor-pointer"
            />
          </div>

          {/* Volume */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-bold text-slate-300">
              <span className="flex items-center gap-1.5">
                <Volume2 className="w-4 h-4 text-blue-400" />
                Volume
              </span>
              <span>{settings.volume}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={settings.volume}
              onChange={(e) => onUpdateSettings({ volume: parseInt(e.target.value) })}
              className="w-full accent-blue-400 h-1.5 bg-white/10 rounded-lg cursor-pointer"
            />
          </div>
        </div>

        {/* Wallpapers Presets */}
        <div className="space-y-3">
          <p className="text-slate-400 text-[10px] uppercase font-extrabold tracking-wider flex items-center gap-1">
            <Image className="w-3.5 h-3.5 text-indigo-400" />
            Home Screen Wallpaper Presets
          </p>

          <div className="grid grid-cols-5 gap-2.5">
            {(Object.keys(presetDetails) as WallpaperPreset[]).map((preset) => {
              const details = presetDetails[preset];
              const isSelected = settings.wallpaper === preset;

              return (
                <button
                  key={preset}
                  onClick={() => onUpdateSettings({ wallpaper: preset })}
                  className={`relative flex flex-col items-center focus:outline-none ${
                    isSelected ? 'ring-2 ring-indigo-400 ring-offset-2 ring-offset-slate-950 rounded-xl' : ''
                  }`}
                  title={details.name}
                >
                  <div className={`w-full aspect-[2/3] rounded-lg ${details.class} border border-white/10 shadow-sm`} />
                  <span className="text-[8px] font-bold text-slate-400 mt-1 truncate max-w-full">
                    {preset === 'deep-ocean' ? 'Abyssal' : preset === 'minimalist' ? 'Dark' : preset}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
