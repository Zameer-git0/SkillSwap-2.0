import React from "react";
import Link from "next/link";
import { UserPlus, Star } from "lucide-react";
import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import Avatar from "@/components/ui/Avatar";
import Button from "@/components/ui/Button";

export default async function Recommendations({ currentUser }) {
  await connectToDatabase();

  // Try to find users offering what current user wants
  const skillsWanted = currentUser.skillsWanted || [];
  
  let recommendedUsers = [];

  if (skillsWanted.length > 0) {
    recommendedUsers = await User.find({
      _id: { $ne: currentUser._id },
      skillsOffered: { $in: skillsWanted }
    })
    .limit(3)
    .lean();
  }

  // Fallback to random if not enough matches
  if (recommendedUsers.length < 3) {
    const excludeIds = [currentUser._id, ...recommendedUsers.map(u => u._id)];
    const randomUsers = await User.aggregate([
      { $match: { _id: { $nin: excludeIds } } },
      { $sample: { size: 3 - recommendedUsers.length } }
    ]);
    
    // Aggregate returns raw documents, we need to ensure strings for IDs for client components if needed
    recommendedUsers = [...recommendedUsers, ...randomUsers];
  }

  if (recommendedUsers.length === 0) {
    return (
      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 text-center">
        <p className="text-slate-500 font-medium">No recommendations available yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {recommendedUsers.map((user, i) => {
        // Find matched skills
        const matchCount = user.skillsOffered?.filter(s => skillsWanted.includes(s)).length || 0;
        
        return (
          <div key={user._id.toString()} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between hover:shadow-md transition-shadow group">
            <div className="flex items-center gap-4">
              <Avatar src={user.image} name={user.name} size="md" />
              <div>
                <h4 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors flex items-center gap-2">
                  {user.name}
                  {matchCount > 0 && (
                    <span className="flex items-center text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full uppercase font-black tracking-widest">
                      <Star size={10} className="mr-0.5 fill-amber-700" /> Match
                    </span>
                  )}
                </h4>
                <p className="text-xs text-slate-500 font-medium truncate max-w-[150px] sm:max-w-[200px]">
                  Can teach: {user.skillsOffered?.slice(0, 2).join(", ") || "Various skills"}
                </p>
              </div>
            </div>
            <Link href={`/discover`}>
              <Button variant="outline" size="sm" className="rounded-xl border-slate-200 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200">
                <UserPlus size={16} />
              </Button>
            </Link>
          </div>
        );
      })}
    </div>
  );
}
