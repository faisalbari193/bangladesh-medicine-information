import { NextResponse } from "next/server";
import { POPULAR_MEDICINES } from "../../../lib/data";
import { queryGeminiForMedicine } from "../../../lib/gemini";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  
  const q = (searchParams.get("searchQuery") || "").trim().toLowerCase();
  const category = (searchParams.get("category") || "").trim();
  const dosageForm = (searchParams.get("dosageForm") || "").trim();
  const manufacturer = (searchParams.get("manufacturer") || "").trim();
  const prescriptionRequired = (searchParams.get("prescriptionRequired") || "all").trim();
  const sortBy = (searchParams.get("sortBy") || "popular").trim();
  const alphabet = (searchParams.get("alphabet") || "").trim().toUpperCase();
  const page = parseInt(searchParams.get("page") || "1", 10);
  const limit = parseInt(searchParams.get("limit") || "12", 10);

  let filtered = [...POPULAR_MEDICINES];

  // Alphabet filter
  if (alphabet) {
    filtered = filtered.filter(m => m.brandName.toUpperCase().startsWith(alphabet));
  }

  // Search query filter
  if (q) {
    filtered = filtered.filter(m => 
      m.brandName.toLowerCase().includes(q) ||
      m.genericName.toLowerCase().includes(q) ||
      m.manufacturer.toLowerCase().includes(q) ||
      m.category.toLowerCase().includes(q)
    );
  }

  // Category filter
  if (category) {
    filtered = filtered.filter(m => m.category.toLowerCase().includes(category.toLowerCase()));
  }

  // Dosage Form filter
  if (dosageForm) {
    filtered = filtered.filter(m => m.dosageForm.toLowerCase() === dosageForm.toLowerCase());
  }

  // Manufacturer filter
  if (manufacturer) {
    filtered = filtered.filter(m => m.manufacturer.toLowerCase().includes(manufacturer.toLowerCase()));
  }

  // Prescription Filter
  if (prescriptionRequired === "yes") {
    filtered = filtered.filter(m => m.prescriptionRequired === true);
  } else if (prescriptionRequired === "no") {
    filtered = filtered.filter(m => m.prescriptionRequired === false);
  }

  // Sorting
  if (sortBy === "name-asc") {
    filtered.sort((a, b) => a.brandName.localeCompare(b.brandName));
  } else if (sortBy === "name-desc") {
    filtered.sort((a, b) => b.brandName.localeCompare(a.brandName));
  } else if (sortBy === "updated") {
    filtered.sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
  } else {
    // popular (default)
    filtered.sort((a, b) => (b.popularity || 0) - (a.popularity || 0));
  }

  // AI Query injection fallback if 0 local results
  let aiAdded = [];
  if (filtered.length === 0 && q && q.length > 2) {
    console.log(`No local hits for "${q}". Running real-time dynamic Bangladesh pharmaceutical mapper query with Gemini...`);
    const generatedMed = await queryGeminiForMedicine(q);
    if (generatedMed) {
      aiAdded.push(generatedMed);
    }
  }

  const finalResults = [...aiAdded, ...filtered];
  
  // Pagination calculation
  const total = finalResults.length;
  const startIndex = (page - 1) * limit;
  const paginated = finalResults.slice(startIndex, startIndex + limit);

  return NextResponse.json({
    medicines: paginated,
    total,
    page,
    pages: Math.ceil(total / limit) || 1
  });
}
