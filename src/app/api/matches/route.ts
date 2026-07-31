import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Match } from "@/models/Match";

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const sport = searchParams.get("sport");
    const format = searchParams.get("format");

    // Build a MongoDB filter object based on the query params sent by the frontend
    const filter: Record<string, string> = {};
    if (sport) filter.sport = sport;
    if (format && format !== "all" && format !== "live") filter.format = format;
    if (format === "live") filter.status = "live";

    const matches = await Match.find(filter).sort({ startTime: -1 }).lean();

    return NextResponse.json({ matches });
  } catch (error) {
    console.error("Error fetching matches:", error);
    return NextResponse.json(
      { error: "Failed to fetch matches" },
      { status: 500 }
    );
  }
}