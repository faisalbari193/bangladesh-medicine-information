import { NextResponse } from "next/server";
import { queryGeminiForMedicine } from "../../../lib/gemini";
import { POPULAR_MEDICINES } from "../../../lib/data";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = (searchParams.get("q") || "").trim();

    if (!query || query.length < 2) {
      return NextResponse.json(
        { 
          error: "Invalid or missing search query.", 
          message: "Please provide a brand or generic name query (minimum 2 characters), e.g. api/bangladesh-medicines?q=Napa" 
        },
        { status: 400 }
      );
    }

    // Try finding in our preloaded seed database first for rapid responses (low latency)
    const queryLower = query.toLowerCase();
    const localMatch = POPULAR_MEDICINES.find(
      (m) =>
        m.brandName.toLowerCase() === queryLower ||
        m.genericName.toLowerCase() === queryLower
    );

    if (localMatch) {
      return NextResponse.json({
        source: "local-registry-db",
        accuracy: "verified",
        medicine: localMatch
      });
    }

    // Fallback: Query live Directorate General of Drug Administration (DGDA) references via search-grounded Gemini
    console.log(`Querying Bangladesh pharmaceutical database live for: ${query}`);
    const medicine = await queryGeminiForMedicine(query);

    if (medicine && medicine.brandName) {
      return NextResponse.json({
        source: "dgda-live-search-grounding",
        accuracy: "high",
        medicine: medicine
      });
    }

    return NextResponse.json(
      { 
        error: "Medicine not found.", 
        message: "Unable to find matching pharmaceutical or chemical reference in Bangladesh registration databases." 
      },
      { status: 404 }
    );
  } catch (err) {
    console.error("Bangladesh Medicine API error:", err);
    return NextResponse.json(
      { 
        error: "Internal server processing error.", 
        details: err.message 
      },
      { status: 500 }
    );
  }
}
