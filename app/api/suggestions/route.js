import { NextResponse } from "next/server";
import { POPULAR_MEDICINES } from "../../../lib/data";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const qParam = searchParams.get("q") || "";
  const query = qParam.trim().toLowerCase();
  
  if (!query) {
    return NextResponse.json([]);
  }

  // Search local database
  const localMatches = POPULAR_MEDICINES.filter(
    med =>
      med.brandName.toLowerCase().includes(query) ||
      med.genericName.toLowerCase().includes(query)
  ).map(med => ({
    id: med.id,
    brandName: med.brandName,
    genericName: med.genericName,
    manufacturer: med.manufacturer,
    dosageForm: med.dosageForm
  }));

  // If local matches are sparse, supply typical Bangladesh medicine suggestions
  const typicalBDMedicines = [
    { id: "ace-500", brandName: "Ace 500mg", genericName: "Paracetamol", manufacturer: "Square Pharmaceuticals PLC", dosageForm: "Tablet" },
    { id: "fexo-120", brandName: "Fexo 120mg", genericName: "Fexofenadine", manufacturer: "Square Pharmaceuticals PLC", dosageForm: "Tablet" },
    { id: "seclo-20", brandName: "Seclo 20mg", genericName: "Omeprazole", manufacturer: "Square Pharmaceuticals PLC", dosageForm: "Capsule" },
    { id: "sergel-20", brandName: "Sergel 20mg", genericName: "Esomeprazole", manufacturer: "Healthcare Pharmaceuticals Ltd.", dosageForm: "Capsule" },
    { id: "napa-500", brandName: "Napa 500mg", genericName: "Paracetamol", manufacturer: "Beximco Pharmaceuticals Ltd.", dosageForm: "Tablet" },
    { id: "monas-10", brandName: "Monas 10mg", genericName: "Montelukast", manufacturer: "The Acme Laboratories Ltd.", dosageForm: "Tablet" },
    { id: "zimax-500", brandName: "Zimax 500mg", genericName: "Azithromycin", manufacturer: "Incepta Pharmaceuticals Ltd.", dosageForm: "Tablet" },
    { id: "maxpro-20", brandName: "Maxpro 20mg", genericName: "Esomeprazole", manufacturer: "Renata Limited", dosageForm: "Tablet" },
    { id: "alatrol-10", brandName: "Alatrol 10mg", genericName: "Cetirizine", manufacturer: "Square Pharmaceuticals PLC", dosageForm: "Tablet" },
    { id: "fenadin-120", brandName: "Fenadin 120", genericName: "Fexofenadine", manufacturer: "The Acme Laboratories Ltd.", dosageForm: "Tablet" },
    { id: "pantoton-20", brandName: "Pantoton 20mg", genericName: "Pantoprazole", manufacturer: "Incepta Pharmaceuticals Ltd.", dosageForm: "Tablet" },
    { id: "bextrum-gold", brandName: "Bextrum Gold", genericName: "Multivitamin + Multimineral", manufacturer: "Beximco Pharmaceuticals Ltd.", dosageForm: "Tablet" },
    { id: "neofloxin-500", brandName: "Neofloxin 500", genericName: "Ciprofloxacin", manufacturer: "Beximco Pharmaceuticals Ltd.", dosageForm: "Tablet" }
  ];

  const additionalSuggestions = typicalBDMedicines.filter(
    med =>
      !localMatches.some(m => m.id === med.id) &&
      (med.brandName.toLowerCase().includes(query) ||
       med.genericName.toLowerCase().includes(query))
  );

  const combined = [...localMatches, ...additionalSuggestions].slice(0, 10);
  return NextResponse.json(combined);
}
