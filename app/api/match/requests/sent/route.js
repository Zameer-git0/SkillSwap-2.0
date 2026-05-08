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

    const interests = await Interest.find({ fromUser: currentUser._id })
      .populate("toUser", "name image bio skillsOffered skillsWanted")
      .sort({ createdAt: -1 });

    // Handle migration: if status is undefined, treat as "accepted"
    const formatted = interests.map(interest => {
      const status = interest.status || "accepted";
      return {
        _id: interest._id,
        status: status,
        createdAt: interest.createdAt,
        user: interest.toUser
      };
    }).filter(i => i.user != null);

    return new Response(JSON.stringify(formatted), { status: 200 });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}
