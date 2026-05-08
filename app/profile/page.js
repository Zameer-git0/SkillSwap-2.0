"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Edit2, Save, X, BadgeCheck, MapPin, Calendar, Zap,
  BookOpen, Users, Camera, ChevronRight, AlertCircle
} from "lucide-react";
import { cache } from "@/lib/cache";
import { useToast } from "@/components/ui/Toast";

// ── Profile Completion ────────────────────────────────────────────────
function calcCompletion(profile) {
  if (!profile) return 0;
  let score = 0;
  if (profile.name)   score += 20;
  if (profile.image)  score += 20;
  if (profile.bio)    score += 20;
  if (profile.skillsOffered?.length > 0) score += 20;
  if (profile.skillsWanted?.length  > 0) score += 20;
  return score;
}

// ── Skill Chip ────────────────────────────────────────────────────────
function SkillChip({ skill, variant = "blue" }) {
  const colors = {
    blue:    "bg-blue-50 text-blue-600 border-blue-100 hover:bg-blue-100",
    emerald: "bg-emerald-50 text-emerald-600 border-emerald-100 hover:bg-emerald-100",
  };
  return (
    <span className={`px-4 py-2 rounded-xl text-sm font-bold border transition-colors cursor-default ${colors[variant]}`}>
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

// ── Main Page ─────────────────────────────────────────────────────────
export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [profile, setProfile] = useState(cache.profile || null);
  const [isLoading, setIsLoading] = useState(!cache.profile);
  const [editMode, setEditMode] = useState(false);

  const [formData, setFormData] = useState({
    name: cache.profile?.name || "",
    bio: cache.profile?.bio || "",
    skillsOffered: Array.isArray(cache.profile?.skillsOffered) ? cache.profile.skillsOffered.join(", ") : "",
    skillsWanted:  Array.isArray(cache.profile?.skillsWanted)  ? cache.profile.skillsWanted.join(", ")  : "",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const { showToast } = useToast();

  const mapProfileToState = useCallback((data) => {
    setProfile(data);
    setFormData({
      name:          data.name || session?.user?.name || "",
      bio:           data.bio || "",
      skillsOffered: Array.isArray(data.skillsOffered) ? data.skillsOffered.join(", ") : "",
      skillsWanted:  Array.isArray(data.skillsWanted)  ? data.skillsWanted.join(", ")  : "",
    });
  }, [session?.user?.name]);

  const fetchProfile = useCallback(async () => {
    try {
      const res = await fetch("/api/users/profile");
      const data = await res.json();
      if (data && !data.error) {
        cache.profile = data;
        mapProfileToState(data);
        if (!data.bio || !data.skillsOffered?.length || !data.skillsWanted?.length) {
          router.push("/onboarding");
        }
      } else {
        router.push("/onboarding");
      }
    } catch (err) {
      console.error("Failed to load profile:", err);
    } finally {
      setIsLoading(false);
    }
  }, [mapProfileToState, router]);

  useEffect(() => {
    if (status === "unauthenticated") { router.push("/login"); return; }
    if (status === "authenticated") {
      if (cache.profile) {
        mapProfileToState(cache.profile);
        setIsLoading(false);
        fetchProfile();
      } else {
        fetchProfile();
      }
    }
  }, [status, router, fetchProfile, mapProfileToState]);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    if (!formData.bio.trim()) return setErrorMsg("Bio is required.");
    const offered = formData.skillsOffered.split(",").map(s => s.trim()).filter(Boolean);
    if (!offered.length)     return setErrorMsg("At least 1 skill offered is required.");
    const wanted  = formData.skillsWanted.split(",").map(s => s.trim()).filter(Boolean);
    if (!wanted.length)      return setErrorMsg("At least 1 skill wanted is required.");

    setIsSaving(true);
    try {
      const res = await fetch("/api/users/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const result = await res.json();
      if (result.success) {
        cache.profile = null;
        showToast("Profile saved successfully!", "success");
        setEditMode(false);
        fetchProfile();
        router.refresh();
      } else {
        setErrorMsg("Failed to save: " + result.error);
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("An error occurred while saving.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading || status === "loading") {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6 animate-pulse">
        <div className="bg-white rounded-3xl h-64 border border-slate-100 shadow-soft" />
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-3xl h-40 border border-slate-100 shadow-soft" />
          <div className="bg-white rounded-3xl h-40 border border-slate-100 shadow-soft" />
        </div>
      </div>
    );
  }

  const offeredSkills = formData.skillsOffered.split(",").map(s => s.trim()).filter(Boolean);
  const wantedSkills  = formData.skillsWanted.split(",").map(s => s.trim()).filter(Boolean);
  const completion    = calcCompletion(profile);
  const memberSince   = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString(undefined, { month: "long", year: "numeric" })
    : "Recently joined";

  if (!editMode) return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6 pb-20 lg:pb-8">

      {/* HERO CARD */}
      <div className="bg-white rounded-3xl shadow-soft border border-slate-100 overflow-hidden">
        {/* Cover gradient */}
        <div className="h-32 bg-gradient-to-r from-blue-600 to-violet-600 relative">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }} />
        </div>

        <div className="px-6 sm:px-8 pb-8">
          {/* Avatar row */}
          <div className="flex items-end justify-between -mt-16 mb-6">
            <div className="relative group">
              <div className="w-28 h-28 rounded-3xl bg-white p-1.5 shadow-lg ring-4 ring-white">
                <div className="w-full h-full rounded-[1.25rem] bg-gradient-to-br from-blue-50 to-slate-100 flex items-center justify-center text-blue-600 text-4xl font-black overflow-hidden relative">
                  {profile?.image && !profile.image.includes('ui-avatars') ? (
                    <img src={profile.image} alt={profile.name} className="w-full h-full object-cover" />
                  ) : (
                    profile?.name?.charAt(0)?.toUpperCase() || "?"
                  )}
                </div>
              </div>
            </div>
            <button
              onClick={() => setEditMode(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all active:scale-95 shadow-sm text-sm"
            >
              <Edit2 size={15} /> Edit Profile
            </button>
          </div>

          {/* Name + Bio */}
          <div className="space-y-3">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">{formData.name}</h1>
                {profile?.emailVerified && <BadgeCheck size={22} className="text-blue-500" />}
              </div>
              <p className="text-slate-400 font-bold text-sm mt-0.5">@{profile?.name?.toLowerCase().split(' ')[0]}</p>
            </div>
            <p className="text-slate-600 font-medium leading-relaxed">
              {formData.bio || "No bio added yet."}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-sm font-bold text-slate-500 pt-1">
              <span className="flex items-center gap-1.5"><MapPin size={14} className="text-slate-400" />Global</span>
              <span className="flex items-center gap-1.5"><Calendar size={14} className="text-slate-400" />Joined {memberSince}</span>
            </div>
          </div>

          {/* Profile Completion */}
          <div className="mt-6 p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-black uppercase tracking-widest text-slate-400">Profile Completion</span>
              <span className="text-xs font-black text-slate-700">{completion}%</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2">
              <div
                className="h-2 rounded-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all duration-700"
                style={{ width: `${completion}%` }}
              />
            </div>
            {completion < 100 && (
              <p className="text-xs font-bold text-slate-400 mt-2 flex items-center gap-1">
                <AlertCircle size={11} /> Complete your profile to increase your chances of matching.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* TRUST BADGES */}
      <div className="bg-white rounded-3xl shadow-soft border border-slate-100 p-6">
        <h2 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">Trust Indicators</h2>
        <div className="flex flex-wrap gap-2">
          <TrustBadge icon={BadgeCheck} label="Email Verified" active={!!profile?.emailVerified} color="blue" />
          <TrustBadge icon={Users}      label="Profile Complete" active={completion >= 80}          color="emerald" />
          <TrustBadge icon={BookOpen}   label="Active Learner"   active={wantedSkills.length > 0}   color="amber" />
          <TrustBadge icon={Zap}        label="Skill Teacher"    active={offeredSkills.length > 0}   color="purple" />
        </div>
      </div>

      {/* SKILLS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl shadow-soft border border-slate-100 p-6">
          <h2 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
            <span className="w-5 h-5 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 text-xs">🎓</span>
            Can Teach
          </h2>
          {offeredSkills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {offeredSkills.map((s, i) => <SkillChip key={i} skill={s} variant="blue" />)}
            </div>
          ) : (
            <p className="text-slate-400 text-sm font-medium italic">No skills added yet.</p>
          )}
        </div>
        <div className="bg-white rounded-3xl shadow-soft border border-slate-100 p-6">
          <h2 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4 flex items-center gap-2">
            <span className="w-5 h-5 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-600 text-xs">🌱</span>
            Wants to Learn
          </h2>
          {wantedSkills.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {wantedSkills.map((s, i) => <SkillChip key={i} skill={s} variant="emerald" />)}
            </div>
          ) : (
            <p className="text-slate-400 text-sm font-medium italic">No skills added yet.</p>
          )}
        </div>
      </div>

      {/* Stats Row */}
      <div className="bg-white rounded-3xl shadow-soft border border-slate-100 p-6 grid grid-cols-3 divide-x divide-slate-100">
        {[
          { label: "Skills", value: offeredSkills.length + wantedSkills.length },
          { label: "Offered", value: offeredSkills.length },
          { label: "Wanted",  value: wantedSkills.length  },
        ].map(({ label, value }) => (
          <div key={label} className="text-center px-4 first:pl-0 last:pr-0">
            <p className="text-2xl font-black text-slate-900">{value}</p>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Bottom CTA */}
      <button
        onClick={() => setEditMode(true)}
        className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-4 rounded-2xl font-black shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all active:scale-95 text-base"
      >
        <Edit2 size={18} /> Edit Profile <ChevronRight size={16} className="ml-auto opacity-50" />
      </button>
    </div>
  );

  // ── EDIT MODE ─────────────────────────────────────────────────────
  return (
    <div className="max-w-3xl mx-auto px-4 py-8 pb-20 lg:pb-8">
      <div className="bg-white rounded-3xl shadow-soft border border-slate-100 overflow-hidden">
        {/* Edit Header */}
        <div className="flex items-center justify-between p-6 sm:p-8 border-b border-slate-100">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Edit Profile</h1>
            <p className="text-slate-400 text-sm font-medium mt-0.5">Update your info and skills</p>
          </div>
          <button
            onClick={() => setEditMode(false)}
            className="p-2 text-slate-400 hover:bg-slate-50 rounded-xl transition-colors"
          >
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
          {errorMsg && (
            <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-2xl text-sm font-bold flex items-center gap-2">
              <AlertCircle size={16} /> {errorMsg}
            </div>
          )}

          {/* Avatar placeholder */}
          <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <div className="w-16 h-16 rounded-2xl bg-white border-2 border-slate-200 flex items-center justify-center text-slate-400">
              <Camera size={24} />
            </div>
            <div>
              <p className="font-bold text-slate-700 text-sm">Profile Photo</p>
              <p className="text-slate-400 text-xs font-medium mt-0.5">Avatar synced from your Google account or email provider.</p>
            </div>
          </div>

          {/* Name */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Display Name</label>
              <span className="text-[10px] font-bold text-slate-300">{formData.name.length}/60</span>
            </div>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              maxLength={60}
              disabled={isSaving}
              className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 font-semibold text-slate-800 transition-all disabled:opacity-60"
              placeholder="Your display name"
              required
            />
          </div>

          {/* Bio */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Bio</label>
              <span className="text-[10px] font-bold text-slate-300">{formData.bio.length}/300</span>
            </div>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              rows={4}
              maxLength={300}
              disabled={isSaving}
              className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 font-semibold text-slate-800 resize-none leading-relaxed transition-all disabled:opacity-60"
              placeholder="Tell others about yourself, your background, and what you love to learn..."
              required
            />
          </div>

          {/* Skills Offered */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Skills I Can Teach</label>
            <input
              type="text"
              name="skillsOffered"
              value={formData.skillsOffered}
              onChange={handleChange}
              disabled={isSaving}
              className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 font-semibold text-slate-800 transition-all disabled:opacity-60"
              placeholder="React, Python, Guitar, Cooking..."
              required
            />
            {formData.skillsOffered && (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {formData.skillsOffered.split(",").map(s => s.trim()).filter(Boolean).map((s, i) => (
                  <span key={i} className="px-3 py-1 bg-blue-50 text-blue-600 rounded-lg text-xs font-bold border border-blue-100">{s}</span>
                ))}
              </div>
            )}
          </div>

          {/* Skills Wanted */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Skills I Want to Learn</label>
            <input
              type="text"
              name="skillsWanted"
              value={formData.skillsWanted}
              onChange={handleChange}
              disabled={isSaving}
              className="w-full px-5 py-4 rounded-2xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500 font-semibold text-slate-800 transition-all disabled:opacity-60"
              placeholder="Spanish, Photography, Machine Learning..."
              required
            />
            {formData.skillsWanted && (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {formData.skillsWanted.split(",").map(s => s.trim()).filter(Boolean).map((s, i) => (
                  <span key={i} className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-xs font-bold border border-emerald-100">{s}</span>
                ))}
              </div>
            )}
          </div>

          {/* Sticky Action Bar */}
          <div className="sticky bottom-0 pt-4 pb-2 bg-white border-t border-slate-100 -mx-8 px-8 -mb-8 mt-8">
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                disabled={isSaving}
                onClick={() => setEditMode(false)}
                className="py-4 rounded-2xl font-black text-slate-600 bg-slate-100 hover:bg-slate-200 transition-all active:scale-95 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="py-4 rounded-2xl font-black text-white bg-blue-600 hover:bg-blue-700 transition-all active:scale-95 shadow-lg shadow-blue-600/20 disabled:opacity-70 flex items-center justify-center gap-2"
              >
                {isSaving ? (
                  <><div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" /> Saving...</>
                ) : (
                  <><Save size={17} /> Save Profile</>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
