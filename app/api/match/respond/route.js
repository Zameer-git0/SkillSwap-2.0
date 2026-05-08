import { getServerSession } from "next-auth/next";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import connectToDatabase from "@/lib/mongodb";
import mongoose from "mongoose";
import User from "@/models/User";
import Interest from "@/models/Interest";
import Match from "@/models/Match";
import Notification from "@/models/Notification";

export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });

    const { targetUserId, action } = await request.json();
    if (!targetUserId || !action) {
      return new Response(JSON.stringify({ error: "Target User ID and action are required" }), { status: 400 });
    }

    if (!["accept", "decline", "cancel"].includes(action)) {
      return new Response(JSON.stringify({ error: "Invalid action" }), { status: 400 });
    }

    await connectToDatabase();

    const currentUser = await User.findOne({ email: session.user.email });
    if (!currentUser) return new Response(JSON.stringify({ error: "User not found" }), { status: 404 });

    const currentObjectId = new mongoose.Types.ObjectId(currentUser._id);
    const targetObjectId = new mongoose.Types.ObjectId(targetUserId);

    let interest;

    if (action === "cancel") {
      // Current user is the sender
      interest = await Interest.findOne({ fromUser: currentObjectId, toUser: targetObjectId, status: { $in: ["pending", undefined] } });
      if (!interest) {
        return new Response(JSON.stringify({ error: "Pending request not found" }), { status: 404 });
      }
      
      // Delete the request
      await Interest.deleteOne({ _id: interest._id });

      // Also delete the notification sent to the target user if they haven't seen it yet
      await Notification.deleteMany({
        userId: targetObjectId,
        type: "interest",
        refId: currentObjectId.toString()
      });

      return new Response(JSON.stringify({ message: "Request cancelled successfully" }), { status: 200 });
    } 

    if (action === "decline") {
      // Current user is the receiver
      // To support migration, undefined status is treated as "accepted", so they can't decline it. They can only decline pending.
      interest = await Interest.findOne({ fromUser: targetObjectId, toUser: currentObjectId, status: "pending" });
      
      if (!interest) {
        return new Response(JSON.stringify({ error: "Pending request not found" }), { status: 404 });
      }

      interest.status = "rejected";
      await interest.save();

      // Optional notification
      try {
        await Notification.create({
          userId: targetObjectId,
          type: "rejected",
          message: `${currentUser.name} declined your request`,
          refType: "profile",
          refId: currentObjectId.toString(),
          read: false
        });
      } catch (e) {
        console.error("Failed to send decline notification", e);
      }

      return new Response(JSON.stringify({ message: "Request declined" }), { status: 200 });
    }

    if (action === "accept") {
      // Current user is the receiver
      interest = await Interest.findOne({ 
        fromUser: targetObjectId, 
        toUser: currentObjectId,
        $or: [{ status: "pending" }, { status: { $exists: false } }] // Migration safe: undefined treated as accepted/pending to allow match creation if they somehow hit accept
      });

      if (!interest) {
        return new Response(JSON.stringify({ error: "Request not found" }), { status: 404 });
      }

      interest.status = "accepted";
      await interest.save();

      // Create match if not exists
      let existingMatch = await Match.findOne({
        users: { $all: [currentObjectId, targetObjectId] }
      });
      
      if (!existingMatch) {
        existingMatch = await Match.create({ users: [currentObjectId, targetObjectId] });
        
        try {
          await Notification.insertMany([
            {
              userId: currentObjectId,
              type: "match",
              message: `You are now connected with ${interest.fromUser?.name || 'them'} 🎉`,
              read: false,
              refType: "match",
              refId: existingMatch._id.toString()
            },
            {
              userId: targetObjectId,
              type: "match",
              message: `${currentUser.name} accepted your request 🎉`,
              read: false,
              refType: "match",
              refId: existingMatch._id.toString()
            }
          ]);
        } catch (error) {
          console.error("Match notification failed", error);
        }
      }

      return new Response(JSON.stringify({ message: "Request accepted", matchId: existingMatch._id }), { status: 200 });
    }

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
}
