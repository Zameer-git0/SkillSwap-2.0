"use client";

import { useEffect, useState, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Calendar, Clock, Check, X, BookOpen, Users, Zap } from 'lucide-react';
import Link from "next/link";
import EmptyState from "@/components/ui/EmptyState";
import { cache } from "@/lib/cache";
import { useToast } from "@/components/ui/Toast";

// ── Helpers ──────────────────────────────────────────────────────────
function formatTime(timeStr) {
  if (!timeStr) return "N/A";
  const [h, m] = timeStr.split(':');
  let hour = parseInt(h, 10);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  hour = hour % 12 || 12;
  return `${hour}:${m} ${ampm}`;
}

function formatDuration(mins) {
  if (!mins) return "N/A";
  if (mins === 60) return "1 hour";
  if (mins === 120) return "2 hours";
  return `${mins} mins`;
}

function formatDate(dateStr) {
  if (!dateStr) return "N/A";
  return new Date(dateStr).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
}

function isToday(dateStr) {
  const d = new Date(dateStr);
  const now = new Date();
  return d.toDateString() === now.toDateString();
}

function isTomorrow(dateStr) {
  const d = new Date(dateStr);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return d.toDateString() === tomorrow.toDateString();
}

function isThisWeek(dateStr) {
  const d = new Date(dateStr);
  const now = new Date();
  const weekEnd = new Date(now);
  weekEnd.setDate(now.getDate() + 7);
  return d > now && d <= weekEnd;
}

// ── Status Badge ─────────────────────────────────────────────────────
function StatusBadge({ status, isRequester, isRejectedByMe }) {
  const map = {
    pending:   { label: "Pending",   classes: "bg-amber-50 text-amber-600 border border-amber-200" },
    accepted:  { label: "Upcoming",  classes: "bg-blue-50 text-blue-600 border border-blue-200" },
    completed: { label: "Completed", classes: "bg-emerald-50 text-emerald-600 border border-emerald-200" },
    rejected:  { label: isRejectedByMe ? "Cancelled by You" : "Cancelled", classes: "bg-slate-50 text-slate-500 border border-slate-200" },
  };
  const { label, classes } = map[status] || { label: status, classes: "bg-slate-50 text-slate-500" };
  return (
    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${classes}`}>
      {label}
    </span>
  );
}

// ── Session Card ─────────────────────────────────────────────────────
function SessionCard({ s, onUpdate }) {
  const [actionLoading, setActionLoading] = useState(false);

  const handleAction = async (newStatus) => {
    setActionLoading(true);
    await onUpdate(s._id, newStatus);
    setActionLoading(false);
  };

  return (
    <div
      className="bg-white rounded-3xl border border-slate-100 shadow-soft p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 hover:shadow-md hover:scale-[1.01] transition-all duration-200 group cursor-default"
    >
      {/* Left: Avatar + Info */}
      <div className="flex items-center gap-4 flex-1 min-w-0">
        <div
          onClick={() => window.location.href = `/profile/${s.otherUser?._id || s.otherUser?.id}`}
          className="w-14 h-14 rounded-2xl bg-slate-100 overflow-hidden flex-shrink-0 border-2 border-white shadow-sm cursor-pointer group-hover:ring-2 ring-blue-100 transition-all"
        >
          {s.otherUser?.image && !s.otherUser.image.includes('ui-avatars') ? (
            <img src={s.otherUser.image} alt={s.otherUser.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-400 text-xl font-black bg-gradient-to-br from-slate-50 to-slate-200">
              {s.otherUser?.name?.charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <h3 className="font-black text-slate-900 text-base leading-tight">
              Session with{" "}
              <span
                onClick={() => window.location.href = `/profile/${s.otherUser?._id || s.otherUser?.id}`}
                className="cursor-pointer hover:text-blue-600 transition-colors"
              >
                {s.otherUser?.name}
              </span>
            </h3>
            <StatusBadge status={s.status} isRequester={s.isRequester} isRejectedByMe={s.isRejectedByMe} />
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-500 mt-2">
            {s.date && (
              <span className="flex items-center gap-1">
                <Calendar size={12} className="text-slate-400" />
                {formatDate(s.date)}
              </span>
            )}
            {s.time && (
              <span className="flex items-center gap-1">
                <Clock size={12} className="text-slate-400" />
                {formatTime(s.time)}
              </span>
            )}
            {s.duration && (
              <span className="flex items-center gap-1">
                <Zap size={12} className="text-slate-400" />
                {formatDuration(s.duration)}
              </span>
            )}
          </div>
          <p className="text-xs font-medium text-slate-400 mt-1">
            Requested by {s.isRequester ? "You" : s.otherUser?.name} •{" "}
            {new Date(s.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
          </p>
        </div>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 shrink-0 flex-wrap">
        {s.status === "pending" && !s.isRequester && (
          <>
            <button
              disabled={actionLoading}
              onClick={() => handleAction("rejected")}
              className="flex items-center gap-1.5 px-4 py-2 text-sm font-bold text-slate-500 hover:bg-red-50 hover:text-red-600 rounded-xl transition-colors disabled:opacity-50"
            >
              <X size={15} /> Reject
            </button>
            <button
              disabled={actionLoading}
              onClick={() => handleAction("accepted")}
              className="flex items-center gap-1.5 bg-emerald-600 text-white px-5 py-2 text-sm rounded-xl font-bold hover:bg-emerald-700 transition-colors shadow-sm disabled:opacity-50"
            >
              <Check size={15} /> Accept
            </button>
          </>
        )}

        {s.status === "pending" && s.isRequester && (
          <span className="bg-amber-50 text-amber-600 border border-amber-200 px-4 py-2 rounded-xl font-bold text-xs uppercase tracking-widest flex items-center gap-2">
            <Clock size={14} /> Awaiting Response
          </span>
        )}

        {s.status === "accepted" && (
          <span className="bg-blue-50 text-blue-600 border border-blue-200 px-4 py-2 rounded-xl font-bold text-xs uppercase tracking-widest flex items-center gap-2">
            <Check size={14} /> Confirmed
          </span>
        )}

        {s.status === "rejected" && (
          <span className="bg-slate-50 text-slate-400 border border-slate-200 px-4 py-2 rounded-xl font-bold text-xs uppercase tracking-widest flex items-center gap-2">
            <X size={14} /> {s.isRejectedByMe ? "Cancelled by You" : "Rejected"}
          </span>
        )}

        {s.status === "completed" && (
          <span className="bg-emerald-50 text-emerald-600 border border-emerald-200 px-4 py-2 rounded-xl font-bold text-xs uppercase tracking-widest flex items-center gap-2">
            <Check size={14} /> Completed
          </span>
        )}
      </div>
    </div>
  );
}

// ── Timeline Group ────────────────────────────────────────────────────
function TimelineGroup({ label, sessions, onUpdate }) {
  if (!sessions.length) return null;
  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <h2 className="text-xs font-black uppercase tracking-widest text-slate-400">{label}</h2>
        <div className="flex-1 h-px bg-slate-100" />
        <span className="text-[10px] font-black text-slate-300 uppercase">{sessions.length}</span>
      </div>
      <div className="flex flex-col gap-4">
        {sessions.map(s => <SessionCard key={s._id} s={s} onUpdate={onUpdate} />)}
      </div>
    </div>
  );
}

// ── Tabs ──────────────────────────────────────────────────────────────
const TABS = [
  { id: "upcoming", label: "Upcoming" },
  { id: "completed", label: "Completed" },
  { id: "canceled",  label: "Cancelled"  },
];

// ── Main Page ─────────────────────────────────────────────────────────
export default function SessionPage() {
  const { status } = useSession();
  const router = useRouter();
  const { showToast } = useToast();

  const [sessions, setSessions] = useState(cache.allSessions || []);
  const [loading, setLoading] = useState(!cache.allSessions);
  const [activeTab, setActiveTab] = useState("upcoming");

  useEffect(() => {
    if (status === "unauthenticated") { router.push("/login"); return; }
    if (status === "authenticated") {
      if (cache.allSessions) {
        setSessions(cache.allSessions);
        setLoading(false);
        fetchSessions();
      } else {
        fetchSessions();
      }
    }
  }, [status, router]);

  const fetchSessions = () => {
    fetch("/api/session")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) { cache.allSessions = data; setSessions(data); }
        setLoading(false);
      })
      .catch(err => { console.error(err); setLoading(false); });
  };

  const handleUpdate = async (sessionId, updateStatus) => {
    const oldState = [...sessions];
    setSessions(sessions.map(s => s._id === sessionId ? { ...s, status: updateStatus } : s));
    try {
      const res = await fetch("/api/session", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, status: updateStatus })
      });
      if (res.ok) { 
        cache.allSessions = null; 
        fetchSessions(); 
        showToast(`Session ${updateStatus === 'accepted' ? 'accepted' : 'cancelled'} successfully`, "success");
      }
      else { 
        setSessions(oldState); 
        showToast("Action failed. Please try again.", "error"); 
      }
    } catch (err) { console.error(err); setSessions(oldState); }
  };

  // ── Stats ──────────────────────────────────────────────────────────
  const stats = useMemo(() => ({
    hoursLearned:       sessions.filter(s => s.status === "completed").reduce((acc, s) => acc + (s.duration || 60), 0) / 60,
    sessionsCompleted:  sessions.filter(s => s.status === "completed").length,
    peopleConnected:    new Set(sessions.map(s => s.otherUser?._id || s.otherUser?.id).filter(Boolean)).size,
  }), [sessions]);

  // ── Filtered / Grouped ────────────────────────────────────────────
  const tabSessions = useMemo(() => {
    if (activeTab === "upcoming")  return sessions.filter(s => s.status === "pending" || s.status === "accepted");
    if (activeTab === "completed") return sessions.filter(s => s.status === "completed");
    if (activeTab === "canceled")  return sessions.filter(s => s.status === "rejected");
    return sessions;
  }, [sessions, activeTab]);

  // Group upcoming by timeline
  const grouped = useMemo(() => {
    if (activeTab !== "upcoming") return null;
    const today     = tabSessions.filter(s => s.date && isToday(s.date));
    const tomorrow  = tabSessions.filter(s => s.date && isTomorrow(s.date));
    const thisWeek  = tabSessions.filter(s => s.date && !isToday(s.date) && !isTomorrow(s.date) && isThisWeek(s.date));
    const older     = tabSessions.filter(s => !s.date || (!isToday(s.date) && !isTomorrow(s.date) && !isThisWeek(s.date)));
    return { today, tomorrow, thisWeek, older };
  }, [tabSessions, activeTab]);

  const tabCounts = useMemo(() => ({
    upcoming:  sessions.filter(s => s.status === "pending" || s.status === "accepted").length,
    completed: sessions.filter(s => s.status === "completed").length,
    canceled:  sessions.filter(s => s.status === "rejected").length,
  }), [sessions]);

  if (loading || status === "loading") {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="grid grid-cols-3 gap-4 mb-8">
          {Array(3).fill(0).map((_, i) => (
            <div key={i} className="bg-white rounded-3xl p-5 border border-slate-100 animate-pulse h-24 shadow-soft" />
          ))}
        </div>
        <div className="space-y-4">
          {Array(3).fill(0).map((_, i) => (
            <div key={i} className="bg-white rounded-3xl p-6 border border-slate-100 flex items-center gap-4 animate-pulse shadow-soft h-28">
              <div className="w-14 h-14 rounded-2xl bg-slate-200 shrink-0" />
              <div className="flex-1 space-y-3">
                <div className="h-4 bg-slate-200 rounded w-1/3" />
                <div className="h-3 bg-slate-100 rounded w-1/2" />
              </div>
              <div className="h-9 w-24 bg-slate-100 rounded-xl shrink-0" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto min-h-[400px]">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Sessions</h1>
          <p className="text-slate-500 mt-1 font-medium">Manage your skill swap bookings and schedule.</p>
        </div>
        <div className="bg-blue-50 text-blue-600 p-3 rounded-2xl border border-blue-100 shadow-sm">
          <Calendar size={24} />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-soft flex flex-col items-center text-center hover:shadow-md transition-shadow">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 mb-3">
            <Zap size={18} />
          </div>
          <p className="text-2xl font-black text-slate-900">{stats.hoursLearned.toFixed(1)}</p>
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mt-0.5">Hours Learned</p>
        </div>
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-soft flex flex-col items-center text-center hover:shadow-md transition-shadow">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600 mb-3">
            <BookOpen size={18} />
          </div>
          <p className="text-2xl font-black text-slate-900">{stats.sessionsCompleted}</p>
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mt-0.5">Completed</p>
        </div>
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-soft flex flex-col items-center text-center hover:shadow-md transition-shadow">
          <div className="w-10 h-10 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600 mb-3">
            <Users size={18} />
          </div>
          <p className="text-2xl font-black text-slate-900">{stats.peopleConnected}</p>
          <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mt-0.5">People Taught</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-slate-200 -mb-4">
        <div className="flex overflow-x-auto scrollbar-hide gap-6">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 pb-4 border-b-2 font-bold text-sm transition-all shrink-0 ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
            >
              {tab.label}
              {tabCounts[tab.id] > 0 && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                  activeTab === tab.id ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500'
                }`}>
                  {tabCounts[tab.id]}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="pt-2 space-y-8 animate-in fade-in duration-300">
        {tabSessions.length === 0 ? (
          <div className="py-8">
            <EmptyState
              icon={<Calendar className="w-12 h-12 text-slate-400" />}
              title={activeTab === "upcoming" ? "No sessions scheduled" : activeTab === "completed" ? "No completed sessions yet" : "No cancelled sessions"}
              description={activeTab === "upcoming"
                ? "Start a conversation with a match and request a session to get started."
                : "Completed and cancelled sessions will appear here."}
              actionLabel="Discover People"
              actionHref="/discover"
            />
          </div>
        ) : activeTab === "upcoming" && grouped ? (
          <div className="space-y-8">
            <TimelineGroup label="Today"     sessions={grouped.today}    onUpdate={handleUpdate} />
            <TimelineGroup label="Tomorrow"  sessions={grouped.tomorrow} onUpdate={handleUpdate} />
            <TimelineGroup label="This Week" sessions={grouped.thisWeek} onUpdate={handleUpdate} />
            <TimelineGroup label="Older"     sessions={grouped.older}    onUpdate={handleUpdate} />
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {tabSessions.map(s => <SessionCard key={s._id} s={s} onUpdate={handleUpdate} />)}
          </div>
        )}
      </div>
    </div>
  );
}
