"use client";

import React, { useState } from 'react';
import SkillTag from './SkillTag';
import { UserPlus, Check, MessageCircle, Star, BadgeCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from './ui/Toast';

export default function UserCard({ 
  user, 
  hideAction = false, 
  chatUrl = null, 
  actionType = "discover", 
  request = null, 
  onActionComplete = () => {},
  matchPercentage = null,
  isCurrentUser = false
}) {
  const [status, setStatus] = useState(user.connectionStatus || user.matchStatus || "idle");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { showToast } = useToast();

  // Deterministic Mock Values
  const getHash = (id) => {
    if (!id) return 0;
    return String(id).split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  };
  
  const hash = getHash(user._id || user.id);
  const isOnline = hash % 3 === 0;
  const rating = (4.0 + (hash % 10) / 10).toFixed(1);
  const reviewsCount = 5 + (hash % 45);
  const activeHours = hash % 24;
  const activityText = isOnline ? "Online now" : `Active ${activeHours === 0 ? 1 : activeHours}h ago`;

  const handleSendRequest = async (e) => {
    e.stopPropagation();
    setLoading(true);
    try {
      const res = await fetch("/api/match/interest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId: user._id || user.id })
      });
      const data = await res.json();
      
      if (res.ok) {
        setStatus("sent");
        onActionComplete();
        showToast(`Connection request sent to ${user.name}`, "success");
      } else {
        showToast(data.error || "Failed to send request", "error");
        setStatus("idle");
      }
    } catch (err) {
      console.error(err);
      setStatus("idle");
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (e, action) => {
    e.stopPropagation();
    setLoading(true);
    try {
      const res = await fetch("/api/match/respond", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId: user._id || user.id, action })
      });
      
      if (res.ok) {
        onActionComplete(action);
        showToast(`Request ${action === 'accept' ? 'accepted' : 'declined'} successfully`, "success");
      } else {
        const data = await res.json();
        showToast(data.error || `Failed to ${action} request`, "error");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      onClick={() => router.push(`/profile/${user.id || user._id}`)}
      className="bg-white rounded-3xl shadow-soft p-6 flex flex-col gap-5 border border-slate-100 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg cursor-pointer group relative overflow-hidden"
    >
      {/* Background Accent */}
      <div className="absolute -top-12 -right-12 w-24 h-24 bg-gradient-to-bl from-blue-50 to-transparent rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500"></div>

      {/* Header */}
      <div className="flex items-start justify-between relative z-10">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 overflow-hidden flex-shrink-0 border-2 border-white shadow-sm group-hover:border-blue-100 transition-colors">
              {user.image && !user.image.includes('ui-avatars') ? (
                <img src={user.image} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400 text-2xl font-black bg-gradient-to-br from-slate-50 to-slate-200">
                  {user.name?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            {/* Online Indicator */}
            {isOnline && (
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full shadow-sm"></div>
            )}
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-900 flex items-center gap-1.5 group-hover:text-blue-600 transition-colors">
              {user.name}
              {user.emailVerified && <BadgeCheck size={18} className="text-blue-500 shrink-0" />}
            </h3>
            <p className="text-slate-400 text-xs font-bold tracking-wider mb-1 uppercase">@{user.username || user.name?.toLowerCase().split(' ')[0]}</p>
            
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span className="flex items-center text-amber-500">
                <Star size={12} className="fill-amber-500 mr-0.5" />
                {rating} <span className="text-slate-400 ml-1">({reviewsCount})</span>
              </span>
              <span className="text-slate-300">•</span>
              <span className={isOnline ? "text-emerald-500" : "text-slate-400"}>{activityText}</span>
            </div>
          </div>
        </div>

        {matchPercentage !== null && matchPercentage > 0 && (
          <div className="flex flex-col items-end">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 font-black text-xs shadow-sm">
              {matchPercentage}%
            </div>
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Match</span>
          </div>
        )}
      </div>

      {/* Bio */}
      <p className="text-slate-600 text-sm leading-relaxed line-clamp-2 relative z-10 font-medium">
        {user.bio || "No bio provided."}
      </p>

      {/* Skills Area */}
      <div className="space-y-4 mt-2 flex-grow relative z-10">
        <div>
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Can Teach</h4>
          <div className="flex flex-wrap gap-1.5">
            {user.skillsOffered?.slice(0, 3).map((skill, index) => (
              <span key={index} className="px-2.5 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold border border-blue-100/50">
                {skill}
              </span>
            ))}
            {user.skillsOffered?.length > 3 && (
              <span className="px-2 py-1 text-xs font-bold text-slate-400 bg-slate-50 rounded-lg border border-slate-100">
                +{user.skillsOffered.length - 3}
              </span>
            )}
          </div>
        </div>

        <div>
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Wants to Learn</h4>
          <div className="flex flex-wrap gap-1.5">
            {user.skillsWanted?.slice(0, 3).map((skill, index) => (
              <span key={index} className="px-2.5 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-xs font-bold border border-emerald-100/50">
                {skill}
              </span>
            ))}
            {user.skillsWanted?.length > 3 && (
              <span className="px-2 py-1 text-xs font-bold text-slate-400 bg-slate-50 rounded-lg border border-slate-100">
                +{user.skillsWanted.length - 3}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      {!hideAction && (
        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-end relative z-10">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {isCurrentUser ? (
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest w-full text-center py-2">
                This is you
              </span>
            ) : chatUrl ? (
              <a 
                href={chatUrl} 
                onClick={(e) => e.stopPropagation()}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-blue-700 transition-all hover:scale-[1.02] shadow-sm"
              >
                <MessageCircle size={18} /> Chat
              </a>
            ) : actionType === "received" ? (
              <div className="flex w-full gap-2">
                <button 
                  disabled={loading}
                  onClick={(e) => handleRespond(e, "decline")} 
                  className="flex-1 px-4 py-2.5 text-sm font-bold text-slate-500 hover:bg-red-50 hover:text-red-600 rounded-xl transition-colors disabled:opacity-50"
                >
                  Decline
                </button>
                <button 
                  disabled={loading}
                  onClick={(e) => handleRespond(e, "accept")} 
                  className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-blue-700 transition-all hover:scale-[1.02] shadow-sm disabled:opacity-50"
                >
                  Accept
                </button>
              </div>
            ) : actionType === "sent" ? (
              <div className="w-full flex items-center justify-end gap-2">
                {request?.status === "pending" && (
                  <button 
                    disabled={loading}
                    onClick={(e) => handleRespond(e, "cancel")} 
                    className="px-4 py-2 text-sm font-bold text-slate-500 hover:bg-red-50 hover:text-red-600 rounded-xl transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                )}
                <span className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest ${
                  request?.status === "accepted" ? "bg-emerald-50 text-emerald-600 border border-emerald-100" :
                  request?.status === "rejected" ? "bg-red-50 text-red-600 border border-red-100" :
                  request?.status === "expired" ? "bg-slate-50 text-slate-500 border border-slate-200" :
                  "bg-amber-50 text-amber-600 border border-amber-100"
                }`}>
                  {request?.status === "accepted" ? "Accepted" : 
                   request?.status === "rejected" ? "Declined" : 
                   request?.status === "expired" ? "Expired" : "Pending"}
                </span>
                {request?.status === "accepted" && (
                   <button 
                     onClick={(e) => { e.stopPropagation(); router.push('/matches'); }}
                     className="ml-2 flex items-center justify-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-blue-700 transition-all shadow-sm"
                   >
                     Chat
                   </button>
                )}
              </div>
            ) : (
              // Discover Action
              <div className="w-full flex items-center justify-end">
                {status === "incoming" && (
                  <span className="text-xs font-black text-amber-500 uppercase tracking-widest mr-4">
                    Request Received
                  </span>
                )}
                {status === "idle" || status === "incoming" ? (
                  <button 
                    disabled={loading}
                    onClick={handleSendRequest} 
                    className="w-full sm:w-auto flex items-center justify-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-slate-800 transition-all hover:scale-[1.02] shadow-sm disabled:opacity-50"
                  >
                    <UserPlus size={18} />
                    {loading ? "Sending..." : "Connect"}
                  </button>
                ) : (
                  <button disabled onClick={(e) => e.stopPropagation()} className="w-full sm:w-auto flex items-center justify-center gap-2 bg-slate-50 border border-slate-200 text-slate-500 px-5 py-2.5 rounded-xl font-bold cursor-not-allowed">
                    <Check size={18} />
                    Requested
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
