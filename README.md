# 🇧🇩 Bangladesh Medicine Information Web Application

Welcome to the **Bangladesh Medicine Information Web Application**, a beautiful, fast, and feature-complete clinical database to search, explore, and analyze over 35,000+ approved brand registrations in Bangladesh.

Powered by a dual-engine architecture: a preseeded core database compiled matching Directorate General of Drug Administration (DGDA) standard references, coupled with a server-side **Google Gemini AI Augmentation** engine that dynamically maps unknown drug requests in real time.

---

## 🚀 Key Features

### 1. Unified Home Dashboard
* **Dynamic Search bar**: Instant suggestions with highlighted matches, query history tracking, and fallback recommendations.
* **Featured & High-Popularity Showcase**: Elegant cards featuring widely trusted brands (`Napa 500mg`, `Sergel 20mg`, `Fexo 120mg`, `Orsaline-N`, etc.) rendered with a premium **Frosted Glass** aesthetic.
* **Recently Viewed Feed**: Local Storage persistence logging the last visited medical products to allow rapid cross-referencing.

### 2. Comprehensive Medicine Catalog (`All Medicines`)
* **Real-Time Client-Side/Server-Side Queries**: Multi-axis filters (Therapeutic Class, Dosage Form, Manufacturer, and OTC vs Prescription status).
* **Alphabetical Rapid Search strip**: Clean alphabet selection links to narrow queries quickly.
* **Layout Grid/List Toggle Switch**: Tailored visual density suited to patient or clinician preferences.

### 3. Infinite Clinical Detail Sheets
* **Tabbed Safety Sheet**: Detailed clinical sections outlining Indications/Uses, dosage, storage conditions, side effects, precautions, contraindications, and maternity security index (FDA Pregnancy Categories A through X).
* **Cross-Linked Alternative Brand mappings**: Scans similar brand formulations sold physical in Bangladesh featuring the identical active generic chemical compound, enabling users to explore infinite alternate listings.

### 4. Adaptive Intelligent AI Search
* If a rare formula or unlisted drug is queried, the Express backend makes an automated, structured call to **Gemini 3.5 Flash** to translate and map the DGDA pharmacopoeia registry into complete, scientifically accurate schemas, verifying brand name, dosage, alternatives, and price.

---

## 🎨 Design Philosophy: *Frosted Glass Theme*

Adhering to strict professional criteria, the application avoids generic tech-slop visuals or unrequested diagnostic telemetry.
* **Background Gradient**: Fluid depth transitions on a warm background using `radial-gradient(circle, #e0f2fe, #f0f9ff), radial-gradient(circle, #fdf4ff, #eef2ff)`.
* **Glassmorphic panels**: High-contrast, safe components utilizing backdrop blur (`backdrop-blur-md`) and responsive hover elevations.
* **Accessible Typography**: Elegant pairing of high-legibility sans fonts, Space Grotesk displays, and mono indicators.

---

## 📁 Scalable Directory Tree
```text
/
├── server.ts               # Full-stack custom Express gateway & Gemini router
├── metadata.json           # Application descriptor & server permissions
├── index.html              # Main HTML entry point
├── package.json            # Scripts & full-stack dependencies
├── src/
│   ├── App.tsx             # Complete single-page multi-view reactor & filters
│   ├── data.ts             # Preseeded verified Bangladesh drug database
│   ├── types.ts            # Strong TypeScript interface contracts
│   └── index.css           # Tailwind style rules and frosted glass utilities
```

---

## 📊 Express Server APIs
* `GET /api/categories` — Returns verified therapeutic classes.
* `GET /api/statistics` — Supplies calculated active brand counts, distribution profiles, and list bounds.
* `GET /api/suggestions?q=:query` — Returns debounced auto-complete matches.
* `GET /api/medicines` — Filters, sorts, and delivers paginated search hits.
* `GET /api/medicines/:id` — Details loader with dynamic AI structured conversion fallback.
* `POST /api/medicines/ai-lookup` — Direct diagnostic mapping utility.

---

## 🛠️ Performance & SEO Optimization
* **Lazy Loading & Debounces**: Search triggers are delayed by 200ms to preserve computing resources.
* **Caching & Native Modules**: Dynamic queries scale down payload transfers seamlessly.
* **Zero Placeholders**: Clean, authentic medicine data only. No simulated e-commerce carts or administrative controls.
