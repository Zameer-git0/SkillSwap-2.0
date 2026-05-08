"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { PlayCircle, CheckCircle, MessageCircle, Calendar, Clock, Zap, ExternalLink } from 'lucide-react';
import Link from 'next/link';
import EmptyState from "@/components/ui/EmptyState";
import { cache } from "@/lib/cache";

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

function LivePulse() {
  return (
    <span className="relative flex h-2.5 w-2.5">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
    </span>
  );
}

function OngoingCard({ s, onComplete }) {
  const [actionLoading, setActionLoading] = useState(false);
  const isCompleted = s.status === "completed";
  const profileHref = `/profile/${s.otherUser?._id || s.otherUser?.id}`;

  const handleComplete = async () => {
    setActionLoading(true);
    await onComplete(s._id);
    setActionLoading(false);
  };

  return (
    <div className={`bg-white rounded-3xl border shadow-soft flex flex-col overflow-hidden transition-all duration-300 hover:shadow-md hover:scale-[1.01] ${isCompleted ? 'border-slate-100' : 'border-blue-100 ring-1 ring-blue-100'}`}>
      {/* Header band */}
      {!isCompleted && (
        <div className="bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 flex items-center gap-2">
          <LivePulse />
          <span className="text-white text-xs font-black uppercase tracking-widest">Live Session</span>
        </div>
      )}
      {isCompleted && (
        <div className="bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-2.5 flex items-center gap-2">
          <CheckCircle size={13} className="text-white" />
          <span className="text-white text-xs font-black uppercase tracking-widest">Completed</span>
        </div>
      )}

      <div className="p-6 flex flex-col gap-5 flex-1">
        {/* User Info */}
        <div className="flex items-center gap-4">
          <div
            onClick={() => window.location.href = profileHref}
            className="w-14 h-14 rounded-2xl bg-slate-100 overflow-hidden flex-shrink-0 border-2 border-white shadow-sm cursor-pointer hover:ring-2 ring-blue-200 transition-all"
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
            <h3 className="font-black text-slate-900 text-base truncate">
              <span
                onClick={() => window.location.href = profileHref}
                className="cursor-pointer hover:text-blue-600 transition-colors"
              >
                {s.otherUser?.name}
              </span>
            </h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-0.5">
              {s.isRequester ? "You requested this" : `${s.otherUser?.name} requested this`}
            </p>
          </div>
          <Link
            href={profileHref}
            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
            title="View Profile"
          >
            <ExternalLink size={16} />
          </Link>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-slate-50 rounded-2xl p-3 text-center border border-slate-100">
            <Calendar size={14} className="text-slate-400 mx-auto mb-1" />
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Date</p>
            <p className="text-xs font-bold text-slate-700 mt-0.5 leading-tight">
              {s.date ? new Date(s.date).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) : "N/A"}
            </p>
          </div>
          <div className="bg-slate-50 rounded-2xl p-3 text-center border border-slate-100">
            <Clock size={14} className="text-slate-400 mx-auto mb-1" />
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Time</p>
            <p className="text-xs font-bold text-slate-700 mt-0.5 leading-tight">{formatTime(s.time)}</p>
          </div>
          <div className="bg-slate-50 rounded-2xl p-3 text-center border border-slate-100">
            <Zap size={14} className="text-slate-400 mx-auto mb-1" />
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Duration</p>
            <p className="text-xs font-bold text-slate-700 mt-0.5 leading-tight">{formatDuration(s.duration)}</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2 mt-auto">
          {!isCompleted ? (
            <button
              disabled={actionLoading}
              onClick={handleComplete}
              className="w-full flex items-center justify-center gap-2 bg-emerald-600 text-white py-3 rounded-2xl font-bold hover:bg-emerald-700 transition-colors shadow-sm disabled:opacity-50"
            >
              <CheckCircle size={18} />
              {actionLoading ? "Marking..." : "Mark as Completed"}
            </button>
          ) : (
            <div className="w-full flex items-center justify-center gap-2 bg-slate-50 border border-slate-200 text-slate-400 py-3 rounded-2xl font-bold">
              <CheckCircle size={18} />
              Session Completed
            </div>
          )}

          {s.matchId && (
            <Link
              href={`/messages?matchId=${s.matchId}`}
              className={`w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-bold transition-colors shadow-sm ${
                isCompleted
                  ? 'bg-slate-50 border border-slate-200 text-slate-500 hover:bg-slate-100'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              <MessageCircle size={18} />
              {isCompleted ? "View Chat" : "Join Chat"}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default function OngoingPage() {
  const { status } = useSession();
  const router = useRouter();

  const [ongoing, setOngoing] = useState(() => {
    if (!cache.allSessions) return [];
    return cache.allSessions.filter(s => s.status === "accepted" || s.status === "completed");
  });
  const [loading, setLoading] = useState(!cache.allSessions);

  const fetchSessions = async () => {
    try {
      const res = await fetch("/api/session");
      if (res.ok) {
        const data = await res.json();
        cache.allSessions = data;
        setOngoing(data.filter(s => s.status === "accepted" || s.status === "completed"));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (sessionId) => {
    const oldState = [...ongoing];
    setOngoing(ongoing.map(s => s._id === sessionId ? { ...s, status: "completed" } : s));
    try {
      const res = await fetch("/api/session", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, status: "completed" })
      });
      if (res.ok) {
        cache.allSessions = null;
        fetchSessions();
      } else {
        setOngoing(oldState);
        alert("Action failed. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setOngoing(oldState);
    }
  };

  useEffect(() => {
    if (status === "unauthenticated") { router.push("/login"); return; }
    if (status === "authenticated") {
      if (cache.allSessions) {
        setOngoing(cache.allSessions.filter(s => s.status === "accepted" || s.status === "completed"));
        setLoading(false);
        fetchSessions();
      } else {
        fetchSessions();
      }
    }
  }, [status, router]);

  const live    = ongoing.filter(s => s.status === "accepted");
  const done    = ongoing.filter(s => s.status === "completed");

  if (loading || status === "loading") {
    return (
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="mb-8 space-y-2">
          <div className="h-9 w-48 bg-slate-200 rounded-lg animate-pulse" />
          <div className="h-4 w-64 bg-slate-100 rounded-lg animate-pulse" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {Array(4).fill(0).map((_, i) => (
            <div key={i} className="bg-white rounded-3xl border border-slate-100 overflow-hidden animate-pulse shadow-soft">
              <div className="h-9 bg-slate-200" />
              <div className="p-6 space-y-4">
                <div className="flex gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-slate-200 shrink-0" />
                  <div className="flex-1 space-y-2 pt-1">
                    <div className="h-4 bg-slate-200 rounded w-1/2" />
                    <div className="h-3 bg-slate-100 rounded w-1/3" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {Array(3).fill(0).map((_, j) => <div key={j} className="h-16 bg-slate-100 rounded-2xl" />)}
                </div>
                <div className="h-11 bg-slate-100 rounded-2xl" />
                <div className="h-11 bg-slate-100 rounded-2xl" />
              </div>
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
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Ongoing Sessions</h1>
          <p className="text-slate-500 mt-1 font-medium">Manage your confirmed and active skill exchanges.</p>
        </div>
        <div className="bg-emerald-50 text-emerald-600 p-3 rounded-2xl border border-emerald-100 shadow-sm">
          <PlayCircle size={24} />
        </div>
      </div>

      {ongoing.length === 0 ? (
        <div className="py-8">
          <EmptyState
            icon={<PlayCircle className="w-12 h-12 text-slate-400" />}
            title="No active sessions"
            description="Accept a session request from your bookings to see it appear here."
            actionLabel="View Sessions"
            actionHref="/session"
          />
        </div>
      ) : (
        <div className="space-y-10 animate-in fade-in duration-300">
          {/* Live / Confirmed */}
          {live.length > 0 && (
            <div>
              <div className="flex items-center gap-3 mb-5">
                <div className="flex items-center gap-2">
                  <LivePulse />
                  <h2 className="text-xs font-black uppercase tracking-widest text-slate-500">Active & Upcoming</h2>
                </div>
                <div className="flex-1 h-px bg-slate-100" />
                <span className="text-[10px] font-black text-slate-300 uppercase">{live.length}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {live.map(s => <OngoingCard key={s._id} s={s} onComplete={handleComplete} />)}
              </div>
            </div>
          )}

          {/* Completed */}
          {done.length > 0 && (
            <div>
              <div className="flex items-center gap-3 mb-5">
                <h2 className="text-xs font-black uppercase tracking-widest text-slate-400">Recently Completed</h2>
                <div className="flex-1 h-px bg-slate-100" />
                <span className="text-[10px] font-black text-slate-300 uppercase">{done.length}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {done.map(s => <OngoingCard key={s._id} s={s} onComplete={handleComplete} />)}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}