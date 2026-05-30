import { NextResponse } from "next/server";
import { POPULAR_MEDICINES } from "../../../../lib/data";
import { queryGeminiForMedicine } from "../../../../lib/gemini";

export async function GET(request, context) {
  const params = await context.params;
  const id = params.id;

  if (!id) {
    return NextResponse.json({ error: "Missing medicine ID." }, { status: 400 });
  }

  // Check preseeded database
  const localMed = POPULAR_MEDICINES.find(m => m.id === id);
  if (localMed) {
    return NextResponse.json(localMed);
  }

  // Resolve AI slug format (ai-brand-name)
  if (id.startsWith("ai-")) {
    const decodedName = decodeURIComponent(id.substring(3).replace(/-/g, " "));
    console.log(`Dynamic AI-slug query resolved: "${decodedName}"`);
    const aiResult = await queryGeminiForMedicine(decodedName);
    if (aiResult) {
      return NextResponse.json(aiResult);
    }
  }

  // Default translation lookup
  const searchName = id.replace(/-/g, " ");
  const aiResult = await queryGeminiForMedicine(searchName);
  if (aiResult) {
    return NextResponse.json(aiResult);
  }

  return NextResponse.json(
    { error: `Medicine with reference ID "${id}" could not be retrieved.` },
    { status: 404 }
  );
}
