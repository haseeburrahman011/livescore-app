import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";

// GET — returns the list of match IDs the logged-in user follows
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ matchIds: [] });
  }

  await connectDB();
  const user = await User.findOne({ email: session.user.email }).lean();

  return NextResponse.json({
    matchIds: (user?.subscribedMatches || []).map((id: unknown) => String(id)),
  });
}

// POST — toggle following a match on/off for the logged-in user
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "You must be logged in to follow a match" }, { status: 401 });
  }

  const { matchId } = await req.json();
  if (!matchId) {
    return NextResponse.json({ error: "matchId is required" }, { status: 400 });
  }

  await connectDB();
  const user = await User.findOne({ email: session.user.email });
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const alreadyFollowing = user.subscribedMatches.some((id: unknown) => String(id) === matchId);

  if (alreadyFollowing) {
    user.subscribedMatches = user.subscribedMatches.filter((id: unknown) => String(id) !== matchId);
  } else {
    user.subscribedMatches.push(matchId);
  }

  await user.save();

  return NextResponse.json({ following: !alreadyFollowing });
}