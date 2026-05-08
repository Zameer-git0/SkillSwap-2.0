import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectToDatabase from "@/lib/mongodb";
import mongoose from "mongoose";
import User from "@/models/User";
import Interest from "@/models/Interest";
import Notification from "@/models/Notification";

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });

    const { targetUserId } = await request.json();
    if (!targetUserId) return new Response(JSON.stringify({ error: "Target User ID is required" }), { status: 400 });

    await connectToDatabase();

    const currentUser = await User.findOne({ email: session.user.email });
    if (!currentUser) return new Response(JSON.stringify({ error: "User not found" }), { status: 404 });

    const currentUserId = currentUser._id.toString();
    const targetUserIdString = targetUserId.toString();

    if (currentUserId === targetUserIdString) {
      return new Response(JSON.stringify({ error: "You cannot send a request to yourself" }), { status: 400 });
    }

    const currentObjectId = new mongoose.Types.ObjectId(currentUserId);
    const targetObjectId = new mongoose.Types.ObjectId(targetUserIdString);

    // Reject redundancy
    const existingInterest = await Interest.findOne({ fromUser: currentObjectId, toUser: targetObjectId });
    if (existingInterest) {
      return new Response(JSON.stringify({ message: "Request already sent", matched: false }), { status: 200 });
    }

    // Persist new interest
    await Interest.create({ 
      fromUser: currentObjectId, 
      toUser: targetObjectId,
      status: "pending"
    });
    console.log("Connection request created");

    try {
      const existingInterestNotif = await Notification.findOne({
        userId: targetObjectId,
        type: "interest",
        refId: currentUserId
      });

      if (!existingInterestNotif) {
        const targetUser = await User.findById(targetObjectId);
        if (targetUser) {
          await Notification.create({
            userId: targetUser._id,
            type: "interest",
            message: `${currentUser.name} sent you a connection request 👀`,
            refType: "requests_received", // Used to be profile, now will redirect to requests-received on frontend if implemented or we can just keep it discover
            refId: currentUser._id.toString(),
            read: false
          });
          console.log("Request notification created");
        }
      }
    } catch (notifError) {
      console.error("Request notification failed:", notifError);
    }

    return new Response(JSON.stringify({ message: "Request sent", matched: false }), { status: 200 });

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}
