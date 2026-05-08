"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { 
  User, 
  Bell, 
  Lock, 
  Eye, 
  Palette, 
  Shield, 
  ChevronRight,
  LogOut,
  Mail,
  Smartphone,
  Globe,
  Moon,
  Sun,
  Monitor,
  Check,
  AlertCircle
} from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import { cache } from "@/lib/cache";
import { useToast } from "@/components/ui/Toast";

const SECTIONS = [
  { id: "account", label: "Account", icon: User, color: "text-blue-500", bg: "bg-blue-50" },
  { id: "notifications", label: "Notifications", icon: Bell, color: "text-amber-500", bg: "bg-amber-50" },
  { id: "privacy", label: "Privacy", icon: Eye, color: "text-emerald-500", bg: "bg-emerald-50" },
  { id: "appearance", label: "Appearance", icon: Palette, color: "text-purple-500", bg: "bg-purple-50" },
  { id: "security", label: "Security", icon: Shield, color: "text-red-500", bg: "bg-red-50" },
];

export default function SettingsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { showToast } = useToast();

  const [activeSection, setActiveSection] = useState("account");
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(cache.profile || null);

  // Settings State (Persisted in localStorage for demo)
  const [settings, setSettings] = useState({
    emailNotifications: true,
    requestNotifications: true,
    matchNotifications: true,
    messageNotifications: true,
    sessionReminders: true,
    profileVisibility: "public",
    showOnlineStatus: true,
    allowDirectMessages: true,
    theme: "system",
  });

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated") {
      if (!cache.profile) {
        fetch("/api/users/profile")
          .then(res => res.json())
          .then(data => {
            setProfile(data);
            cache.profile = data;
          })
          .finally(() => setLoading(false));
      } else {
        setProfile(cache.profile);
        setLoading(false);
      }

      // Load settings from localStorage
      const saved = localStorage.getItem("ss_settings");
      if (saved) {
        setSettings(prev => ({ ...prev, ...JSON.parse(saved) }));
      }
    }
  }, [status, router]);

  const updateSetting = (key, value) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    localStorage.setItem("ss_settings", JSON.stringify(newSettings));
    showToast("Setting updated", "success");

    // Apply theme immediately
    if (key === "theme") {
      applyTheme(value);
    }
  };

  const applyTheme = (theme) => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else if (theme === "light") {
      document.documentElement.classList.remove("dark");
    } else {
      const isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      document.documentElement.classList.toggle("dark", isDark);
    }
  };

  if (loading || status === "loading") {
    return (
      <div className="max-w-6xl mx-auto p-4 sm:p-8 flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 rounded-full border-4 border-slate-200 border-t-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-8 space-y-8 pb-24 lg:pb-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Settings</h1>
        <p className="text-slate-500 font-medium mt-1">Manage your account and preferences.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Nav */}
        <div className="lg:w-64 shrink-0 flex flex-row lg:flex-col overflow-x-auto lg:overflow-visible gap-2 pb-4 lg:pb-0 scrollbar-hide">
          {SECTIONS.map(s => {
            const Icon = s.icon;
            const isActive = activeSection === s.id;
            return (
              <button
                key={s.id}
                onClick={() => setActiveSection(s.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition-all whitespace-nowrap ${
                  isActive 
                    ? "bg-slate-900 text-white shadow-lg shadow-slate-900/10" 
                    : "bg-white text-slate-600 border border-slate-100 hover:border-slate-200 hover:bg-slate-50"
                }`}
              >
                <div className={`p-1.5 rounded-lg ${isActive ? "bg-white/10" : s.bg + " " + s.color}`}>
                  <Icon size={16} />
                </div>
                {s.label}
              </button>
            );
          })}
        </div>

        {/* Content Area */}
        <div className="flex-1 space-y-6">
          <div className="bg-white rounded-[2rem] border border-slate-100 shadow-soft overflow-hidden">
            {/* Account Section */}
            {activeSection === "account" && (
              <div className="p-6 sm:p-8 space-y-8 animate-in fade-in duration-300">
                <div className="flex items-center gap-6">
                  <Avatar src={profile?.image} name={profile?.name} size="2xl" className="shadow-md" />
                  <div>
                    <h2 className="text-xl font-black text-slate-900 leading-tight">{profile?.name}</h2>
                    <p className="text-slate-500 font-medium text-sm">@{profile?.name?.toLowerCase().replace(/\s/g, '')}</p>
                    <button className="mt-3 text-blue-600 font-bold text-xs uppercase tracking-widest hover:text-blue-700 transition-colors">
                      Change Avatar
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                    <input 
                      type="text" 
                      defaultValue={profile?.name}
                      className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-700 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                    <div className="relative">
                      <input 
                        type="email" 
                        defaultValue={profile?.email}
                        disabled
                        className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-slate-400 cursor-not-allowed"
                      />
                      <div className="absolute right-4 top-1/2 -translate-y-1/2">
                        <Check className="text-emerald-500" size={18} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-50">
                   <h3 className="text-sm font-black text-slate-900 mb-4">Password</h3>
                   <button className="bg-slate-50 text-slate-900 px-6 py-3 rounded-2xl font-bold border border-slate-100 hover:bg-slate-100 transition-all active:scale-95">
                     Update Password
                   </button>
                </div>
              </div>
            )}

            {/* Notifications Section */}
            {activeSection === "notifications" && (
              <div className="p-6 sm:p-8 space-y-8 animate-in fade-in duration-300">
                <div className="space-y-4">
                  <SettingToggle 
                    label="Email Notifications" 
                    desc="Receive community updates via email."
                    checked={settings.emailNotifications}
                    onChange={(v) => updateSetting("emailNotifications", v)}
                  />
                  <SettingToggle 
                    label="Request Notifications" 
                    desc="Notify me when someone wants to connect."
                    checked={settings.requestNotifications}
                    onChange={(v) => updateSetting("requestNotifications", v)}
                  />
                  <SettingToggle 
                    label="Match Notifications" 
                    desc="Notify me when a connection becomes a match."
                    checked={settings.matchNotifications}
                    onChange={(v) => updateSetting("matchNotifications", v)}
                  />
                  <SettingToggle 
                    label="Message Notifications" 
                    desc="Notify me about new chat messages."
                    checked={settings.messageNotifications}
                    onChange={(v) => updateSetting("messageNotifications", v)}
                  />
                  <SettingToggle 
                    label="Session Reminders" 
                    desc="Get reminded about upcoming skill swaps."
                    checked={settings.sessionReminders}
                    onChange={(v) => updateSetting("sessionReminders", v)}
                  />
                </div>
              </div>
            )}

            {/* Privacy Section */}
            {activeSection === "privacy" && (
              <div className="p-6 sm:p-8 space-y-8 animate-in fade-in duration-300">
                <div className="space-y-4">
                   <div className="space-y-2">
                     <label className="text-sm font-black text-slate-900">Profile Visibility</label>
                     <p className="text-xs font-medium text-slate-500 mb-4">Control who can see your profile on the community page.</p>
                     <div className="grid grid-cols-2 gap-3">
                       {["public", "private"].map(v => (
                         <button
                           key={v}
                           onClick={() => updateSetting("profileVisibility", v)}
                           className={`p-4 rounded-2xl border font-bold text-sm capitalize transition-all ${
                             settings.profileVisibility === v 
                               ? "bg-slate-900 text-white border-slate-900" 
                               : "bg-white text-slate-600 border-slate-100 hover:border-slate-200"
                           }`}
                         >
                           {v}
                         </button>
                       ))}
                     </div>
                   </div>

                   <SettingToggle 
                    label="Show Online Status" 
                    desc="Let others see when you are active on the platform."
                    checked={settings.showOnlineStatus}
                    onChange={(v) => updateSetting("showOnlineStatus", v)}
                  />
                  <SettingToggle 
                    label="Allow Direct Messages" 
                    desc="Enable matched users to message you directly."
                    checked={settings.allowDirectMessages}
                    onChange={(v) => updateSetting("allowDirectMessages", v)}
                  />
                </div>
              </div>
            )}

            {/* Appearance Section */}
            {activeSection === "appearance" && (
              <div className="p-6 sm:p-8 space-y-8 animate-in fade-in duration-300">
                <div className="space-y-6">
                  <div className="space-y-3">
                    <label className="text-sm font-black text-slate-900">Theme Mode</label>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { id: "light", icon: Sun, label: "Light" },
                        { id: "dark", icon: Moon, label: "Dark" },
                        { id: "system", icon: Monitor, label: "System" },
                      ].map(t => (
                        <button
                          key={t.id}
                          onClick={() => updateSetting("theme", t.id)}
                          className={`flex flex-col items-center gap-2 p-4 rounded-2xl border transition-all ${
                            settings.theme === t.id 
                              ? "bg-slate-900 text-white border-slate-900" 
                              : "bg-white text-slate-600 border-slate-100 hover:border-slate-200"
                          }`}
                        >
                          <t.icon size={20} />
                          <span className="text-xs font-bold">{t.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                     <label className="text-sm font-black text-slate-900">Accent Color</label>
                     <div className="flex flex-wrap gap-3">
                       {["bg-blue-600", "bg-emerald-600", "bg-purple-600", "bg-amber-600", "bg-red-600", "bg-slate-900"].map(c => (
                         <button key={c} className={`w-10 h-10 rounded-full ${c} ring-offset-2 hover:ring-2 transition-all`} />
                       ))}
                     </div>
                  </div>
                </div>
              </div>
            )}

            {/* Security Section */}
            {activeSection === "security" && (
              <div className="p-6 sm:p-8 space-y-8 animate-in fade-in duration-300">
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-4">
                      <div className="p-2.5 rounded-xl bg-blue-100 text-blue-600">
                        <Mail size={20} />
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900">Email Verification</p>
                        <p className="text-xs font-medium text-slate-500">Your email is verified and secure.</p>
                      </div>
                    </div>
                    <Check className="text-emerald-500" size={20} />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-4">
                      <div className="p-2.5 rounded-xl bg-slate-200 text-slate-600">
                        <Smartphone size={20} />
                      </div>
                      <div>
                        <p className="text-sm font-black text-slate-900">Two-Factor Auth</p>
                        <p className="text-xs font-medium text-slate-500">Add an extra layer of security.</p>
                      </div>
                    </div>
                    <button className="text-blue-600 font-bold text-xs uppercase tracking-widest">Enable</button>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-sm font-black text-slate-900">Recent Sign-ins</h3>
                    <div className="space-y-2">
                       <div className="p-4 bg-white border border-slate-100 rounded-2xl flex items-center justify-between">
                         <div className="flex items-center gap-3">
                           <Globe size={16} className="text-slate-400" />
                           <div>
                             <p className="text-xs font-bold text-slate-800">Chrome on MacOS</p>
                             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Today, 2:45 PM • Active Now</p>
                           </div>
                         </div>
                       </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-between px-2">
             <button className="flex items-center gap-2 text-red-500 font-bold text-sm hover:text-red-600 transition-colors">
               <LogOut size={18} /> Sign Out
             </button>
             <button className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-bold shadow-lg shadow-slate-900/10 hover:bg-slate-800 transition-all active:scale-95">
               Save Changes
             </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function SettingToggle({ label, desc, checked, onChange }) {
  return (
    <div className="flex items-center justify-between p-4 hover:bg-slate-50 rounded-2xl transition-colors group">
      <div className="flex-1 pr-4">
        <p className="text-sm font-black text-slate-900">{label}</p>
        <p className="text-xs font-medium text-slate-500 mt-0.5">{desc}</p>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`w-12 h-6 rounded-full relative transition-all duration-300 ${
          checked ? "bg-blue-600 shadow-inner shadow-blue-800/20" : "bg-slate-200"
        }`}
      >
        <div 
          className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-300 shadow-sm ${
            checked ? "left-7" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}
