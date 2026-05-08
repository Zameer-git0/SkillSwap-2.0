"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Users, 
  MessageCircle, 
  PlayCircle, 
  ArrowRight, 
  Clock,
  CheckCircle,
  Bell,
  Zap,
  Search,
  Flame,
  UserPlus
} from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { formatTime } from "@/lib/formatTime";

export default function DashboardClient({ 
  currentUser, 
  stats, 
  recentNotifs, 
  pendingRequestsData,
  children // This will be the Suspense wrapped Recommendations
}) {
  const [greeting, setGreeting] = useState("Hello");
  const [currentTime, setCurrentTime] = useState("");

  // Client-side greeting
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting("Good morning");
    else if (hour < 18) setGreeting("Good afternoon");
    else setGreeting("Good evening");

    setCurrentTime(new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }));
  }, []);

  // Profile Completion Calculation
  const getProfileCompletion = () => {
    let score = 0;
    if (currentUser.name) score += 20;
    if (currentUser.image && !currentUser.image.includes('ui-avatars')) score += 20;
    if (currentUser.bio) score += 20;
    if (currentUser.skillsOffered && currentUser.skillsOffered.length > 0) score += 20;
    if (currentUser.skillsWanted && currentUser.skillsWanted.length > 0) score += 20;
    return score;
  };
  const completionPercentage = getProfileCompletion();

  // Deduplicate notifications by _id
  const uniqueNotifs = Array.from(new Map(recentNotifs.map(n => [n._id.toString(), n])).values());

  // Intelligent Focus Card Logic
  const renderFocusCard = () => {
    if (stats.pendingRequests > 0) {
      const latestRequest = pendingRequestsData[0];
      return (
        <div className="bg-gradient-to-br from-blue-600 to-purple-700 p-8 rounded-3xl shadow-soft text-white relative overflow-hidden group hover:shadow-lg transition-all duration-300">
          <div className="absolute -top-[20%] -right-[10%] w-[50%] h-[150%] bg-white/10 blur-3xl transform rotate-12 group-hover:rotate-45 transition-transform duration-700"></div>
          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 rounded-full text-xs font-bold uppercase tracking-wider mb-4 backdrop-blur-sm">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span> Action Required
              </span>
              <h3 className="text-3xl font-black tracking-tight mb-2">You have {stats.pendingRequests} pending {stats.pendingRequests === 1 ? 'request' : 'requests'}</h3>
              <p className="text-blue-100 font-medium">
                {latestRequest ? `${latestRequest.fromUserId?.name || 'Someone'} wants to connect with you 👀` : 'People are waiting to swap skills with you!'}
              </p>
            </div>
            <Link href="/requests-received" className="w-full sm:w-auto shrink-0">
              <Button variant="secondary" className="w-full bg-white text-blue-600 hover:bg-slate-50 border-none shadow-sm font-bold">
                Review Requests
              </Button>
            </Link>
          </div>
        </div>
      );
    }
    
    if (stats.unreadMessages > 0) {
      return (
        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-8 rounded-3xl shadow-soft text-white relative overflow-hidden group hover:shadow-lg transition-all duration-300">
          <div className="absolute -top-[20%] -right-[10%] w-[50%] h-[150%] bg-white/10 blur-3xl transform rotate-12 group-hover:rotate-45 transition-transform duration-700"></div>
          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 rounded-full text-xs font-bold uppercase tracking-wider mb-4 backdrop-blur-sm">
                <MessageCircle size={12} fill="currentColor" /> Unread Messages
              </span>
              <h3 className="text-3xl font-black tracking-tight mb-2">You have {stats.unreadMessages} new {stats.unreadMessages === 1 ? 'message' : 'messages'}</h3>
              <p className="text-emerald-100 font-medium">Catch up with your matches and plan your next session.</p>
            </div>
            <Link href="/chat" className="w-full sm:w-auto shrink-0">
              <Button variant="secondary" className="w-full bg-white text-emerald-600 hover:bg-slate-50 border-none shadow-sm font-bold">
                Open Chat
              </Button>
            </Link>
          </div>
        </div>
      );
    }

    return (
      <div className="bg-white p-8 rounded-3xl shadow-soft border border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-6 hover:shadow-md transition-shadow duration-300">
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 shrink-0">
            <Search size={32} />
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-900 tracking-tight mb-1">No pending requests</h3>
            <p className="text-slate-500 font-medium">Explore the marketplace to find your next skill swap partner.</p>
          </div>
        </div>
        <Link href="/discover" className="w-full sm:w-auto shrink-0">
          <Button variant="primary" className="w-full font-bold shadow-md">
            Discover People <ArrowRight size={18} className="ml-1" />
          </Button>
        </Link>
      </div>
    );
  };

  const statCards = [
    { label: "Matches", value: stats.matches, icon: Users, color: "blue", bg: "from-blue-500 to-blue-600" },
    { label: "Pending Requests", value: stats.pendingRequests, icon: UserPlus, color: "amber", bg: "from-amber-400 to-amber-500" },
    { label: "Unread Messages", value: stats.unreadMessages, icon: MessageCircle, color: "emerald", bg: "from-emerald-400 to-emerald-500" },
    { label: stats.hasSessions ? "Completed Sessions" : "Connections Made", value: stats.hasSessions ? stats.completedSessions : stats.matches, icon: CheckCircle, color: "purple", bg: "from-purple-500 to-purple-600" }
  ];

  const quickActions = [
    { label: "Discover", href: "/discover", icon: Search, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Requests", href: "/requests-received", icon: UserPlus, color: "text-amber-600", bg: "bg-amber-50" },
    { label: "Messages", href: "/chat", icon: MessageCircle, color: "text-emerald-600", bg: "bg-emerald-50" },
    { label: "Profile", href: "/profile", icon: Zap, color: "text-purple-600", bg: "bg-purple-50" }
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* HERO SECTION */}
      <div className="flex flex-col lg:flex-row gap-6 items-start justify-between">
        <div className="flex items-center gap-6">
          <Avatar src={currentUser.image} name={currentUser.name} size="xl" className="ring-4 ring-white shadow-md" />
          <div>
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mb-1">
              {greeting}, {currentUser.name?.split(' ')[0]} 👋
            </h1>
            <p className="text-lg text-slate-500 font-medium">Ready to learn something new today?</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-3 pr-4 border-r border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-500">
              <Flame size={20} fill="currentColor" />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Streak</p>
              <p className="text-lg font-bold text-slate-900">1 Day</p>
            </div>
          </div>
          
          <div className="pl-2 w-48">
            <div className="flex justify-between items-end mb-1">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Profile</p>
              <p className="text-sm font-bold text-slate-900">{completionPercentage}%</p>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2">
              <div 
                className={`h-full rounded-full transition-all duration-1000 ease-out ${completionPercentage === 100 ? 'bg-emerald-500' : 'bg-blue-500'}`}
                style={{ width: `${completionPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* STATS GRID */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {statCards.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between hover:shadow-md hover:-translate-y-1 transition-all duration-300 group">
            <div>
              <h3 className="text-3xl font-black text-slate-900 tracking-tight mb-1 group-hover:scale-105 origin-left transition-transform duration-300">{stat.value}</h3>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
            </div>
            <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.bg} text-white shadow-sm group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300`}>
              <stat.icon size={24} />
            </div>
          </div>
        ))}
      </div>

      {/* MIDDLE SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        
        {/* LEFT COLUMN: FOCUS & ACTIVITY */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* FOCUS CARD */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-slate-800">Your Focus</h2>
            {renderFocusCard()}
          </div>

          {/* ACTIVITY FEED */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              Activity Feed
              {uniqueNotifs.some(n => !n.read) && <span className="bg-red-500 w-2 h-2 rounded-full animate-ping"></span>}
            </h2>
            <div className="bg-white rounded-3xl shadow-soft border border-slate-100 overflow-hidden">
              <div className="max-h-[400px] overflow-y-auto divide-y divide-slate-50">
                {uniqueNotifs.length === 0 ? (
                  <div className="p-12 text-center flex flex-col items-center justify-center text-slate-400">
                    <Bell size={40} className="mb-4 opacity-20" />
                    <p className="font-bold text-slate-500">All caught up!</p>
                    <p className="text-sm">When you get connection requests or messages, they&apos;ll appear here.</p>
                  </div>
                ) : (
                  uniqueNotifs.map(n => {
                    let href = "#";
                    if (n.refType === "chat" || n.refType === "match") href = `/chat?matchId=${n.refId}`;
                    else if (n.refType === "session") href = `/session#${n.refId}`;
                    else if (n.refType === "discover") href = "/discover";
                    else if (n.refType === "requests_received" || n.refType === "interest") href = "/requests-received";

                    return (
                      <Link key={n._id.toString()} href={href} className="block p-5 sm:p-6 hover:bg-slate-50 transition-colors group relative">
                        {!n.read && <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500 rounded-r-full"></div>}
                        <div className="flex gap-4">
                          <div className={`mt-1 w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${
                            n.type === 'message' ? 'bg-emerald-50 text-emerald-500 border border-emerald-100' : 
                            n.type === 'interest' ? 'bg-amber-50 text-amber-500 border border-amber-100' :
                            'bg-blue-50 text-blue-500 border border-blue-100'
                          }`}>
                            {n.type === 'message' ? <MessageCircle size={20} /> : 
                             n.type === 'interest' ? <UserPlus size={20} /> : <Zap size={20} />}
                          </div>
                          <div>
                            <p className={`text-sm sm:text-base leading-snug group-hover:text-blue-600 transition-colors ${!n.read ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}`}>
                              {n.message}
                            </p>
                            <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mt-1 flex items-center gap-1.5">
                              <Clock size={12} />
                              {formatTime(n.createdAt)}
                            </p>
                          </div>
                        </div>
                      </Link>
                    )
                  })
                )}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: RECOMMENDATIONS & QUICK ACTIONS */}
        <div className="space-y-8">
          
          {/* RECOMMENDATIONS (Passed as children via Suspense) */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-slate-800">Suggested Partners</h2>
            {children}
          </div>

          {/* QUICK ACTIONS */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-slate-800">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-4">
              {quickActions.map((action, i) => (
                <Link key={i} href={action.href} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center justify-center gap-3 hover:shadow-md hover:-translate-y-1 transition-all duration-200">
                  <div className={`p-3 rounded-xl ${action.bg} ${action.color}`}>
                    <action.icon size={24} />
                  </div>
                  <span className="font-bold text-slate-700 text-sm tracking-tight">{action.label}</span>
                </Link>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
