"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import UserCard from '@/components/UserCard';
import ConnectionsTabs from "@/components/ConnectionsTabs";
import EmptyState from "@/components/ui/EmptyState";
import { Send } from "lucide-react";
import { cache } from "@/lib/cache";

export default function RequestsSentPage() {
  const { status } = useSession();
  const router = useRouter();
  
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (status === "authenticated") {
      fetchRequests();
    }
  }, [status, router]);

  const fetchRequests = async () => {
    try {
      // Ensure profile cache exists to calculate matches
      if (!cache.profile) {
        const profileRes = await fetch("/api/users/profile");
        cache.profile = await profileRes.json();
      }

      const res = await fetch("/api/match/requests/sent");
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        // Compute "Expired" frontend status
        const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;
        const now = new Date();
        
        const processedData = data.map(req => {
          if (req.status === 'pending') {
            const reqDate = new Date(req.createdAt);
            const isExpired = (now - reqDate) > THIRTY_DAYS;
            if (isExpired) {
              return { ...req, status: 'expired' };
            }
          }
          return req;
        });

        setRequests(processedData);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleActionComplete = (action, targetUserId) => {
    // Optimistic UI for cancelling a sent request
    if (action === "cancel") {
      setRequests(prev => prev.filter(req => (req.user._id || req.user.id) !== targetUserId));
    }
    fetchRequests();
  };

  const getMatchPercentage = useCallback((user) => {
    if (!cache.profile || !cache.profile.skillsWanted) return 0;
    
    const myWanted = cache.profile.skillsWanted.map(s => s.toLowerCase());
    const theirOffered = (user.skillsOffered || []).map(s => s.toLowerCase());
    
    if (myWanted.length === 0) return 0;

    const overlap = myWanted.filter(skill => theirOffered.includes(skill)).length;
    let percentage = Math.round((overlap / myWanted.length) * 100);
    
    if (isNaN(percentage) || !isFinite(percentage)) return 0;
    return Math.min(Math.max(percentage, 0), 100); // Cap 0-100
  }, []);

  const pendingCount = requests.filter(r => r.status === 'pending').length;

  if (loading || status === "loading") {
    return (
      <div className="space-y-6">
        <ConnectionsTabs />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array(3).fill(0).map((_, i) => (
            <div key={i} className="bg-white rounded-3xl p-6 border border-slate-100 flex flex-col gap-4 animate-pulse shadow-soft h-72">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-2xl bg-slate-200" />
                <div className="flex-1 space-y-3 pt-1">
                  <div className="h-4 bg-slate-200 rounded w-2/3" />
                  <div className="h-3 bg-slate-100 rounded w-1/3" />
                </div>
              </div>
              <div className="space-y-2 mt-4">
                <div className="h-3 bg-slate-100 rounded w-full" />
                <div className="h-3 bg-slate-100 rounded w-4/5" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 min-h-[400px]">
      <ConnectionsTabs counts={{ sent: pendingCount }} />
      
      <div className="mb-6">
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Requests Sent</h1>
        <p className="text-slate-500 mt-2 font-medium">Manage the connection requests you have sent.</p>
      </div>
      
      {requests.length === 0 ? (
        <div className="py-12 animate-in fade-in zoom-in-95 duration-500">
          <EmptyState
            icon={<Send className="w-12 h-12 text-slate-400" />}
            title="No requests sent"
            description="You haven't reached out to anyone yet. Discover people to swap skills with."
            actionLabel="Discover People"
            actionHref="/discover"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-500">
          {requests.map(request => (
            <UserCard 
              key={request._id} 
              user={request.user} 
              actionType="sent"
              request={request}
              matchPercentage={getMatchPercentage(request.user)}
              onActionComplete={(action) => handleActionComplete(action, request.user._id || request.user.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
