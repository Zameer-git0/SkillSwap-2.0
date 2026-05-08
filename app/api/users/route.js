import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import Interest from "@/models/Interest";
import Match from "@/models/Match";

export async function GET(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
    }

    await connectToDatabase();

    // Fetch all users except the logged-in user securely referencing email
    const users = await User.find({ email: { $ne: session.user.email } })
      .select("name username bio image skillsOffered skillsWanted")
      .lean();

    const currentUserObj = await User.findOne({ email: session.user.email }).select("_id");
    const currentUserId = currentUserObj._id;

    // Fetch sent interests to mark status

    const sentInterests = await Interest.find({ fromUser: currentUserId });
    const matches = await Match.find({ users: currentUserId });

    const sentInterestMap = {};
    sentInterests.forEach(i => {
      // Treat undefined as accepted to match the API assumption
      const status = i.status || "accepted";
      sentInterestMap[i.toUser.toString()] = status === "accepted" ? "matched" : "sent";
      // Actually if it's accepted it should be "matched" if there's a match, but let's just use the matches array for absolute truth on matches
      if (status === "pending") {
        sentInterestMap[i.toUser.toString()] = "sent";
      }
    });

    const matchSet = new Set();
    matches.forEach(m => {
      const otherUser = m.users.find(u => u.toString() !== currentUserId.toString());
      if (otherUser) matchSet.add(otherUser.toString());
    });

    // Map _id to text so client can use seamlessly without hydration warnings
    const safeUsers = users.map(u => {
      let connectionStatus = "idle";
      const uid = u._id.toString();
      if (matchSet.has(uid)) {
        connectionStatus = "matched";
      } else if (sentInterestMap[uid]) {
        connectionStatus = sentInterestMap[uid];
      }

      return {
        ...u,
        _id: uid,
        id: uid,
        connectionStatus
      };
    });

    return new Response(JSON.stringify(safeUsers), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error("API USERS ERROR:", error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
