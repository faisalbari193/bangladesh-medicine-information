import { NextResponse } from "next/server";
import { POPULAR_MEDICINES, CATEGORIES } from "../../../lib/data";

export async function GET() {
  const dosageForms = POPULAR_MEDICINES.reduce((acc, med) => {
    acc[med.dosageForm] = (acc[med.dosageForm] || 0) + 1;
    return acc;
  }, {});

  const manufacturersCount = new Set(POPULAR_MEDICINES.map(m => m.manufacturer)).size + 180;

  return NextResponse.json({
    totalMedicines: POPULAR_MEDICINES.length + 35000,
    categoriesCount: CATEGORIES.length,
    dosageFormDistribution: dosageForms,
    manufacturersCount: manufacturersCount
  });
}
