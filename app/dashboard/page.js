import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import Match from "@/models/Match";
import Session from "@/models/Session";
import Notification from "@/models/Notification";
import Interest from "@/models/Interest"; // Add Interest model
import DashboardClient from "./DashboardClient";
import Recommendations from "./Recommendations";
import RecommendationsSkeleton from "./RecommendationsSkeleton";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  await connectToDatabase();
  const currentUser = await User.findOne({ email: session.user.email }).lean();

  if (!currentUser) {
    redirect("/login");
  }

  // Fetch all necessary data in parallel
  const [matches, allSessions, recentNotifs, pendingRequests] = await Promise.all([
    Match.find({ users: currentUser._id }).lean(),
    Session.find({ users: currentUser._id })
      .populate("users", "name image")
      .populate("requestedBy", "name")
      .lean(),
    Notification.find({ userId: currentUser._id })
      .sort({ createdAt: -1 })
      .limit(20) // Fetch a bit more to ensure we have enough after deduping
      .lean(),
    Interest.find({ toUserId: currentUser._id, status: "pending" })
      .populate("fromUserId", "name image")
      .sort({ createdAt: -1 })
      .lean()
  ]);

  // Process Stats
  const activeSessionsCount = allSessions.filter(s => s.status === "accepted").length;
  const completedCount = allSessions.filter(s => s.status === "completed").length;
  
  // Calculate unread messages (from notifications)
  const unreadMessagesCount = recentNotifs.filter(n => !n.read && n.type === 'message').length;

  const stats = {
    matches: matches.length,
    activeSessions: activeSessionsCount,
    completedSessions: completedCount,
    pendingRequests: pendingRequests.length,
    unreadMessages: unreadMessagesCount,
    hasSessions: allSessions.length > 0
  };

  // Logic for Next Session Focus Card - keep if needed or replace, but we pass data down
  const nowTime = new Date();
  const upcoming = allSessions
    .filter(s => s.status === "accepted")
    .sort((a, b) => new Date(a.date) - new Date(b.date));
  
  const nextSessionRaw = upcoming.length > 0 ? upcoming[0] : null;

  let nextSession = null;
  if (nextSessionRaw) {
    const otherUser = nextSessionRaw.users.find(u => u._id.toString() !== currentUser._id.toString());
    const sessionDate = new Date(nextSessionRaw.date);
    const dateStr = sessionDate.toISOString().split('T')[0];
    const sessionDateTime = new Date(`${dateStr}T${nextSessionRaw.time}`);
    
    const isToday = sessionDate.toDateString() === nowTime.toDateString();
    const isUpcoming = sessionDateTime > nowTime;
    const diffHours = (sessionDateTime - nowTime) / (1000 * 60 * 60);
    const isStartingSoon = diffHours <= 24 && diffHours > 0;

    nextSession = {
      ...nextSessionRaw,
      otherUser,
      isToday,
      isUpcoming,
      isStartingSoon,
      sessionDateTime
    };
  }

  // Make sure IDs are strings for client components
  const serializedUser = {
    ...currentUser,
    _id: currentUser._id.toString()
  };

  const serializedNotifs = recentNotifs.map(n => ({
    ...n,
    _id: n._id.toString(),
    userId: n.userId.toString(),
    refId: n.refId?.toString()
  }));

  const serializedPending = pendingRequests.map(p => ({
    ...p,
    _id: p._id.toString(),
    fromUserId: p.fromUserId ? {
      ...p.fromUserId,
      _id: p.fromUserId._id.toString()
    } : null,
    toUserId: p.toUserId.toString()
  }));

  return (
    <DashboardClient 
      currentUser={serializedUser} 
      stats={stats} 
      recentNotifs={serializedNotifs}
      pendingRequestsData={serializedPending}
      nextSession={nextSession}
    >
      <Suspense fallback={<RecommendationsSkeleton />}>
        <Recommendations currentUser={serializedUser} />
      </Suspense>
    </DashboardClient>
  );
}
