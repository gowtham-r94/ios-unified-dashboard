import React, { useState } from 'react';
import { CalendarEvent } from '../types';
import { ArrowLeft, ChevronLeft, ChevronRight, Plus, MapPin, Clock, Calendar, Check } from 'lucide-react';

interface CalendarAppProps {
  events: CalendarEvent[];
  onAddEvent: (event: CalendarEvent) => void;
  onClose: () => void;
}

export default function CalendarApp({ events, onAddEvent, onClose }: CalendarAppProps) {
  // Current simulated calendar date
  const [selectedDate, setSelectedDate] = useState('2026-07-18');
  const [showAddForm, setShowAddForm] = useState(false);

  // Form inputs
  const [title, setTitle] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [color, setColor] = useState('bg-indigo-600');
  const [showToast, setShowToast] = useState(false);

  // Generate calendar days for July 2026 (Starts on a Wednesday)
  // July has 31 days. July 1, 2026 is a Wednesday.
  const julyDays = Array.from({ length: 31 }, (_, i) => {
    const dayNum = i + 1;
    const dateStr = `2026-07-${dayNum < 10 ? '0' : ''}${dayNum}`;
    return {
      dayNum,
      dateStr,
      dayOfWeek: ['Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue'][(i + 0) % 7],
    };
  });

  const activeEvents = events
    .filter((e) => e.date === selectedDate)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    const newEvent: CalendarEvent = {
      id: `e-${Date.now()}`,
      title,
      date: selectedDate,
      startTime,
      endTime,
      location: location || undefined,
      notes: notes || undefined,
      color,
    };

    onAddEvent(newEvent);
    setShowAddForm(false);
    setTitle('');
    setStartTime('09:00');
    setEndTime('10:00');
    setLocation('');
    setNotes('');
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const getDayName = (dateStr: string) => {
    const day = julyDays.find((d) => d.dateStr === dateStr);
    return day ? `${day.dayOfWeek}, July ${day.dayNum}` : dateStr;
  };

  const colors = [
    { class: 'bg-indigo-600', name: 'Work / Blue' },
    { class: 'bg-emerald-600', name: 'Social / Green' },
    { class: 'bg-amber-600', name: 'Gym / Yellow' },
    { class: 'bg-pink-600', name: 'Personal / Pink' },
    { class: 'bg-red-600', name: 'Urgent / Red' },
  ];

  return (
    <div className="h-full flex flex-col bg-white/60 backdrop-blur-xl text-gray-800 relative font-sans">
      {/* Toast */}
      {showToast && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-50 bg-indigo-600/95 backdrop-blur-md text-white px-4 py-2.5 rounded-full flex items-center gap-2 shadow-lg text-xs font-semibold">
          <Check className="w-4 h-4 text-emerald-400" />
          Event added to calendar
        </div>
      )}

      {/* Header */}
      {!showAddForm ? (
        <div className="px-4 pt-6 pb-2 border-b border-gray-200/30 flex-shrink-0 bg-white/30 backdrop-blur-sm">
          <div className="flex justify-between items-center mb-4">
            <button onClick={onClose} className="flex items-center text-red-600 font-semibold text-sm">
              <ArrowLeft className="w-5 h-5 mr-1" />
              Apps
            </button>
            <h1 className="text-base font-bold text-gray-950">July 2026</h1>
            <button onClick={() => setShowAddForm(true)} className="text-red-600">
              <Plus className="w-6 h-6" />
            </button>
          </div>

          {/* Horizontally scrolling Days view */}
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none snap-x">
            {julyDays.map((day) => {
              const isSelected = day.dateStr === selectedDate;
              const hasEvents = events.some((e) => e.date === day.dateStr);

              return (
                <button
                  key={day.dayNum}
                  onClick={() => setSelectedDate(day.dateStr)}
                  className={`flex flex-col items-center p-2 rounded-xl min-w-[45px] snap-center transition-all ${
                    isSelected
                      ? 'bg-red-500 text-white shadow-md font-bold'
                      : 'bg-white/20 border border-white/25 text-gray-750 hover:bg-white/40'
                  }`}
                >
                  <span className="text-[9px] uppercase tracking-wider opacity-85">{day.dayOfWeek}</span>
                  <span className="text-sm font-bold mt-0.5">{day.dayNum}</span>

                  {/* Indicator for day with events */}
                  {hasEvents && (
                    <span
                      className={`w-1 h-1 rounded-full mt-1 ${
                        isSelected ? 'bg-white' : 'bg-red-500'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Main Content Pane */}
      <div className="flex-1 overflow-y-auto min-h-0 bg-transparent">
        {showAddForm ? (
          /* Add Event Overlay Form */
          <div className="bg-white/70 backdrop-blur-md h-full flex flex-col">
            <div className="px-4 py-3 border-b border-gray-200/30 flex items-center justify-between bg-white/40 backdrop-blur-sm flex-shrink-0">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="text-red-600 font-semibold text-sm"
              >
                Cancel
              </button>
              <span className="font-bold text-gray-950 text-base">New Event</span>
              <button
                onClick={handleAddEvent}
                disabled={!title}
                className="text-red-600 font-bold disabled:opacity-45 text-sm"
              >
                Add
              </button>
            </div>

            <form onSubmit={handleAddEvent} className="p-5 space-y-4 overflow-y-auto flex-1 text-sm font-normal bg-transparent">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Title</label>
                <input
                  type="text"
                  required
                  placeholder="Design Review Meeting"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-white/45 border border-white/35 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-red-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Starts</label>
                  <input
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full bg-white/45 border border-white/35 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-red-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Ends</label>
                  <input
                    type="time"
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full bg-white/45 border border-white/35 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-red-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Location</label>
                <input
                  type="text"
                  placeholder="Oishi Sushi / Zoom Room"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-white/45 border border-white/35 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-red-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Category Color</label>
                <div className="flex gap-2 mt-1">
                  {colors.map((c) => (
                    <button
                      type="button"
                      key={c.class}
                      onClick={() => setColor(c.class)}
                      className={`w-7 h-7 rounded-full ${c.class} transition-transform ${
                        color === c.class ? 'scale-125 ring-2 ring-gray-400 ring-offset-2' : ''
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Notes</label>
                <textarea
                  placeholder="Additional event details..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full h-24 bg-white/45 border border-white/35 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-red-400 resize-none"
                />
              </div>
            </form>
          </div>
        ) : (
          /* Event list for the selected day */
          <div className="p-4 space-y-3">
            <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">
              {getDayName(selectedDate)}
            </h2>

            {activeEvents.length === 0 ? (
              <div className="bg-white/35 backdrop-blur-sm rounded-2xl p-8 text-center border border-white/20 flex flex-col items-center justify-center text-gray-500 shadow-sm">
                <Calendar className="w-10 h-10 stroke-1 text-gray-400 mb-2" />
                <p className="text-sm font-semibold text-gray-700">No Events Scheduled</p>
                <p className="text-xs text-gray-550 mt-1">Enjoy a relaxing day!</p>
              </div>
            ) : (
              activeEvents.map((e) => (
                <div
                  key={e.id}
                  className="bg-white/40 backdrop-blur-sm rounded-2xl border border-white/20 p-4 flex gap-3 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden"
                >
                  {/* Category Color Ribbon on left */}
                  <div className={`absolute left-0 top-0 bottom-0 w-2.5 ${e.color}`} />

                  {/* Event Details */}
                  <div className="flex-1 min-w-0 pl-1">
                    <h3 className="font-bold text-gray-950 text-sm truncate leading-tight">
                      {e.title}
                    </h3>

                    <div className="flex flex-col gap-1.5 mt-2.5">
                      <div className="flex items-center text-xs text-gray-600 font-medium">
                        <Clock className="w-3.5 h-3.5 mr-1.5 text-gray-400" />
                        {e.startTime} - {e.endTime}
                      </div>

                      {e.location && (
                        <div className="flex items-center text-xs text-gray-600 font-normal">
                          <MapPin className="w-3.5 h-3.5 mr-1.5 text-gray-400" />
                          {e.location}
                        </div>
                      )}
                    </div>

                    {e.notes && (
                      <p className="text-[11px] text-gray-500 mt-2 border-t border-white/20 pt-2 font-normal line-clamp-2 leading-relaxed">
                        {e.notes}
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
