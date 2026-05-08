"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Search, Bell, Menu, X, User as UserIcon, Settings, LogOut } from "lucide-react";

import Input from "@/components/ui/Input";
import Dropdown from "@/components/ui/Dropdown";
import Avatar from "@/components/ui/Avatar";
import EmptyState from "@/components/ui/EmptyState";
import { formatTime } from "@/lib/formatTime";
import { cache } from "@/lib/cache";

export default function TopNavbar() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [notifications, setNotifications] = useState(cache.notifications || []);
  const [unreadCount, setUnreadCount] = useState(cache.unreadCount === -1 ? 0 : cache.unreadCount || 0);
  const [searchQuery, setSearchQuery] = useState("");

  const isLoggedIn = status === "authenticated";

  // Notification Polling
  useEffect(() => {
    if (!isLoggedIn) return;

    const fetchNotifications = async () => {
      try {
        const res = await fetch('/api/notifications');
        if (res.ok) {
          const data = await res.json();
          const newNotifications = data.notifications || [];
          const newUnreadCount = data.unreadCount || 0;

          if (newUnreadCount !== cache.unreadCount || JSON.stringify(cache.notifications) !== JSON.stringify(newNotifications)) {
            cache.notifications = newNotifications;
            cache.unreadCount = newUnreadCount;
            setNotifications(newNotifications);
            setUnreadCount(newUnreadCount);
          }
        }
      } catch (err) {
        console.error("Failed to fetch notifications");
      }
    };

    fetchNotifications();
    const intervalId = setInterval(fetchNotifications, 30000); // 30s interval
    return () => clearInterval(intervalId);
  }, [isLoggedIn]);

  const handleMarkAsRead = async () => {
    if (unreadCount === 0) return;
    try {
      const res = await fetch('/api/notifications', { method: 'PATCH' });
      if (res.ok) {
        setUnreadCount(0);
        cache.unreadCount = 0;
      }
    } catch (err) {}
  };

  const handleNotificationClick = (n) => {
    let href = "#";
    if (n.refType === "profile") href = `/profile/${n.refId}`;
    else if (n.refType === "chat") href = `/chat?matchId=${n.refId}`;
    else if (n.refType === "session") href = `/session#${n.refId}`;
    else if (n.refType === "discover") href = "/discover";
    else if (n.refType === "match") href = `/chat?matchId=${n.refId}`;
    else if (n.refType === "requests_received") href = "/requests-received";

    router.push(href);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/discover?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const notificationItems = notifications.length === 0 ? [{
    label: (
      <div className="py-8 text-center text-slate-500">
        <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p className="text-sm">No new notifications</p>
      </div>
    ),
    disabled: true
  }] : notifications.map(n => ({
    label: (
      <div className={`flex flex-col gap-1 w-full ${!n.read ? "font-medium text-slate-900" : "text-slate-600"}`}>
        <p className="text-sm leading-snug line-clamp-2">{n.message}</p>
        <span className="text-[10px] text-slate-400 font-normal">{formatTime(n.createdAt)}</span>
      </div>
    ),
    onClick: () => handleNotificationClick(n)
  }));

  const profileItems = [
    { label: "My Profile", icon: <UserIcon size={16} />, onClick: () => router.push('/profile') },
    { label: "Settings", icon: <Settings size={16} />, onClick: () => router.push('/settings') },
    { divider: true },
    { label: "Logout", icon: <LogOut size={16} />, danger: true, onClick: () => signOut({ callbackUrl: "/" }) }
  ];

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm h-16 w-full">
      <div className="flex items-center justify-between h-full px-4 lg:px-8 max-w-7xl mx-auto lg:max-w-none">
        
        {/* Mobile Logo / Hamburger Area */}
        <div className="flex items-center lg:hidden">
          <Link href="/" className="flex items-center">
            <span className="text-xl font-bold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
              SkillSwap
            </span>
          </Link>
        </div>

        {/* Global Search */}
        <div className="hidden md:flex flex-1 max-w-md ml-4 lg:ml-0">
          <form onSubmit={handleSearchSubmit} className="w-full">
            <Input 
              icon={<Search size={18} />}
              placeholder="Search skills, people..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-50 border-none focus:bg-white h-10 py-2 rounded-full"
            />
          </form>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-4 ml-auto">
          {isLoggedIn ? (
            <>
              {/* Notifications */}
              <Dropdown 
                align="right"
                trigger={
                  <button 
                    onClick={handleMarkAsRead}
                    className="relative p-2 text-slate-500 hover:text-slate-900 transition-colors rounded-full hover:bg-slate-100 focus:outline-none"
                  >
                    <Bell size={20} />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 border-2 border-white rounded-full"></span>
                    )}
                  </button>
                }
                items={notificationItems}
                className="w-80"
              />

              {/* Profile */}
              <Dropdown 
                align="right"
                trigger={
                  <div className="cursor-pointer">
                    <Avatar 
                      src={session?.user?.image} 
                      name={session?.user?.name} 
                      size="sm" 
                      className="hover:ring-2 hover:ring-blue-100 transition-all"
                    />
                  </div>
                }
                items={profileItems}
              />
            </>
          ) : (
            <Link 
              href="/login" 
              className="bg-slate-900 text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-slate-800 transition-colors"
            >
              Log in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
