"use client";

import { useEffect, useState, useMemo, useCallback, Suspense } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search as SearchIcon, X, Filter, ChevronDown, SlidersHorizontal, Users } from "lucide-react";
import UserCard from '@/components/UserCard';
import Badge from "@/components/ui/Badge";
import Input from "@/components/ui/Input";
import Dropdown from "@/components/ui/Dropdown";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { cache } from "@/lib/cache";

// Debounce hook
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

function DiscoverPageContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // URL Params State
  const initialSearch = searchParams.get('q') || "";
  const initialSort = searchParams.get('sort') || "best";
  const initialFilterOnline = searchParams.get('online') === 'true';
  const initialFilterVerified = searchParams.get('verified') === 'true';

  const [users, setUsers] = useState(cache.users || []);
  const [loading, setLoading] = useState(!cache.users);
  
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const debouncedSearch = useDebounce(searchQuery, 250);
  
  const [sortBy, setSortBy] = useState(initialSort);
  const [filterOnline, setFilterOnline] = useState(initialFilterOnline);
  const [filterVerified, setFilterVerified] = useState(initialFilterVerified);
  const [activeSkillFilter, setActiveSkillFilter] = useState(searchParams.get('skill') || "");

  // Update URL when state changes
  useEffect(() => {
    const params = new URLSearchParams();
    if (debouncedSearch) params.set('q', debouncedSearch);
    if (sortBy !== 'best') params.set('sort', sortBy);
    if (filterOnline) params.set('online', 'true');
    if (filterVerified) params.set('verified', 'true');
    if (activeSkillFilter) params.set('skill', activeSkillFilter);
    
    const newUrl = params.toString() ? `/discover?${params.toString()}` : '/discover';
    router.replace(newUrl, { scroll: false });
  }, [debouncedSearch, sortBy, filterOnline, filterVerified, activeSkillFilter, router]);

  // Fetch Users
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (status === "authenticated") {
      if (cache.users) {
        setUsers(cache.users);
        setLoading(false);
        fetchUsers(); // BG refresh
      } else {
        fetchUsers();
      }
    }
  }, [status, router]);

  const fetchUsers = async () => {
    try {
      // Ensure profile cache exists to calculate matches
      if (!cache.profile) {
        const profileRes = await fetch("/api/users/profile");
        cache.profile = await profileRes.json();
      }

      const res = await fetch("/api/users");
      const data = await res.json();
      if (Array.isArray(data)) {
        cache.users = data;
        setUsers(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSortBy("best");
    setFilterOnline(false);
    setFilterVerified(false);
    setActiveSkillFilter("");
  };

  // Deterministic Mock Helpers
  const getHash = useCallback((id) => {
    if (!id) return 0;
    return String(id).split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  }, []);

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

  // Filter & Sort Logic
  const filteredAndSortedUsers = useMemo(() => {
    let result = [...users];

    // Search Filter
    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      result = result.filter(user => 
        user.name?.toLowerCase().includes(q) ||
        user.username?.toLowerCase().includes(q) ||
        user.bio?.toLowerCase().includes(q) ||
        user.skillsOffered?.some(s => s.toLowerCase().includes(q)) ||
        user.skillsWanted?.some(s => s.toLowerCase().includes(q))
      );
    }

    // Mock Filters
    if (filterOnline) {
      result = result.filter(user => getHash(user._id || user.id) % 3 === 0);
    }
    if (filterVerified) {
      result = result.filter(user => user.emailVerified === true);
    }
    if (activeSkillFilter) {
      result = result.filter(user => 
        user.skillsOffered?.some(s => s.toLowerCase() === activeSkillFilter.toLowerCase())
      );
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === "best") {
        return getMatchPercentage(b) - getMatchPercentage(a);
      } else if (sortBy === "newest") {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      } else if (sortBy === "active") {
        const activeA = getHash(a._id || a.id) % 24;
        const activeB = getHash(b._id || b.id) % 24;
        return activeA - activeB; // Lower hours ago = more recent
      } else if (sortBy === "rated") {
        const ratingA = 4.0 + (getHash(a._id || a.id) % 10) / 10;
        const ratingB = 4.0 + (getHash(b._id || b.id) % 10) / 10;
        return ratingB - ratingA;
      }
      return 0;
    });

    return result;
  }, [users, debouncedSearch, filterOnline, filterVerified, activeSkillFilter, sortBy, getHash, getMatchPercentage]);

  // Extract unique offered skills from all users for the skill filter chips
  const availableSkills = useMemo(() => {
    const skills = new Set();
    users.forEach(u => u.skillsOffered?.forEach(s => skills.add(s)));
    return Array.from(skills).slice(0, 8); // Just show top 8 for UI purposes
  }, [users]);

  // Incoming Interests for Connection Status
  const incomingInterests = cache.notifications
    ?.filter(n => n.type === "interest")
    .map(n => n.refId) || [];

  const sortOptions = [
    { label: "Best Match", onClick: () => setSortBy("best") },
    { label: "Newest Users", onClick: () => setSortBy("newest") },
    { label: "Most Active", onClick: () => setSortBy("active") },
    { label: "Highest Rated", onClick: () => setSortBy("rated") },
  ];

  const sortLabelMap = {
    "best": "Best Match",
    "newest": "Newest Users",
    "active": "Most Active",
    "rated": "Highest Rated"
  };

  return (
    <div className="min-h-screen bg-slate-50/30 pb-20">
      {/* STICKY HEADER & SEARCH */}
      <div className="sticky top-0 z-20 bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm pt-6 pb-4 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">Discover</h1>
              <p className="text-slate-500 font-medium">Find the perfect partner for your next skill swap.</p>
            </div>
            
            <div className="w-full sm:w-80">
              <Input
                placeholder="Search skills, names, keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                icon={<SearchIcon size={18} />}
                containerClassName="mb-0"
                className="bg-slate-50"
                rightElement={searchQuery ? (
                  <button onClick={() => setSearchQuery("")} className="p-1 hover:text-slate-900 focus:outline-none">
                    <X size={16} />
                  </button>
                ) : null}
              />
            </div>
          </div>

          {/* FILTER BAR */}
          <div className="flex items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide -mb-2">
              <span className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 shrink-0 mr-2">
                <Filter size={14} /> Filters
              </span>
              
              <button 
                onClick={() => setFilterOnline(!filterOnline)}
                className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-bold transition-all border ${filterOnline ? 'bg-emerald-50 text-emerald-600 border-emerald-200' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}`}
              >
                Online Now
              </button>

              <button 
                onClick={() => setFilterVerified(!filterVerified)}
                className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-bold transition-all border ${filterVerified ? 'bg-blue-50 text-blue-600 border-blue-200' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}`}
              >
                Verified
              </button>

              <div className="h-4 w-px bg-slate-200 shrink-0 mx-1"></div>

              {availableSkills.map((skill, i) => (
                <button
                  key={i}
                  onClick={() => setActiveSkillFilter(activeSkillFilter === skill ? "" : skill)}
                  className={`shrink-0 px-4 py-1.5 rounded-full text-sm font-bold transition-all border ${activeSkillFilter === skill ? 'bg-slate-800 text-white border-slate-800' : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'}`}
                >
                  {skill}
                </button>
              ))}
            </div>

            <div className="shrink-0 hidden sm:block">
              <Dropdown
                align="right"
                trigger={
                  <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors shadow-sm">
                    <SlidersHorizontal size={14} className="text-slate-400" />
                    {sortLabelMap[sortBy]}
                    <ChevronDown size={14} className="text-slate-400 ml-1" />
                  </button>
                }
                items={sortOptions}
                className="w-48"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 mt-8">
        
        {/* Mobile Sort Dropdown (Visible only on small screens) */}
        <div className="mb-6 sm:hidden flex justify-end">
          <Dropdown
            align="right"
            trigger={
              <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors shadow-sm">
                <SlidersHorizontal size={14} className="text-slate-400" />
                {sortLabelMap[sortBy]}
                <ChevronDown size={14} className="text-slate-400 ml-1" />
              </button>
            }
            items={sortOptions}
          />
        </div>

        {/* LOADING STATE */}
        {loading || status === "loading" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array(6).fill(0).map((_, i) => (
              <div key={i} className="bg-white rounded-3xl p-6 border border-slate-100 flex flex-col gap-4 animate-pulse shadow-soft">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-slate-200" />
                  <div className="flex-1 space-y-3 pt-1">
                    <div className="h-4 bg-slate-200 rounded w-2/3" />
                    <div className="h-3 bg-slate-100 rounded w-1/3" />
                    <div className="h-2 bg-slate-100 rounded w-1/2" />
                  </div>
                </div>
                <div className="space-y-2 mt-4">
                  <div className="h-3 bg-slate-100 rounded w-full" />
                  <div className="h-3 bg-slate-100 rounded w-4/5" />
                </div>
                <div className="mt-4 pt-4 border-t border-slate-50 flex justify-end">
                  <div className="h-10 w-full sm:w-32 bg-slate-100 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredAndSortedUsers.length === 0 ? (
          /* EMPTY STATE */
          <div className="py-12 animate-in fade-in zoom-in-95 duration-500">
            <EmptyState
              icon={<Users className="w-12 h-12 text-slate-400" />}
              title="No partners found"
              description="We couldn't find anyone matching your exact criteria. Try adjusting your filters or search terms."
              actionLabel="Clear Filters"
              actionHref="#"
              onActionClick={(e) => { e.preventDefault(); clearFilters(); }}
            />
          </div>
        ) : (
          /* USER GRID */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-500">
            {filteredAndSortedUsers.map(user => {
              const isIncoming = incomingInterests.includes(user.id || user._id);
              const matchPercentage = getMatchPercentage(user);
              const isCurrentUser = session?.user?.id === (user.id || user._id);
              
              return (
                <UserCard 
                  key={user.id || user._id} 
                  user={{
                    ...user, 
                    connectionStatus: isIncoming ? "incoming" : (user.connectionStatus || undefined)
                  }} 
                  matchPercentage={matchPercentage}
                  isCurrentUser={isCurrentUser}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function DiscoverPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-slate-50/30 flex items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-blue-100 border-t-blue-500 animate-spin"></div>
      </div>
    }>
      <DiscoverPageContent />
    </Suspense>
  );
}
