"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  UserPlus, MessageCircle, Edit2, MapPin, Calendar,
  Clock, BadgeCheck, Zap, BookOpen, Users, Check, ShieldCheck
} from "lucide-react";
import { cache } from "@/lib/cache";

// ── Helpers ───────────────────────────────────────────────────────────
function calcCompletion(user) {
  if (!user) return 0;
  let score = 0;
  if (user.name)   score += 20;
  if (user.image)  score += 20;
  if (user.bio)    score += 20;
  if (user.skillsOffered?.length > 0) score += 20;
  if (user.skillsWanted?.length  > 0) score += 20;
  return score;
}

function getMatchPercentage(myProfile, theirUser) {
  if (!myProfile?.skillsWanted || !theirUser?.skillsOffered) return 0;
  const myWanted     = myProfile.skillsWanted.map(s => s.toLowerCase());
  const theirOffered = theirUser.skillsOffered.map(s => s.toLowerCase());
  if (!myWanted.length) return 0;
  const overlap = myWanted.filter(s => theirOffered.includes(s)).length;
  const pct = Math.round((overlap / myWanted.length) * 100);
  return Math.min(Math.max(isNaN(pct) ? 0 : pct, 0), 100);
}

function getSharedSkills(myProfile, theirUser) {
  if (!myProfile || !theirUser) return { teach: [], learn: [] };
  const myWanted      = (myProfile.skillsWanted  || []).map(s => s.toLowerCase());
  const myOffered     = (myProfile.skillsOffered || []).map(s => s.toLowerCase());
  const theirOffered  = (theirUser.skillsOffered || []).map(s => s.toLowerCase());
  const theirWanted   = (theirUser.skillsWanted  || []).map(s => s.toLowerCase());
  return {
    teach: theirOffered.filter(s => myWanted.includes(s)),
    learn: theirWanted.filter(s => myOffered.includes(s)),
  };
}

// ── Skill Chip ────────────────────────────────────────────────────────
function SkillChip({ skill, variant = "blue", highlighted = false }) {
  const colors = {
    blue:    highlighted ? "bg-blue-100 text-blue-700 border-blue-300 ring-2 ring-blue-200" : "bg-blue-50 text-blue-600 border-blue-100 hover:bg-blue-100",
    emerald: highlighted ? "bg-emerald-100 text-emerald-700 border-emerald-300 ring-2 ring-emerald-200" : "bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100",
  };
  return (
    <span className={`px-4 py-2 rounded-xl text-sm font-bold border transition-colors cursor-default flex items-center gap-1.5 ${colors[variant]}`}>
      {highlighted && <Check size={11} />}
      {skill}
    </span>
  );
}

// ── Trust Badge ───────────────────────────────────────────────────────
function TrustBadge({ icon: Icon, label, active, color = "blue" }) {
  const colors = {
    blue:    active ? "bg-blue-50 text-blue-600 border-blue-200" : "bg-slate-50 text-slate-400 border-slate-200",
    emerald: active ? "bg-emerald-50 text-emerald-600 border-emerald-200" : "bg-slate-50 text-slate-400 border-slate-200",
    amber:   active ? "bg-amber-50 text-amber-600 border-amber-200" : "bg-slate-50 text-slate-400 border-slate-200",
    purple:  active ? "bg-purple-50 text-purple-600 border-purple-200" : "bg-slate-50 text-slate-400 border-slate-200",
  };
  return (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold transition-all ${colors[color]} ${active ? 'shadow-sm' : 'opacity-60'}`}>
      <Icon size={13} />
      {label}
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────
export default function PublicProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { status } = useSession();

  const [user, setUser] = useState(null);
  const [isOwnProfile, setIsOwnProfile] = useState(false);
  const [loading, setLoading] = useState(true);
  const [interestStatus, setInterestStatus] = useState("idle");

  useEffect(() => {
    if (status === "loading") return;
    if (status === "unauthenticated") { router.push("/login"); return; }

    const fetchUser = async () => {
      try {
        // Ensure my profile is cached
        let myProfile = cache.profile;
        if (!myProfile) {
          const res = await fetch("/api/users/profile");
          myProfile = await res.json();
          if (!myProfile.error) cache.profile = myProfile;
        }

        if (myProfile && (myProfile._id === params.id || myProfile.id === params.id)) {
          setUser(myProfile);
          setIsOwnProfile(true);
          setLoading(false);
          return;
        }

        // Get from users cache
        let otherUsers = cache.users;
        if (!otherUsers) {
          const res = await fetch("/api/users");
          otherUsers = await res.json();
          if (Array.isArray(otherUsers)) cache.users = otherUsers;
        }

        const found = otherUsers?.find(u => u._id === params.id || u.id === params.id);
        if (found) {
          setUser(found);
          setInterestStatus(found.connectionStatus || found.matchStatus || "idle");
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [params.id, status, router]);

  const handleInterest = async () => {
    setInterestStatus("loading");
    try {
      const res = await fetch("/api/match/interest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId: user._id || user.id })
      });
      const data = await res.json();
      if (data.matched) setInterestStatus("matched");
      else if (res.ok)  setInterestStatus("sent");
      else              setInterestStatus("idle");
    } catch {
      setInterestStatus("idle");
    }
  };

  // ── Loading Skeleton ──────────────────────────────────────────────
  if (loading || status === "loading") return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6 animate-pulse">
      <div className="bg-white rounded-3xl h-72 border border-slate-100 shadow-soft" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl h-48 border border-slate-100 shadow-soft" />
        <div className="bg-white rounded-3xl h-48 border border-slate-100 shadow-soft" />
      </div>
      <div className="bg-white rounded-3xl h-48 border border-slate-100 shadow-soft" />
    </div>
  );

  // ── Not Found ──────────────────────────────────────────────────────
  if (!user) return (
    <div className="max-w-4xl mx-auto px-4 py-20 text-center">
      <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <Users size={32} className="text-slate-400" />
      </div>
      <h2 className="text-2xl font-black text-slate-900 mb-2">User not found</h2>
      <p className="text-slate-500 font-medium mb-8">This profile doesn&apos;t exist or has been removed.</p>
      <button
        onClick={() => router.push("/discover")}
        className="px-8 py-3 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-sm"
      >
        Back to Discover
      </button>
    </div>
  );

  // ── Computed Values ────────────────────────────────────────────────
  const username       = user.username || user.name?.toLowerCase().replace(/\s+/g, '');
  const totalSkills    = (user.skillsOffered?.length || 0) + (user.skillsWanted?.length || 0);
  const completion     = calcCompletion(user);
  const matchPct       = isOwnProfile ? 0 : getMatchPercentage(cache.profile, user);
  const shared         = isOwnProfile ? { teach: [], learn: [] } : getSharedSkills(cache.profile, user);
  const memberSince    = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" })
    : "Recently joined";

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6 pb-20 lg:pb-8">

      {/* HERO CARD */}
      <div className="bg-white rounded-3xl shadow-soft border border-slate-100 overflow-hidden">
        {/* Cover */}
        <div className="h-32 bg-gradient-to-r from-blue-600 to-violet-600 relative">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }} />
          {/* Match % chip on cover for non-own profiles */}
          {!isOwnProfile && matchPct > 0 && (
            <div className="absolute top-4 right-4 flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/30 shadow-sm">
              <div className="text-white font-black text-lg leading-none">{matchPct}%</div>
              <div className="text-white/80 text-xs font-bold leading-tight">Match</div>
            </div>
          )}
        </div>

        <div className="px-6 sm:px-8 pb-8">
          {/* Avatar row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between -mt-16 mb-6 gap-4">
            <div className="w-28 h-28 rounded-3xl bg-white p-1.5 shadow-lg ring-4 ring-white shrink-0">
              <div className="w-full h-full rounded-[1.25rem] bg-gradient-to-br from-blue-50 to-slate-100 flex items-center justify-center text-blue-600 text-4xl font-black overflow-hidden">
                {user.image && !user.image.includes('ui-avatars') ? (
                  <img src={user.image} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  user.name?.charAt(0)?.toUpperCase() || "?"
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3 sm:mb-1">
              {isOwnProfile ? (
                <button
                  onClick={() => router.push("/profile")}
                  className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all active:scale-95 shadow-sm text-sm"
                >
                  <Edit2 size={15} /> Edit Profile
                </button>
              ) : (
                <>
                  <button
                    onClick={interestStatus === "idle" ? handleInterest : undefined}
                    disabled={interestStatus !== "idle"}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl font-bold transition-all active:scale-95 shadow-sm text-sm ${
                      interestStatus === "idle"    ? "bg-blue-600 text-white hover:bg-blue-700" :
                      interestStatus === "loading" ? "bg-slate-100 text-slate-400 cursor-not-allowed" :
                      interestStatus === "sent"    ? "bg-slate-100 text-slate-500 cursor-not-allowed" :
                                                     "bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-not-allowed"
                    }`}
                  >
                    {interestStatus === "idle"    && <><UserPlus size={15} /> Connect</>}
                    {interestStatus === "loading" && "Sending..."}
                    {interestStatus === "sent"    && <><Clock size={15} /> Requested</>}
                    {interestStatus === "matched" && <><ShieldCheck size={15} /> Matched!</>}
                  </button>
                  <button
                    onClick={() => router.push(`/messages`)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-slate-100 text-slate-700 rounded-2xl font-bold hover:bg-slate-200 transition-all active:scale-95 shadow-sm text-sm"
                  >
                    <MessageCircle size={15} /> Message
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Name + Bio */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">{user.name}</h1>
              {user.emailVerified && <BadgeCheck size={22} className="text-blue-500" />}
              {totalSkills > 8 && <span className="px-2.5 py-0.5 bg-amber-50 text-amber-600 border border-amber-200 rounded-full text-[10px] font-black uppercase tracking-widest">Power User</span>}
            </div>
            <p className="text-slate-400 font-bold text-sm">@{username}</p>
            <p className="text-slate-600 font-medium leading-relaxed max-w-2xl">{user.bio || "No bio provided."}</p>
            <div className="flex flex-wrap items-center gap-4 text-sm font-bold text-slate-500">
              <span className="flex items-center gap-1.5"><MapPin size={14} className="text-slate-400" />{user.location || "Global"}</span>
              <span className="flex items-center gap-1.5"><Calendar size={14} className="text-slate-400" />Joined {memberSince}</span>
              <span className="flex items-center gap-1.5"><Clock size={14} className="text-slate-400" />Active recently</span>
            </div>
          </div>
        </div>
      </div>

      {/* STATS BAR */}
      <div className="bg-white rounded-3xl shadow-soft border border-slate-100 p-6 grid grid-cols-3 sm:grid-cols-4 divide-x divide-slate-100">
        {[
          { label: "Total Skills", value: totalSkills },
          { label: "Can Teach",    value: user.skillsOffered?.length || 0 },
          { label: "Learning",     value: user.skillsWanted?.length  || 0 },
          { label: "Profile",      value: `${completion}%` },
        ].map(({ label, value }) => (
          <div key={label} className="text-center px-4 first:pl-0 last:pr-0 hidden sm:block first:block last:block">
            <p className="text-xl font-black text-slate-900">{value}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* TRUST INDICATORS */}
      <div className="bg-white rounded-3xl shadow-soft border border-slate-100 p-6">
        <h2 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">Trust Indicators</h2>
        <div className="flex flex-wrap gap-2">
          <TrustBadge icon={BadgeCheck} label="Email Verified"   active={!!user.emailVerified}              color="blue"    />
          <TrustBadge icon={Users}      label="Profile Complete" active={completion >= 80}                   color="emerald" />
          <TrustBadge icon={BookOpen}   label="Active Learner"   active={(user.skillsWanted?.length || 0) > 0}  color="amber"   />
          <TrustBadge icon={Zap}        label="Skill Teacher"    active={(user.skillsOffered?.length || 0) > 0} color="purple"  />
        </div>
      </div>

      {/* SKILLS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl shadow-soft border border-slate-100 p-6">
          <h2 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
            <span className="w-5 h-5 bg-blue-50 rounded-lg flex items-center justify-center text-xs">🎓</span>
            Can Teach
          </h2>
          {user.skillsOffered?.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {user.skillsOffered.map((s, i) => (
                <SkillChip key={i} skill={s} variant="blue" highlighted={shared.teach.includes(s.toLowerCase())} />
              ))}
            </div>
          ) : (
            <p className="text-slate-400 text-sm font-medium italic">No skills listed.</p>
          )}
        </div>
        <div className="bg-white rounded-3xl shadow-soft border border-slate-100 p-6">
          <h2 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
            <span className="w-5 h-5 bg-emerald-50 rounded-lg flex items-center justify-center text-xs">🌱</span>
            Wants to Learn
          </h2>
          {user.skillsWanted?.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {user.skillsWanted.map((s, i) => (
                <SkillChip key={i} skill={s} variant="emerald" highlighted={shared.learn.includes(s.toLowerCase())} />
              ))}
            </div>
          ) : (
            <p className="text-slate-400 text-sm font-medium italic">No skills listed.</p>
          )}
        </div>
      </div>

      {/* SOCIAL PROOF — shared skills callout for non-own profiles */}
      {!isOwnProfile && (shared.teach.length > 0 || shared.learn.length > 0) && (
        <div className="bg-gradient-to-r from-blue-600 to-violet-600 rounded-3xl p-6 text-white shadow-lg shadow-blue-600/20">
          <h2 className="text-xs font-black uppercase tracking-widest text-white/70 mb-3">Why You Match</h2>
          <p className="text-lg font-black mb-4">
            {matchPct}% compatibility with {user.name.split(' ')[0]}
          </p>
          <div className="space-y-3">
            {shared.teach.length > 0 && (
              <div>
                <p className="text-xs font-bold text-white/70 uppercase tracking-widest mb-1.5">They can teach you</p>
                <div className="flex flex-wrap gap-2">
                  {shared.teach.map((s, i) => (
                    <span key={i} className="px-3 py-1.5 bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl text-xs font-bold capitalize">{s}</span>
                  ))}
                </div>
              </div>
            )}
            {shared.learn.length > 0 && (
              <div>
                <p className="text-xs font-bold text-white/70 uppercase tracking-widest mb-1.5">You can teach them</p>
                <div className="flex flex-wrap gap-2">
                  {shared.learn.map((s, i) => (
                    <span key={i} className="px-3 py-1.5 bg-white/20 backdrop-blur-sm border border-white/30 rounded-xl text-xs font-bold capitalize">{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Member Since / Stats footer */}
      <div className="bg-white rounded-3xl shadow-soft border border-slate-100 p-6">
        <h2 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">About</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Member Since</p>
            <p className="text-sm font-black text-slate-800">{memberSince}</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Profile Score</p>
            <p className="text-sm font-black text-slate-800">{completion}%</p>
          </div>
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Total Skills</p>
            <p className="text-sm font-black text-slate-800">{totalSkills} skills listed</p>
          </div>
        </div>
      </div>

    </div>
  );
}
