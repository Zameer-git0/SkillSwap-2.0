"use client";

import { useEffect, useState, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { 
  Bell, 
  CheckCircle2, 
  MessageSquare, 
  UserPlus, 
  Calendar, 
  Search, 
  Filter,
  MoreVertical,
  Trash2,
  CheckCircle,
  Clock,
  ChevronRight
} from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import { cache } from "@/lib/cache";
import EmptyState from "@/components/ui/EmptyState";
import { formatTime } from "@/lib/formatTime";
import { useToast } from "@/components/ui/Toast";

const NOTIFICATION_TYPES = {
  request: { icon: UserPlus, color: "text-blue-500", bg: "bg-blue-50" },
  match: { icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-50" },
  message: { icon: MessageSquare, color: "text-purple-500", bg: "bg-purple-50" },
  session: { icon: Calendar, color: "text-amber-500", bg: "bg-amber-50" },
};

export default function NotificationsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { showToast } = useToast();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const fetchNotifications = async () => {
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
        cache.notifications = data.notifications || [];
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated") {
      fetchNotifications();
    }
  }, [status, router]);

  const markAllAsRead = async () => {
    try {
      const res = await fetch("/api/notifications", { method: "PATCH" });
      if (res.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        showToast("All notifications marked as read", "success");
      }
    } catch (err) {
      showToast("Failed to mark all as read", "error");
    }
  };

  const deleteNotification = (id) => {
    // UI only as requested
    setNotifications(prev => prev.filter(n => n._id !== id));
    showToast("Notification removed", "info");
  };

  const filteredNotifications = useMemo(() => {
    return notifications.filter(n => {
      const matchesSearch = n.message?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFilter = activeFilter === "all" || n.type === activeFilter;
      return matchesSearch && matchesFilter;
    });
  }, [notifications, searchQuery, activeFilter]);

  const groupedNotifications = useMemo(() => {
    const today = [];
    const yesterday = [];
    const earlier = [];

    const now = new Date();
    const oneDay = 24 * 60 * 60 * 1000;

    filteredNotifications.forEach(n => {
      const date = new Date(n.createdAt);
      const diff = now - date;

      if (diff < oneDay && date.getDate() === now.getDate()) {
        today.push(n);
      } else if (diff < 2 * oneDay) {
        yesterday.push(n);
      } else {
        earlier.push(n);
      }
    });

    return { today, yesterday, earlier };
  }, [filteredNotifications]);

  if (loading || status === "loading") {
    return (
      <div className="max-w-4xl mx-auto p-4 sm:p-8 space-y-6">
        <div className="h-8 w-48 bg-slate-200 rounded-lg animate-pulse mb-8" />
        <div className="space-y-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-24 bg-white rounded-3xl border border-slate-100 animate-pulse shadow-soft" />
          ))}
        </div>
      </div>
    );
  }

  const hasNotifications = notifications.length > 0;

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-8 space-y-8 pb-24 lg:pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Notifications</h1>
          <p className="text-slate-500 font-medium mt-1">Stay updated with your community.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={markAllAsRead}
            disabled={!hasNotifications}
            className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors disabled:opacity-50"
          >
            <CheckCircle size={16} />
            Mark all as read
          </button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col gap-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search notifications..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-500 font-medium transition-all shadow-sm"
          />
        </div>
        
        <div className="flex overflow-x-auto scrollbar-hide gap-2 pb-2">
          {["all", "request", "match", "message", "session"].map(filter => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-5 py-2.5 rounded-full text-sm font-bold capitalize transition-all whitespace-nowrap ${
                activeFilter === filter
                  ? "bg-slate-900 text-white shadow-lg"
                  : "bg-white text-slate-600 border border-slate-200 hover:border-slate-300"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Notifications List */}
      {!hasNotifications ? (
        <EmptyState
          icon={<Bell className="text-slate-300" size={48} />}
          title="No notifications yet"
          description="We'll let you know when something exciting happens."
          actionLabel="Explore Community"
          actionHref="/discover"
        />
      ) : filteredNotifications.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-slate-500 font-medium">No notifications match your search/filter.</p>
        </div>
      ) : (
        <div className="space-y-10">
          <NotificationGroup label="Today" items={groupedNotifications.today} onDelete={deleteNotification} />
          <NotificationGroup label="Yesterday" items={groupedNotifications.yesterday} onDelete={deleteNotification} />
          <NotificationGroup label="Earlier" items={groupedNotifications.earlier} onDelete={deleteNotification} />
        </div>
      )}
    </div>
  );
}

function NotificationGroup({ label, items, onDelete }) {
  if (!items.length) return null;

  return (
    <div className="space-y-4">
      <h2 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
        {label}
        <span className="text-slate-200 ml-1">—</span>
        <span className="text-[10px] text-slate-300 ml-1 font-bold">{items.length} notifications</span>
      </h2>
      <div className="space-y-3">
        {items.map(n => (
          <NotificationItem key={n._id} n={n} onDelete={onDelete} />
        ))}
      </div>
    </div>
  );
}

function NotificationItem({ n, onDelete }) {
  const typeInfo = NOTIFICATION_TYPES[n.type] || { icon: Bell, color: "text-slate-500", bg: "bg-slate-50" };
  const Icon = typeInfo.icon;

  return (
    <div className={`group relative bg-white rounded-3xl border border-slate-100 p-4 sm:p-5 flex gap-4 transition-all hover:shadow-lg hover:scale-[1.01] ${!n.read ? "ring-2 ring-blue-50 shadow-md" : ""}`}>
      {/* Unread indicator */}
      {!n.read && (
        <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-8 bg-blue-500 rounded-full" />
      )}

      {/* Icon & Avatar */}
      <div className="relative shrink-0">
        <Avatar src={n.senderImage} name={n.senderName} size="lg" className="shadow-sm" />
        <div className={`absolute -bottom-1 -right-1 p-1.5 rounded-xl border-2 border-white shadow-sm ${typeInfo.bg} ${typeInfo.color}`}>
          <Icon size={12} />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-1">
          <p className="text-slate-900 font-bold tracking-tight text-sm sm:text-base leading-tight">
            {n.message}
          </p>
          {!n.read && (
            <span className="bg-blue-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest shadow-sm">
              New
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs font-bold text-slate-400">
          <span className="flex items-center gap-1.5">
            <Clock size={14} />
            {formatTime(n.createdAt)}
          </span>
          <span className="flex items-center gap-1.5 capitalize">
            <span className={`w-1.5 h-1.5 rounded-full ${typeInfo.color.replace('text-', 'bg-')}`} />
            {n.type}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="shrink-0 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onDelete(n._id)}
          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
          title="Delete"
        >
          <Trash2 size={18} />
        </button>
        <button
          className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all"
          title="More"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
