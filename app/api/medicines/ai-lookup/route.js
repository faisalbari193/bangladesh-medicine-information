import { NextResponse } from "next/server";
import { queryGeminiForMedicine } from "../../../../lib/gemini";

export async function POST(request) {
  try {
    const body = await request.json();
    const searchQuery = body.searchQuery;

    if (!searchQuery || searchQuery.trim().length < 2) {
      return NextResponse.json(
        { error: "Missing or invalid clinical search query." },
        { status: 400 }
      );
    }

    const responseMed = await queryGeminiForMedicine(searchQuery);
    if (responseMed) {
      return NextResponse.json(responseMed);
    } else {
      return NextResponse.json(
        { error: "Unable to map that generic or brand signature." },
        { status: 500 }
      );
    }
  } catch (err) {
    console.error("Direct AI lookup error:", err);
    return NextResponse.json(
      { error: "Internal server processing failure." },
      { status: 500 }
    );
  }
}
