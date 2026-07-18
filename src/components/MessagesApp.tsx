import React, { useState, useEffect, useRef } from 'react';
import { MessageThread, ChatMessage } from '../types';
import { ArrowLeft, Plus, Search, Send, User } from 'lucide-react';

interface MessagesAppProps {
  threads: MessageThread[];
  onSendMessage: (threadId: string, message: ChatMessage) => void;
  onAddThread: (thread: MessageThread) => void;
  onMarkRead: (threadId: string) => void;
  onTriggerIncomingNotification: (title: string, body: string, app: 'messages') => void;
  onClose: () => void;
}

export default function MessagesApp({
  threads,
  onSendMessage,
  onAddThread,
  onMarkRead,
  onTriggerIncomingNotification,
  onClose,
}: MessagesAppProps) {
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [typedText, setTypedText] = useState('');
  const [isComposing, setIsComposing] = useState(false);
  const [newContactName, setNewContactName] = useState('');

  // Typing simulator state
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const activeThread = threads.find((t) => t.id === activeThreadId);

  // Auto scroll to chat end
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.messages, isTyping]);

  const handleSelectThread = (threadId: string) => {
    setActiveThreadId(threadId);
    onMarkRead(threadId);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedText.trim() || !activeThreadId) return;

    const messageText = typedText.trim();
    const myMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'me',
      text: messageText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    onSendMessage(activeThreadId, myMsg);
    setTypedText('');

    // Simulate smart witty reply
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const responses = [
        'Awesome, talk to you in a bit!',
        'No worries, take your time.',
        'Wait, really? That is incredible! 🎉',
        'Can you check the calendar to see if we are free?',
        'Sounds good. Let me know when you arrive.',
        'Perfect, see you there!',
      ];
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      const replyMsg: ChatMessage = {
        id: `msg-reply-${Date.now()}`,
        sender: 'them',
        text: randomResponse,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      onSendMessage(activeThreadId, replyMsg);

      // Trigger standard OS notification if the app is currently running but they have another active app,
      // or just trigger standard dashboard notification
      onTriggerIncomingNotification(
        activeThread?.contactName || 'New Message',
        randomResponse,
        'messages'
      );
    }, 2000);
  };

  const handleCreateChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContactName.trim()) return;

    // Check if thread exists
    const existing = threads.find((t) => t.contactName.toLowerCase() === newContactName.trim().toLowerCase());
    if (existing) {
      handleSelectThread(existing.id);
      setIsComposing(false);
      setNewContactName('');
      return;
    }

    const newThread: MessageThread = {
      id: `t-${Date.now()}`,
      contactName: newContactName.trim(),
      avatarColor: 'bg-indigo-500',
      unread: false,
      lastUpdated: 'Just now',
      messages: [
        {
          id: `msg-start-${Date.now()}`,
          sender: 'them',
          text: `Hey! Let's chat here.`,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ],
    };

    onAddThread(newThread);
    handleSelectThread(newThread.id);
    setIsComposing(false);
    setNewContactName('');
  };

  const filteredThreads = threads.filter((t) =>
    t.contactName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-full flex flex-col bg-white/60 backdrop-blur-xl text-gray-950 font-sans">
      {/* Threads list header */}
      {!activeThreadId && !isComposing && (
        <div className="px-4 pt-6 pb-2 border-b border-gray-200/30 flex-shrink-0 bg-white/30 backdrop-blur-sm">
          <div className="flex justify-between items-center mb-4">
            <button onClick={onClose} className="flex items-center text-blue-600 font-medium">
              <ArrowLeft className="w-5 h-5 mr-1" />
              Apps
            </button>
            <h1 className="text-lg font-bold text-gray-950">Messages</h1>
            <button onClick={() => setIsComposing(true)} className="text-blue-600">
              <Plus className="w-6 h-6" />
            </button>
          </div>

          <div className="relative bg-black/5 rounded-lg flex items-center px-3 py-2 text-gray-600">
            <Search className="w-4 h-4 mr-2" />
            <input
              type="text"
              placeholder="Search conversations"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none outline-none text-sm w-full text-gray-900 placeholder-gray-500"
            />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto min-h-0 bg-transparent">
        {activeThreadId && activeThread ? (
          /* Conversation screen */
          <div className="flex flex-col h-full bg-transparent">
            {/* Thread Header */}
            <div className="px-4 py-3 border-b border-gray-200/30 flex items-center bg-white/40 backdrop-blur-sm flex-shrink-0">
              <button
                onClick={() => setActiveThreadId(null)}
                className="flex items-center text-blue-600 font-medium mr-3"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <div className="flex items-center gap-2">
                <div
                  className={`w-9 h-9 rounded-full ${activeThread.avatarColor} text-white flex items-center justify-center font-bold text-sm shadow-sm`}
                >
                  {activeThread.contactName.charAt(0)}
                </div>
                <div>
                  <h2 className="font-bold text-gray-950 text-sm">{activeThread.contactName}</h2>
                  <p className="text-[10px] text-gray-500 font-normal">iMessage</p>
                </div>
              </div>
            </div>

            {/* Bubble list */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-transparent">
              <div className="text-center text-[10px] text-gray-500 my-2 font-normal">
                iMessage • Today
              </div>

              {activeThread.messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.sender === 'me' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm leading-snug font-normal shadow-xs ${
                      m.sender === 'me'
                        ? 'bg-blue-500 text-white rounded-br-none'
                        : 'bg-white/45 backdrop-blur-sm border border-white/20 text-gray-900 rounded-bl-none'
                    }`}
                  >
                    <p>{m.text}</p>
                    <span
                      className={`text-[9px] mt-1 block text-right ${
                        m.sender === 'me' ? 'text-blue-100' : 'text-gray-500'
                      }`}
                    >
                      {m.time}
                    </span>
                  </div>
                </div>
              ))}

              {/* Typing simulation bubble */}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white/45 backdrop-blur-sm border border-white/20 rounded-2xl px-4 py-3 rounded-bl-none flex items-center gap-1.5 shadow-xs">
                    <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce duration-300" />
                    <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce delay-75 duration-300" />
                    <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce delay-150 duration-300" />
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Input Footer */}
            <form onSubmit={handleSend} className="p-3 border-t border-gray-200/30 bg-white/30 backdrop-blur-sm flex items-center gap-2 flex-shrink-0">
              <input
                type="text"
                placeholder="iMessage"
                value={typedText}
                onChange={(e) => setTypedText(e.target.value)}
                className="flex-1 bg-white/45 border border-white/35 rounded-full px-4 py-2 text-sm outline-none text-gray-900 focus:border-blue-500"
              />
              <button
                type="submit"
                disabled={!typedText.trim()}
                className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center disabled:opacity-30 flex-shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        ) : isComposing ? (
          /* Compose new thread screen */
          <div className="flex flex-col h-full bg-white/70 backdrop-blur-md p-4">
            <div className="flex justify-between items-center pb-4 border-b border-gray-200/30 mb-4 bg-transparent">
              <button onClick={() => setIsComposing(false)} className="text-blue-600 font-medium text-sm">
                Cancel
              </button>
              <h2 className="font-bold text-gray-950 text-base">New Message</h2>
              <div className="w-10" />
            </div>

            <form onSubmit={handleCreateChat} className="space-y-4 bg-transparent">
              <div className="flex items-center border-b border-gray-200/30 py-2">
                <span className="text-sm text-gray-500 w-16">To:</span>
                <input
                  type="text"
                  required
                  placeholder="Contact Name"
                  value={newContactName}
                  onChange={(e) => setNewContactName(e.target.value)}
                  className="flex-1 outline-none text-sm text-gray-950 bg-transparent"
                />
              </div>

              <button
                type="submit"
                disabled={!newContactName.trim()}
                className="w-full bg-blue-500 text-white py-3 rounded-xl font-bold text-sm shadow-md hover:bg-blue-600 transition-colors disabled:opacity-50"
              >
                Start Conversation
              </button>
            </form>
          </div>
        ) : (
          /* Thread selection grid */
          <div className="divide-y divide-gray-200/30 bg-transparent">
            {filteredThreads.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                <User className="w-12 h-12 stroke-1 mb-2" />
                <p className="text-sm font-medium">No Conversations Found</p>
              </div>
            ) : (
              filteredThreads.map((t) => {
                const lastMsg = t.messages[t.messages.length - 1];
                return (
                  <div
                    key={t.id}
                    onClick={() => handleSelectThread(t.id)}
                    className="p-4 flex items-center gap-3 hover:bg-black/5 cursor-pointer transition-colors relative bg-transparent"
                  >
                    {/* Unread indicator */}
                    <div className="w-2 flex-shrink-0 flex items-center justify-center">
                      {t.unread && <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />}
                    </div>

                    {/* Avatar */}
                    <div
                      className={`w-11 h-11 rounded-full ${t.avatarColor} text-white flex items-center justify-center font-bold text-base flex-shrink-0 shadow-sm border border-white/10`}
                    >
                      {t.contactName.charAt(0)}
                    </div>

                    {/* Thread details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline">
                        <h3 className="font-bold text-sm text-gray-950 truncate">
                          {t.contactName}
                        </h3>
                        <span className="text-xs text-gray-500 font-normal">{t.lastUpdated}</span>
                      </div>
                      <p className="text-xs text-gray-500 truncate mt-0.5 leading-snug font-normal">
                        {lastMsg ? lastMsg.text : 'Start chatting...'}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
