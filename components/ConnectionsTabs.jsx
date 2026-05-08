"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Inbox, Send, Users } from "lucide-react";
import { cache } from "@/lib/cache";

export default function ConnectionsTabs({ counts = {} }) {
  const pathname = usePathname();
  const [realCounts, setRealCounts] = useState({
    received: counts.received || 0,
    sent: counts.sent || 0,
    matches: counts.matches || cache.matches?.length || 0
  });

  // Fetch real counts if they aren't fully provided
  useEffect(() => {
    let isMounted = true;

    const fetchCounts = async () => {
      try {
        const [resReceived, resSent, resMatches] = await Promise.all([
          counts.received !== undefined ? Promise.resolve({ ok: true, json: () => counts.received }) : fetch("/api/match/requests/received").then(r => r.ok ? r.json() : []),
          counts.sent !== undefined ? Promise.resolve({ ok: true, json: () => counts.sent }) : fetch("/api/match/requests/sent").then(r => r.ok ? r.json() : []),
          counts.matches !== undefined ? Promise.resolve({ ok: true, json: () => counts.matches }) : fetch("/api/match").then(r => r.ok ? r.json() : [])
        ]);

        if (isMounted) {
          setRealCounts({
            received: Array.isArray(await resReceived) ? (await resReceived).filter(r => r.status === "pending").length : await resReceived,
            sent: Array.isArray(await resSent) ? (await resSent).filter(r => r.status === "pending").length : await resSent,
            matches: Array.isArray(await resMatches) ? (await resMatches).length : await resMatches
          });
        }
      } catch (err) {
        console.error("Failed to fetch connection counts", err);
      }
    };

    fetchCounts();

    return () => { isMounted = false; };
  }, [counts.received, counts.sent, counts.matches]);

  const tabs = [
    {
      id: "received",
      label: "Received",
      href: "/requests-received",
      icon: Inbox,
      count: realCounts.received,
      badgeColor: "bg-red-500 text-white" // Important/Action required
    },
    {
      id: "sent",
      label: "Sent",
      href: "/requests-sent",
      icon: Send,
      count: realCounts.sent,
      badgeColor: "bg-amber-100 text-amber-700" // Pending status
    },
    {
      id: "matches",
      label: "Matches",
      href: "/matches",
      icon: Users,
      count: realCounts.matches,
      badgeColor: "bg-blue-100 text-blue-700" // Standard info
    }
  ];

  return (
    <div className="mb-8 border-b border-slate-200 sticky top-0 bg-slate-50/80 backdrop-blur-md z-10 -mx-4 px-4 sm:mx-0 sm:px-0">
      <div className="flex overflow-x-auto scrollbar-hide gap-8">
        {tabs.map(tab => {
          const isActive = pathname === tab.href;
          return (
            <Link 
              key={tab.id}
              href={tab.href}
              className={`flex items-center gap-2 py-4 border-b-2 transition-all shrink-0 ${
                isActive 
                  ? 'border-blue-600 text-blue-600' 
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
            >
              <tab.icon size={18} className={isActive ? 'text-blue-600' : 'text-slate-400'} />
              <span className="font-bold">{tab.label}</span>
              {tab.count > 0 && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-black leading-none flex items-center justify-center animate-in zoom-in ${tab.badgeColor}`}>
                  {tab.count}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
