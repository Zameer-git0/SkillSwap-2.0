"use client";

import { useEffect, useState, useRef, useCallback, Suspense } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { 
  Send, 
  ArrowLeft, 
  Search, 
  MessageCircle, 
  CheckCheck,
  MoreVertical,
  BadgeCheck
} from 'lucide-react';
import Avatar from "@/components/ui/Avatar";
import Input from "@/components/ui/Input";
import { formatTime } from "@/lib/formatTime";
import { cache } from "@/lib/cache";
import { useToast } from "@/components/ui/Toast";

// Custom hook for debouncing
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

// Deterministic Mock Helpers
const getHash = (id) => {
  if (!id) return 0;
  return String(id).split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
};

function MessagesLayout() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeMatchId = searchParams.get("matchId");

  // Inbox State
  const [matches, setMatches] = useState(cache.matches || []);
  const [loadingInbox, setLoadingInbox] = useState(!cache.matches);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearch = useDebounce(searchQuery, 250);

  // Chat State
  const [messages, setMessages] = useState([]);
  const [loadingChat, setLoadingChat] = useState(false);
  const [text, setText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  
  // Session Modal State
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [sessionDate, setSessionDate] = useState("");
  const [sessionTime, setSessionTime] = useState("");
  const [sessionDuration, setSessionDuration] = useState("60");
  const [requestSent, setRequestSent] = useState(false);
  const { showToast } = useToast();
  
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const textareaRef = useRef(null);

  // Unread Badges from notifications
  const [unreadMap, setUnreadMap] = useState({});

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  // Load Inbox
  useEffect(() => {
    if (status === "authenticated") {
      if (!cache.matches) {
        fetch("/api/match")
          .then(res => res.json())
          .then(data => {
            if (Array.isArray(data)) {
              cache.matches = data;
              setMatches(data);
            }
            setLoadingInbox(false);
          })
          .catch(() => setLoadingInbox(false));
      } else {
        setMatches(cache.matches);
        setLoadingInbox(false);
      }

      // Calculate unread map
      if (cache.notifications) {
        const unread = {};
        cache.notifications.forEach(n => {
          if (!n.read && n.type === 'message' && n.refId) {
            unread[n.refId] = (unread[n.refId] || 0) + 1;
          }
        });
        setUnreadMap(unread);
      }
    }
  }, [status]);

  // Load Chat
  useEffect(() => {
    if (activeMatchId && status === "authenticated") {
      setLoadingChat(true);
      fetch(`/api/message?matchId=${activeMatchId}`)
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            setMessages(data);
          }
          setLoadingChat(false);
          // Initial load forces scroll to bottom
          setTimeout(() => {
            if (messagesEndRef.current) {
              messagesEndRef.current.scrollIntoView({ behavior: "auto" });
            }
          }, 50);
        })
        .catch(() => setLoadingChat(false));
        
      // Mark as read locally
      setUnreadMap(prev => {
        const newMap = { ...prev };
        delete newMap[activeMatchId];
        return newMap;
      });
    }
  }, [activeMatchId, status]);

  // Filter Matches
  const filteredMatches = matches.filter(m => {
    if (!debouncedSearch) return true;
    return m.name?.toLowerCase().includes(debouncedSearch.toLowerCase());
  });

  // Handle Scroll Auto-positioning
  const scrollToBottomIfNear = useCallback(() => {
    const container = messagesContainerRef.current;
    if (!container) return;

    // Check if user is within 100px of bottom
    const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight <= 100;
    
    if (isNearBottom && messagesEndRef.current) {
      setTimeout(() => {
        messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
      }, 50);
    }
  }, []);

  // Textarea Auto-resize
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [text]);

  // Send Message
  const handleSend = async (e) => {
    if (e) e.preventDefault();
    const trimmedText = text.trim();
    if (!trimmedText || !activeMatchId) return;

    // We force scroll to bottom on own send
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }

    try {
      const res = await fetch("/api/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ matchId: activeMatchId, text: trimmedText })
      });
      const data = await res.json();
      
      if (res.ok) {
        setMessages(prev => [...prev, data]);
        setText("");
        
        if (textareaRef.current) {
          textareaRef.current.style.height = "auto";
        }

        setTimeout(() => {
          messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 50);

        // Simulate typing indicator from other person
        setIsTyping(true);
        setTimeout(() => {
          setIsTyping(false);
        }, 2000);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const requestSession = async () => {
    try {
      const res = await fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ matchId: activeMatchId, date: sessionDate, time: sessionTime, duration: Number(sessionDuration) })
      });
      const data = await res.json();
      if (res.ok) {
        setShowSessionModal(false);
        setRequestSent(true);
        showToast("Session request sent successfully ✅", "success");
      } else {
        setShowSessionModal(false);
        showToast(`Error: ${data.error || "Failed request"}`, "error");
      }
    } catch(err) {
      console.error(err);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const activeMatch = matches.find(m => m.matchId === activeMatchId);

  if (status === "loading" || status === "unauthenticated") {
    return (
      <div className="h-[80vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-4 border-slate-200 border-t-blue-600 animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="h-[80vh] max-h-[800px] bg-white rounded-3xl shadow-soft border border-slate-100 flex overflow-hidden relative">
      

      {showSessionModal && (
        <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
           <div className="bg-white rounded-3xl shadow-xl w-full max-w-sm p-6 border border-slate-100 animate-in zoom-in-95">
             <h3 className="text-xl font-black text-slate-900 mb-4 tracking-tight">Book Session</h3>
             <div className="space-y-4">
               <div>
                 <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-1.5">Date</label>
                 <input type="date" value={sessionDate} onChange={(e) => setSessionDate(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 font-medium" />
               </div>
               <div>
                 <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-1.5">Time</label>
                 <input type="time" value={sessionTime} onChange={(e) => setSessionTime(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 font-medium" />
               </div>
               <div>
                 <label className="block text-xs font-bold uppercase tracking-widest text-slate-400 mb-1.5">Duration</label>
                 <select value={sessionDuration} onChange={(e) => setSessionDuration(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 font-medium appearance-none">
                   <option value="30">30 mins</option>
                   <option value="60">1 hour</option>
                   <option value="120">2 hours</option>
                 </select>
               </div>
             </div>
             <div className="mt-6 flex flex-col sm:flex-row justify-end gap-3">
                <button onClick={() => setShowSessionModal(false)} className="px-5 py-2.5 text-slate-500 hover:bg-slate-50 rounded-xl font-bold transition-colors w-full sm:w-auto">Cancel</button>
                <button onClick={requestSession} disabled={!sessionDate || !sessionTime} className="bg-blue-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 transition-colors shadow-sm w-full sm:w-auto">Confirm</button>
             </div>
           </div>
        </div>
      )}

      {/* LEFT PANE: INBOX */}
      <div className={`w-full lg:w-[350px] xl:w-[400px] flex-shrink-0 flex flex-col border-r border-slate-100 bg-slate-50/50 ${activeMatchId ? 'hidden lg:flex' : 'flex'}`}>
        <div className="p-4 sm:p-6 pb-4 bg-white border-b border-slate-100 z-10">
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mb-4">Messages</h1>
          <Input 
            placeholder="Search conversations..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            icon={<Search size={16} />}
            containerClassName="mb-0"
            className="bg-slate-50 border-slate-200 shadow-sm"
          />
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-hide divide-y divide-slate-100/50">
          {loadingInbox ? (
            Array(5).fill(0).map((_, i) => (
              <div key={i} className="p-4 flex gap-4 animate-pulse">
                <div className="w-14 h-14 rounded-2xl bg-slate-200 shrink-0" />
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-4 bg-slate-200 rounded w-1/2" />
                  <div className="h-3 bg-slate-100 rounded w-3/4" />
                </div>
              </div>
            ))
          ) : filteredMatches.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-slate-500 font-medium">No conversations found.</p>
            </div>
          ) : (
            filteredMatches.map(m => {
              const hash = getHash(m.id || m._id);
              const isOnline = hash % 3 === 0;
              const unreadCount = unreadMap[m.matchId] || 0;
              const isActive = m.matchId === activeMatchId;

              return (
                <Link 
                  key={m.matchId}
                  href={`/messages?matchId=${m.matchId}`}
                  className={`p-4 flex items-center gap-4 transition-colors cursor-pointer relative overflow-hidden ${
                    isActive ? 'bg-blue-50/50 border-l-4 border-l-blue-600' : 'hover:bg-white border-l-4 border-l-transparent'
                  }`}
                >
                  <div className="relative">
                    <Avatar src={m.image} name={m.name} size="md" className="ring-2 ring-white shadow-sm" />
                    {isOnline && (
                      <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 border-2 border-white rounded-full"></div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-0.5">
                      <h3 className="font-bold text-slate-900 truncate flex items-center gap-1">
                        {m.name}
                        {m.emailVerified && <BadgeCheck size={14} className="text-blue-500" />}
                      </h3>
                      <span className="text-[10px] font-bold text-slate-400 shrink-0">
                        {/* Simulating last message time for visual */}
                        {hash % 12 + 1}h
                      </span>
                    </div>
                    <p className={`text-sm truncate ${unreadCount > 0 ? 'text-slate-900 font-bold' : 'text-slate-500 font-medium'}`}>
                      {unreadCount > 0 ? "New message received!" : "Tap to view conversation"}
                    </p>
                  </div>
                  {unreadCount > 0 && (
                    <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px] font-black shrink-0">
                      {unreadCount}
                    </div>
                  )}
                </Link>
              );
            })
          )}
        </div>
      </div>

      {/* RIGHT PANE: ACTIVE CHAT */}
      <div className={`flex-1 flex flex-col bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-slate-50 relative ${!activeMatchId ? 'hidden lg:flex' : 'flex'}`}>
        {!activeMatchId ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-500">
            <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center text-blue-500 mb-6 shadow-sm border border-blue-100">
              <MessageCircle size={40} />
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-2">Your Messages</h2>
            <p className="text-slate-500 font-medium max-w-sm">Choose a conversation from the sidebar to start learning and swapping skills.</p>
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div className="h-[72px] shrink-0 bg-white/90 backdrop-blur-md border-b border-slate-100 px-4 sm:px-6 flex items-center justify-between z-10 shadow-sm">
              <div className="flex items-center gap-3">
                <Link href="/messages" className="lg:hidden p-2 -ml-2 text-slate-400 hover:text-slate-900 transition-colors rounded-xl hover:bg-slate-50">
                  <ArrowLeft size={20} />
                </Link>
                
                {activeMatch && (
                  <div 
                    onClick={() => router.push(`/profile/${activeMatch.id || activeMatch._id}`)}
                    className="flex items-center gap-3 cursor-pointer group"
                  >
                    <div className="relative">
                       <Avatar src={activeMatch.image} name={activeMatch.name} size="sm" className="group-hover:ring-2 ring-blue-100 transition-all" />
                       {getHash(activeMatch.id || activeMatch._id) % 3 === 0 && (
                         <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></div>
                       )}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 flex items-center gap-1 group-hover:text-blue-600 transition-colors">
                        {activeMatch.name}
                        {activeMatch.emailVerified && <BadgeCheck size={14} className="text-blue-500" />}
                      </h3>
                      <p className="text-xs font-medium text-slate-500">
                        {getHash(activeMatch.id || activeMatch._id) % 3 === 0 ? "Online now" : "Offline"}
                      </p>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setShowSessionModal(true)} 
                  disabled={requestSent} 
                  className="bg-blue-50 text-blue-600 px-4 py-2 text-sm rounded-xl font-bold hover:bg-blue-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {requestSent ? "Request Sent" : "Request Session"}
                </button>
                <button className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-colors">
                  <MoreVertical size={20} />
                </button>
              </div>
            </div>

            {/* Chat Messages */}
            <div 
              ref={messagesContainerRef}
              className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6"
            >
              {loadingChat ? (
                <div className="flex items-center justify-center h-full">
                  <div className="w-8 h-8 rounded-full border-4 border-slate-200 border-t-blue-600 animate-spin"></div>
                </div>
              ) : messages.length === 0 ? (
                <div className="flex items-center justify-center h-full text-center">
                  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                     <p className="text-slate-900 font-bold mb-1">Say hello!</p>
                     <p className="text-slate-500 text-sm font-medium">This is the beginning of your conversation.</p>
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((msg, idx) => {
                    const isMe = msg.senderId === session?.user?.id;
                    const showAvatar = !isMe && (idx === messages.length - 1 || messages[idx + 1]?.senderId === session?.user?.id);

                    return (
                      <div key={msg._id || idx} className={`flex ${isMe ? 'justify-end' : 'justify-start gap-2 items-end'}`}>
                        {!isMe && (
                          <div className="w-6 shrink-0 flex items-end pb-5">
                            {showAvatar && activeMatch && (
                              <Avatar src={activeMatch.image} name={activeMatch.name} size="xs" className="ring-1 ring-slate-100 shadow-sm" />
                            )}
                          </div>
                        )}
                        <div className={`max-w-[75%] sm:max-w-[65%] flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                          <div 
                            className={`px-4 sm:px-5 py-2.5 sm:py-3 shadow-sm text-[15px] font-medium leading-relaxed
                              ${isMe 
                                ? 'bg-blue-600 text-white rounded-2xl rounded-br-sm' 
                                : 'bg-white text-slate-800 rounded-2xl rounded-bl-sm border border-slate-100/50'
                              }
                            `}
                          >
                            {/* Process newlines */}
                            {msg.text.split('\n').map((line, i) => (
                              <span key={i}>
                                {line}
                                {i !== msg.text.split('\n').length - 1 && <br />}
                              </span>
                            ))}
                          </div>
                          <div className={`flex items-center gap-1 mt-1 px-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <span className="text-[10px] font-bold tracking-widest uppercase text-slate-400">
                              {formatTime(msg.createdAt)}
                            </span>
                            {isMe && <CheckCheck size={12} className="text-blue-500" />}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  
                  {isTyping && (
                    <div className="flex justify-start gap-2 items-end animate-in fade-in slide-in-from-bottom-2">
                       <div className="w-6 shrink-0 flex items-end pb-5">
                          {activeMatch && <Avatar src={activeMatch.image} name={activeMatch.name} size="xs" className="ring-1 ring-slate-100 shadow-sm" />}
                       </div>
                       <div className="bg-white px-4 py-3.5 rounded-2xl rounded-bl-sm border border-slate-100/50 shadow-sm flex items-center gap-1.5 mb-5">
                         <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                         <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                         <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                       </div>
                    </div>
                  )}
                  
                  <div ref={messagesEndRef} className="h-1" />
                </>
              )}
            </div>

            {/* Composer */}
            <div className="p-4 bg-white border-t border-slate-100 z-10 shrink-0 shadow-[0_-4px_20px_-15px_rgba(0,0,0,0.1)]">
              <div className="max-w-4xl mx-auto flex items-end gap-3 bg-slate-50 border border-slate-200 rounded-3xl p-2 pl-4 focus-within:bg-white focus-within:border-blue-300 focus-within:ring-4 focus-within:ring-blue-100/50 transition-all">
                <textarea 
                  ref={textareaRef}
                  value={text}
                  onChange={(e) => {
                    setText(e.target.value);
                    scrollToBottomIfNear();
                  }}
                  onKeyDown={onKeyDown}
                  placeholder="Type a message..." 
                  className="flex-1 max-h-[120px] bg-transparent resize-none py-3 focus:outline-none text-[15px] font-medium text-slate-800 placeholder-slate-400 scrollbar-hide"
                  rows={1}
                />
                <button 
                  onClick={handleSend}
                  disabled={!text.trim()} 
                  className="w-10 h-10 shrink-0 bg-blue-600 text-white rounded-full flex items-center justify-center hover:bg-blue-700 disabled:bg-slate-300 disabled:text-slate-500 transition-colors shadow-sm mb-0.5"
                >
                  <Send size={18} className="-translate-x-px translate-y-px" />
                </button>
              </div>
              <div className="text-center mt-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  <span className="hidden sm:inline">Press Enter to send, Shift+Enter for newline</span>
                </span>
              </div>
            </div>
          </>
        )}
      </div>

    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="h-[80vh] flex items-center justify-center"><div className="w-8 h-8 rounded-full border-4 border-slate-200 border-t-blue-600 animate-spin"></div></div>}>
      <MessagesLayout />
    </Suspense>
  );
}
