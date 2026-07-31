import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Match } from "@/models/Match";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ matches: [] });
  }

  await connectDB();
  const user = await User.findOne({ email: session.user.email }).lean();
  if (!user || !user.subscribedMatches?.length) {
    return NextResponse.json({ matches: [] });
  }

  const matches = await Match.find({ _id: { $in: user.subscribedMatches } })
    .sort({ startTime: -1 })
    .lean();

  return NextResponse.json({ matches });
}