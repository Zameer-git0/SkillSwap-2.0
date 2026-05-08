import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import Interest from "@/models/Interest";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });

    await connectToDatabase();
    
    const currentUser = await User.findOne({ email: session.user.email });
    if (!currentUser) return new Response(JSON.stringify({ error: "User not found" }), { status: 404 });

    // Only get pending received requests. 
    // Existing interests without a status are treated as "accepted", so they won't appear here (they appear in Matches).
    const interests = await Interest.find({ toUser: currentUser._id, status: "pending" })
      .populate("fromUser", "name image bio skillsOffered skillsWanted")
      .sort({ createdAt: -1 });

    const formatted = interests.map(interest => {
      return {
        _id: interest._id,
        status: interest.status,
        createdAt: interest.createdAt,
        user: interest.fromUser
      };
    }).filter(i => i.user != null);

    return new Response(JSON.stringify(formatted), { status: 200 });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}
