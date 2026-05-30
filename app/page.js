"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  Sparkles,
  Layers,
  Building,
  FileText,
  Globe,
  RefreshCw,
  Copy,
  Share2,
  ArrowLeft,
  Filter,
  ArrowUpDown,
  Grid,
  List,
  Check,
  CheckCircle,
  AlertTriangle,
  Info,
  Clock,
  Shield,
  ShieldAlert,
  Menu,
  X,
  Compass,
  Bookmark,
  ExternalLink,
  ChevronRight
} from "lucide-react";
import { POPULAR_MEDICINES } from "../lib/data";

export default function App() {
  // Navigation Router State
  const [activeTab, setActiveTab] = useState("home");
  const [selectedMedicineId, setSelectedMedicineId] = useState(null);
  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [medsLoading, setMedsLoading] = useState(false);

  // Search States
  const [searchQuery, setSearchQuery] = useState("");
  const [searchHistory, setSearchHistory] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [aiAnalyzing, setAiAnalyzing] = useState(false);

  // Listing page Medicine Collection & Filters
  const [medicines, setMedicines] = useState([]);
  const [totalMedicinesCount, setTotalMedicinesCount] = useState(0);
  const [categories, setCategories] = useState([]);
  const [appStats, setAppStats] = useState({
    totalMedicines: 35000,
    categoriesCount: 10,
    dosageFormDistribution: {},
    manufacturersCount: 180
  });

  // Active filters
  const [filterCategory, setFilterCategory] = useState("");
  const [filterDosageForm, setFilterDosageForm] = useState("");
  const [filterManufacturer, setFilterManufacturer] = useState("");
  const [filterPrescription, setFilterPrescription] = useState("all"); // 'all' | 'yes' | 'no'
  const [filterSort, setFilterSort] = useState("popular"); // 'popular' | 'name-asc' | 'name-desc' | 'updated'
  const [filterAlphabet, setFilterAlphabet] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [viewMode, setViewMode] = useState("grid");

  // Local Storage state
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [savedFavorites, setSavedFavorites] = useState([]);

  // Toast / notification feedback states
  const [toastMessage, setToastMessage] = useState(null);
  const [toastType, setToastType] = useState("success"); // 'success' | 'info' | 'warning'
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Active Tab for details panel
  const [detailsTab, setDetailsTab] = useState("overview");

  // DOM Refs
  const suggestionRef = useRef(null);

  // Developer API playground states
  const [apiEndpoint, setApiEndpoint] = useState("/api/bangladesh-medicines");
  const [apiQueryInput, setApiQueryInput] = useState("Napa Extra");
  const [apiResponse, setApiResponse] = useState(null);
  const [apiStatus, setApiStatus] = useState(null);
  const [apiLoading, setApiLoading] = useState(false);

  const handleTestApi = async () => {
    setApiLoading(true);
    setApiResponse(null);
    setApiStatus(null);
    try {
      let finalUrl = apiEndpoint;
      if (apiEndpoint === "/api/bangladesh-medicines") {
        finalUrl += `?q=${encodeURIComponent(apiQueryInput)}`;
      } else if (apiEndpoint === "/api/medicines") {
        finalUrl += `?searchQuery=${encodeURIComponent(apiQueryInput)}`;
      } else if (apiEndpoint === "/api/suggestions") {
        finalUrl += `?q=${encodeURIComponent(apiQueryInput)}`;
      }
      
      const startTime = Date.now();
      const res = await fetch(finalUrl);
      const duration = Date.now() - startTime;
      const status = res.status;
      setApiStatus(status);
      const data = await res.json();
      setApiResponse({
        status,
        statusText: res.statusText,
        timeMs: `${duration}ms`,
        body: data
      });
    } catch (err) {
      console.error(err);
      setApiResponse({
        error: "Failed to connect to the api",
        message: err.message
      });
      setApiStatus("Net Error");
    } finally {
      setApiLoading(false);
    }
  };

  // Initialize and check URL parameters for deep-linking
  useEffect(() => {
    // Read URLSearchParams
    const params = new URLSearchParams(window.location.search);
    const medId = params.get("id");
    const tabParam = params.get("tab");
    
    if (medId) {
      handleSelectMedicine(medId);
    } else if (tabParam === "all-medicines") {
      setActiveTab("all-medicines");
    } else if (tabParam === "categories") {
      setActiveTab("categories");
    } else if (tabParam === "about") {
      setActiveTab("about");
    }

    // Load Local Storage elements safely
    try {
      const history = localStorage.getItem("med_search_history");
      if (history) setSearchHistory(JSON.parse(history));

      const viewed = localStorage.getItem("med_recently_viewed");
      if (viewed) setRecentlyViewed(JSON.parse(viewed));

      const saved = localStorage.getItem("med_favorites");
      if (saved) setSavedFavorites(JSON.parse(saved));
    } catch (e) {
      console.error("Local Storage parsing failed", e);
    }

    // Fetch master categories and general statistics
    fetchCategories();
    fetchStatistics();
  }, []);

  // Fetch search suggestions when query changes
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      try {
        const res = await fetch(`/api/suggestions?q=${encodeURIComponent(searchQuery)}`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data);
        }
      } catch (err) {
        console.error("Failed to load autocomplete suggestions", err);
      }
    }, 200);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery]);

  // Handle outside click to close search suggestions
  useEffect(() => {
    function handleClickOutside(event) {
      if (suggestionRef.current && !suggestionRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Main system query to retrieve filtered medicines
  useEffect(() => {
    if (activeTab === "all-medicines") {
      queryMedicinesList();
    }
  }, [
    activeTab,
    filterCategory,
    filterDosageForm,
    filterManufacturer,
    filterPrescription,
    filterSort,
    filterAlphabet,
    currentPage
  ]);

  // Custom Toast Generator
  const showToast = (message, type = "success") => {
    setToastMessage(message);
    setToastType(type);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Safe fetch functions
  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/categories");
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (err) {
      console.error("Error fetching categories", err);
    }
  };

  const fetchStatistics = async () => {
    try {
      const res = await fetch("/api/statistics");
      if (res.ok) {
        const data = await res.json();
        setAppStats(data);
      }
    } catch (err) {
      console.error("Error fetching statistics", err);
    }
  };

  const queryMedicinesList = async (customQuery = searchQuery) => {
    setMedsLoading(true);
    try {
      const params = new URLSearchParams({
        searchQuery: customQuery,
        category: filterCategory,
        dosageForm: filterDosageForm,
        manufacturer: filterManufacturer,
        prescriptionRequired: filterPrescription,
        sortBy: filterSort,
        alphabet: filterAlphabet,
        page: currentPage.toString(),
        limit: "12"
      });

      const res = await fetch(`/api/medicines?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setMedicines(data.medicines);
        setTotalPages(data.pages);
        setTotalMedicinesCount(data.total);
      } else {
        showToast("Error returning search data.", "warning");
      }
    } catch (err) {
      console.error("Failed medicines querying", err);
      showToast("Network failure. Retrying...", "warning");
    } finally {
      setMedsLoading(false);
    }
  };

  // Launching and viewing individual medicine information
  const handleSelectMedicine = async (id) => {
    setMedsLoading(true);
    setSelectedMedicineId(id);
    setSelectedMedicine(null);
    setDetailsTab("overview");

    // Seamlessly push state to browsers URL search parameters so it's shareable
    const newUrl = window.location.protocol + "//" + window.location.host + window.location.pathname + `?id=${id}`;
    window.history.pushState({ path: newUrl }, "", newUrl);

    try {
      const res = await fetch(`/api/medicines/${id}`);
      if (res.ok) {
        const med = await res.json();
        setSelectedMedicine(med);

        // Update recently viewed state & local persistence
        setRecentlyViewed((prev) => {
          const filtered = prev.filter((item) => item.id !== med.id);
          const updated = [med, ...filtered].slice(0, 4);
          try {
            localStorage.setItem("med_recently_viewed", JSON.stringify(updated));
          } catch (e) {
            console.error(e);
          }
          return updated;
        });
      } else {
        showToast("Failed to fetch medicine clinical overview.", "warning");
        setSelectedMedicineId(null);
        // revert URL
        const originalUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
        window.history.pushState({ path: originalUrl }, "", originalUrl);
      }
    } catch (err) {
      console.error("Error fetching medicine", err);
      showToast("Clinical network timed out. Try again.", "warning");
      setSelectedMedicineId(null);
    } finally {
      setMedsLoading(false);
    }
  };

  // Direct dynamic Search dispatch
  const handleSearchSubmit = (e, term = searchQuery) => {
    if (e) e.preventDefault();
    const cleanTerm = term.trim();
    if (!cleanTerm) return;

    // Save to history list
    setSearchHistory((prev) => {
      const filtered = prev.filter((h) => h.toLowerCase() !== cleanTerm.toLowerCase());
      const updated = [cleanTerm, ...filtered].slice(0, 8);
      try {
        localStorage.setItem("med_search_history", JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
      return updated;
    });

    setShowSuggestions(false);
    setActiveTab("all-medicines");
    setSelectedMedicineId(null);
    setCurrentPage(1);
    
    // Clear the deep link URL when making a new search
    const newUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
    window.history.pushState({ path: newUrl }, "", newUrl);

    queryMedicinesList(cleanTerm);
  };

  // Perform a fresh diagnostic AI lookup utilizing server-side endpoint
  const handleAiLookup = async () => {
    if (!searchQuery.trim()) {
      showToast("Please enter a medicine name or symptom to ask AI.", "warning");
      return;
    }

    setAiAnalyzing(true);
    showToast("Launching dynamic DGDA-registry mapping search...", "info");

    try {
      const res = await fetch("/api/medicines/ai-lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ searchQuery }),
      });

      if (res.ok) {
        const generatedMed = await res.json();
        showToast(`AI successfully mapped: ${generatedMed.brandName}!`, "success");
        setSelectedMedicineId(generatedMed.id);
        setSelectedMedicine(generatedMed);
        setDetailsTab("overview");

        // Set URL
        const newUrl = window.location.protocol + "//" + window.location.host + window.location.pathname + `?id=${generatedMed.id}`;
        window.history.pushState({ path: newUrl }, "", newUrl);
      } else {
        showToast("Gemini mapping could not locate that pharmaceutical formula.", "warning");
      }
    } catch (e) {
      console.error("AI Lookup failed", e);
      showToast("Communication timeout during real-time mapping.", "warning");
    } finally {
      setAiAnalyzing(false);
    }
  };

  // Favorites logic
  const toggleFavorite = (id, name) => {
    setSavedFavorites((prev) => {
      let updated;
      if (prev.includes(id)) {
        updated = prev.filter((favId) => favId !== id);
        showToast(`Removed ${name} from saved items.`, "info");
      } else {
        updated = [...prev, id];
        showToast(`Added ${name} to index for instant offline access.`, "success");
      }
      try {
        localStorage.setItem("med_favorites", JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
      return updated;
    });
  };

  // Clear search history elements
  const clearHistoryItem = (term, e) => {
    e.stopPropagation();
    setSearchHistory((prev) => {
      const updated = prev.filter((h) => h !== term);
      try {
        localStorage.setItem("med_search_history", JSON.stringify(updated));
      } catch (err) {
        console.error(err);
      }
      return updated;
    });
  };

  // Clear entire search filters
  const resetFilters = () => {
    setFilterCategory("");
    setFilterDosageForm("");
    setFilterManufacturer("");
    setFilterPrescription("all");
    setFilterAlphabet("");
    setSearchQuery("");
    setCurrentPage(1);
    setFilterSort("popular");
  };

  // Back button from detail page
  const handleBackToCatalog = () => {
    setSelectedMedicineId(null);
    setSelectedMedicine(null);

    // Revert URL nicely
    const originalUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
    window.history.pushState({ path: originalUrl }, "", originalUrl);
  };

  // Copy clinical summary to clipboard
  const copyClinicalSummary = (med) => {
    const summary = `
[MedBD.info Clinical Diagnostic Data]
Brand Name: ${med.brandName} (${med.strength})
Generic Name: ${med.genericName}
Therapeutic Class: ${med.category}
Dosage Form: ${med.dosageForm}
Manufacturer: ${med.manufacturer}
Indications / Uses:
${med.uses.map((u) => ` - ${u}`).join("\n")}

Dosage Instructions:
${med.dosage}

Storage:
${med.storage}

Disclaimer: Supplied strictly for informative purposes. Consult a licensed physician before consuming.
    `.trim();

    try {
      navigator.clipboard.writeText(summary);
      showToast("Clinical summary copied to your clipboard!", "success");
    } catch (err) {
      console.error(err);
    }
  };

  // Share medicine URL
  const copyShareLink = (medId) => {
    try {
      const shareUrl = window.location.protocol + "//" + window.location.host + window.location.pathname + `?id=${medId}`;
      navigator.clipboard.writeText(shareUrl);
      showToast("Shareable deep-link copied to clipboard!", "success");
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col font-sans bg-[#eef5f9]" style={{ background: "radial-gradient(circle at top left, #e0f2fe, #f0f9ff), radial-gradient(circle at bottom right, #fdf4ff, #eef2ff)" }}>
      
      {/* Toast Alert bar */}
      {toastMessage && (
        <div id="toast-message" className="fixed top-20 right-6 z-50 max-w-sm animate-fade-in flex items-center space-x-3 px-4 py-3 bg-slate-900 text-white rounded-xl shadow-2xl border border-white/15">
          {toastType === "success" && <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />}
          {toastType === "info" && <Info className="w-5 h-5 text-cyan-400 shrink-0" />}
          {toastType === "warning" && <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />}
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Global Navigation Header */}
      <nav id="header-nav" className="h-16 flex items-center justify-between px-4 md:px-8 bg-white/40 backdrop-blur-md border-b border-white/30 sticky top-0 z-50">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => { setActiveTab("home"); setSelectedMedicineId(null); }}>
          <div className="w-9 h-9 bg-teal-600 rounded-xl flex items-center justify-center text-white font-extrabold shadow-md shadow-teal-600/20">
            <Layers className="w-5 h-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-black text-slate-800 tracking-tight leading-none">MedInfo<span className="text-teal-600 font-extrabold">BD</span></span>
            <span className="text-[10px] text-slate-500 font-medium">Bangladesh Medicine Registry</span>
          </div>
        </div>

        {/* Desktop Menu links */}
        <div className="hidden md:flex items-center space-x-8 text-sm font-semibold text-slate-600">
          <button
            onClick={() => { setActiveTab("home"); setSelectedMedicineId(null); }}
            className={`transition-colors py-5 ${activeTab === "home" && !selectedMedicineId ? "text-teal-600 border-b-2 border-teal-600" : "hover:text-teal-600"}`}
          >
            Home
          </button>
          <button
            onClick={() => { setActiveTab("all-medicines"); setSelectedMedicineId(null); }}
            className={`transition-colors py-5 ${activeTab === "all-medicines" && !selectedMedicineId ? "text-teal-600 border-b-2 border-teal-600" : "hover:text-teal-600"}`}
          >
            All Medicines
          </button>
          <button
            onClick={() => { setActiveTab("categories"); setSelectedMedicineId(null); }}
            className={`transition-colors py-5 ${activeTab === "categories" && !selectedMedicineId ? "text-teal-600 border-b-2 border-teal-600" : "hover:text-teal-600"}`}
          >
            Categories
          </button>
          <button
            onClick={() => { setActiveTab("about"); setSelectedMedicineId(null); }}
            className={`transition-colors py-5 ${activeTab === "about" && !selectedMedicineId ? "text-teal-600 border-b-2 border-teal-600" : "hover:text-teal-600"}`}
          >
            Disclaimer & About
          </button>
          <button
            onClick={() => { setActiveTab("api-doc"); setSelectedMedicineId(null); }}
            className={`transition-colors py-5 ${activeTab === "api-doc" && !selectedMedicineId ? "text-teal-600 border-b-2 border-teal-600" : "hover:text-teal-600"}`}
          >
            Medicine API
          </button>
        </div>

        {/* Left Action badge */}
        <div className="hidden md:flex items-center space-x-3">
        </div>

        {/* Mobile menu trigger */}
        <div className="flex md:hidden items-center space-x-3">
          <div className="flex items-center space-x-1 px-2.5 py-1 bg-teal-50 text-xs font-bold text-teal-700 border border-teal-200/50 rounded-full">
            <Sparkles className="w-3 h-3 text-teal-600" />
            <span>AI Mapping</span>
          </div>
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 text-slate-800 rounded-lg hover:bg-slate-100 bg-white/50">
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden animate-fade-in bg-white/95 backdrop-blur-lg border-b border-slate-200 py-4 px-6 flex flex-col space-y-4 absolute top-16 left-0 right-0 z-40 shadow-xl">
          <button
            onClick={() => { setActiveTab("home"); setSelectedMedicineId(null); setMobileMenuOpen(false); }}
            className={`text-left py-2 px-3 rounded-lg font-bold ${activeTab === "home" ? "bg-teal-50 text-teal-700" : "text-slate-700 hover:bg-slate-50"}`}
          >
            Home Dashboard
          </button>
          <button
            onClick={() => { setActiveTab("all-medicines"); setSelectedMedicineId(null); setMobileMenuOpen(false); }}
            className={`text-left py-2 px-3 rounded-lg font-bold ${activeTab === "all-medicines" ? "bg-teal-50 text-teal-700" : "text-slate-700 hover:bg-slate-50"}`}
          >
            All Medicines Catalog
          </button>
          <button
            onClick={() => { setActiveTab("categories"); setSelectedMedicineId(null); setMobileMenuOpen(false); }}
            className={`text-left py-2 px-3 rounded-lg font-bold ${activeTab === "categories" ? "bg-teal-50 text-teal-700" : "text-slate-700 hover:bg-slate-50"}`}
          >
            Medicine Categories
          </button>
          <button
            onClick={() => { setActiveTab("about"); setSelectedMedicineId(null); setMobileMenuOpen(false); }}
            className={`text-left py-2 px-3 rounded-lg font-bold ${activeTab === "about" ? "bg-teal-50 text-teal-700" : "text-slate-700 hover:bg-slate-50"}`}
          >
            Disclaimer & Safety Manual
          </button>
          <button
            onClick={() => { setActiveTab("api-doc"); setSelectedMedicineId(null); setMobileMenuOpen(false); }}
            className={`text-left py-2 px-3 rounded-lg font-bold ${activeTab === "api-doc" ? "bg-teal-50 text-teal-700" : "text-slate-700 hover:bg-slate-50"}`}
          >
            Developer API
          </button>
        </div>
      )}

      {/* Main Container */}
      <main id="main-content-panel" className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-8 py-6 flex flex-col space-y-6">

        {/* -------------------- DETAIL VIEW OVERVIEW ROUTE -------------------- */}
        {selectedMedicineId && (
          <div className="animate-fade-in flex flex-col space-y-6">
            {/* Top Navigation banner */}
            <div className="flex items-center justify-between bg-white/30 backdrop-blur-md rounded-2xl p-4 border border-white/50">
              <button
                onClick={handleBackToCatalog}
                className="flex items-center space-x-2 text-sm font-bold text-teal-700 hover:text-teal-800 transition-colors bg-white/70 hover:bg-white px-4 py-2 rounded-xl border border-slate-200/50 shadow-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Return to Medicines List</span>
              </button>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => toggleFavorite(selectedMedicineId, selectedMedicine?.brandName || "Medicine")}
                  className={`p-2 rounded-xl border ${savedFavorites.includes(selectedMedicineId) ? "bg-pink-50 border-pink-200 text-pink-600" : "bg-white/70 border-slate-200/50 hover:bg-white text-slate-500"}`}
                  title="Bookmark Medicine"
                >
                  <Bookmark className={`w-5 h-5 ${savedFavorites.includes(selectedMedicineId) ? "fill-pink-500 text-pink-600" : ""}`} />
                </button>
                <button
                  onClick={() => copyShareLink(selectedMedicineId)}
                  className="p-2 rounded-xl bg-white/70 hover:bg-white border border-slate-200/50 text-slate-500 transition-all"
                  title="Copy share link"
                >
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Main Clinical Details Block */}
            {medsLoading || !selectedMedicine ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
                <div className="bg-white/40 h-80 rounded-3xl border border-white/50"></div>
                <div className="md:col-span-2 bg-white/40 h-96 rounded-3xl border border-white/50"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Left Side: General Snapshot card (4 cols) */}
                <div className="lg:col-span-4 bg-white/50 backdrop-blur-xl border border-white/55 rounded-3xl p-6 shadow-xl space-y-6 lg:sticky lg:top-24">
                  
                  {/* Medicine Brand Icon Visualizer */}
                  <div className="p-6 bg-teal-50/50 rounded-2xl flex flex-col items-center justify-center text-center border-2 border-dashed border-teal-100 relative overflow-hidden group">
                    <div className="absolute top-3 right-3">
                      {selectedMedicine.prescriptionRequired ? (
                        <div className="flex items-center text-[10px] uppercase font-black bg-red-50 text-red-600 border border-red-200 px-2.5 py-1 rounded-full space-x-1">
                          <ShieldAlert className="w-3.5 h-3.5" />
                          <span>Rx Only</span>
                        </div>
                      ) : (
                        <div className="flex items-center text-[10px] uppercase font-black bg-emerald-50 text-emerald-600 border border-emerald-200 px-2.5 py-1 rounded-full space-x-1">
                          <Shield className="w-3.5 h-3.5" />
                          <span>OTC</span>
                        </div>
                      )}
                    </div>

                    <div className="w-20 h-20 rounded-full flex items-center justify-center bg-teal-600 text-white font-bold text-4xl mb-4 shadow-lg shadow-teal-600/10">
                      {selectedMedicine.dosageForm ? selectedMedicine.dosageForm.charAt(0) : "M"}
                    </div>
                    
                    <h1 className="text-2xl font-black text-slate-800 leading-tight tracking-tight">{selectedMedicine.brandName}</h1>
                    <p className="text-sm font-semibold text-slate-500 italic mt-1">{selectedMedicine.genericName}</p>
                    
                    {/* Dosage form and Strength pills */}
                    <div className="flex items-center justify-center space-x-2 mt-4">
                      <span className="px-3 py-1 bg-white border border-slate-200 rounded-full text-xs font-bold text-slate-600 shadow-sm">{selectedMedicine.dosageForm}</span>
                      <span className="px-3 py-1 bg-teal-100 text-teal-800 rounded-full text-xs font-bold shadow-sm">{selectedMedicine.strength}</span>
                    </div>

                    {/* AI Verified Source Indicator */}
                    {selectedMedicine.id && selectedMedicine.id.startsWith("ai-") && (
                      <div className="mt-4 flex items-center space-x-1 px-3 py-1 bg-gradient-to-r from-teal-500/10 to-cyan-500/10 rounded-lg text-[11px] font-semibold text-teal-700 border border-teal-200/30">
                        <Sparkles className="w-3.5 h-3.5 text-teal-600 fill-teal-600 animate-pulse" />
                        <span>Dynamic AI Translation Active</span>
                      </div>
                    )}
                  </div>

                  {/* Pricing and Basic Metadata List */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-center bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Indicative Price</span>
                      <span className="text-base font-black text-slate-800">৳ {selectedMedicine.price}</span>
                    </div>

                    <div className="space-y-3 text-sm font-medium">
                      <div className="flex justify-between py-1.5 border-b border-slate-200/60 text-slate-500">
                        <span>Manufacturer</span>
                        <span className="text-slate-800 text-right font-semibold">{selectedMedicine.manufacturer}</span>
                      </div>
                      <div className="flex justify-between py-1.5 border-b border-slate-200/60 text-slate-500">
                        <span>Therapeutic Category</span>
                        <span className="text-slate-800 text-right font-semibold">{selectedMedicine.category}</span>
                      </div>
                      <div className="flex justify-between py-1.5 text-slate-500">
                        <span>Pregnancy Class</span>
                        <span className="text-red-700 text-right font-extrabold bg-red-50 px-2 py-0.5 rounded border border-red-100">{selectedMedicine.pregnancyCategory}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Area */}
                  <div className="flex flex-col space-y-2.5 pt-2">
                    <button
                      onClick={() => copyClinicalSummary(selectedMedicine)}
                      className="w-full py-3 px-4 bg-teal-600 text-white font-bold rounded-2xl hover:bg-teal-700 transition-all shadow-lg shadow-teal-600/10 flex items-center justify-center space-x-2"
                    >
                      <Copy className="w-4 h-4" />
                      <span>Copy Full Clinical Details</span>
                    </button>
                    <p className="text-[10px] text-slate-400 text-center uppercase tracking-widest font-semibold">Verify clinical items with standard textbooks.</p>
                  </div>

                </div>

                {/* Right Side: Tabbed medical manuals sheet (8 cols) */}
                <div className="lg:col-span-8 bg-white/50 backdrop-blur-xl border border-white/55 rounded-3xl p-6 shadow-xl flex flex-col space-y-6">
                  
                  {/* Tabs header element */}
                  <div className="flex border-b border-slate-200 overflow-x-auto">
                    {["overview", "safety", "maternity", "alternatives"].map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setDetailsTab(tab)}
                        className={`py-3 px-4 font-bold text-sm border-b-2 whitespace-nowrap transition-colors uppercase tracking-wider ${detailsTab === tab ? "border-teal-600 text-teal-600" : "border-transparent text-slate-500 hover:text-slate-700"}`}
                      >
                        {tab === "overview" && "Manual & Uses"}
                        {tab === "safety" && "Safety & Warnings"}
                        {tab === "maternity" && "Maternity & Interactions"}
                        {tab === "alternatives" && "Alternate Brands (BD)"}
                      </button>
                    ))}
                  </div>

                  {/* Tab Contents: Overview */}
                  {detailsTab === "overview" && (
                    <div className="space-y-6 animate-fade-in text-slate-700">
                      <div>
                        <h3 className="text-base font-black text-slate-800 mb-2 uppercase tracking-wide flex items-center space-x-1.5">
                          <Compass className="w-5 h-5 text-teal-600" />
                          <span>Brand Description</span>
                        </h3>
                        <p className="text-slate-600 bg-white/40 p-4 border border-slate-200/50 rounded-2xl leading-relaxed text-sm">{selectedMedicine.description}</p>
                      </div>

                      <div>
                        <h3 className="text-base font-black text-slate-800 mb-3 uppercase tracking-wide flex items-center space-x-1.5">
                          <CheckCircle className="w-5 h-5 text-emerald-600" />
                          <span>Primary Indications & Uses</span>
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {selectedMedicine.uses && selectedMedicine.uses.map((use, idx) => (
                            <div key={idx} className="flex items-start space-x-2.5 p-3.5 bg-emerald-50/40 border border-emerald-100/50 rounded-xl">
                              <span className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-xs font-black shrink-0">{idx + 1}</span>
                              <span className="text-sm font-semibold text-slate-700">{use}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h3 className="text-base font-black text-slate-800 mb-2 uppercase tracking-wide flex items-center space-x-1.5">
                          <FileText className="w-5 h-5 text-teal-600" />
                          <span>Standard Dosage Guidelines</span>
                        </h3>
                        <p className="text-sm leading-relaxed block bg-teal-50/20 p-4 border border-teal-100 text-teal-900 rounded-2xl font-medium italic">
                          "{selectedMedicine.dosage}"
                        </p>
                      </div>

                      <div>
                        <h3 className="text-base font-black text-slate-800 mb-2 uppercase tracking-wide flex items-center space-x-1.5">
                          <Clock className="w-5 h-5 text-teal-600" />
                          <span>Storage Instructions</span>
                        </h3>
                        <p className="text-sm text-slate-600 bg-white/40 p-3.5 border border-slate-200/50 rounded-xl leading-relaxed">
                          {selectedMedicine.storage}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Tab Contents: Safety */}
                  {detailsTab === "safety" && (
                    <div className="space-y-6 animate-fade-in text-slate-700">
                      <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-2xl flex items-start space-x-3.5">
                        <AlertTriangle className="w-5.5 h-5.5 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <h4 className="text-sm font-bold text-amber-900 uppercase tracking-wide">Critical Blackbox Warnings</h4>
                          <p className="text-xs font-medium text-amber-800 mt-1 leading-relaxed">{selectedMedicine.warnings}</p>
                        </div>
                      </div>

                      <div>
                        <h3 className="text-base font-black text-slate-800 mb-3 uppercase tracking-wide flex items-center space-x-1.5">
                          <AlertTriangle className="w-5 h-5 text-red-500" />
                          <span>Known Adverse Side Effects</span>
                        </h3>
                        <div className="space-y-2">
                          {selectedMedicine.sideEffects && selectedMedicine.sideEffects.map((side, idx) => (
                            <div key={idx} className="flex items-center space-x-2.5 p-3 bg-red-50/30 border border-red-100/50 rounded-xl">
                              <span className="w-1.5 h-1.5 bg-red-400 rounded-full"></span>
                              <span className="text-xs font-semibold text-slate-700">{side}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 bg-white/40 border border-slate-200/50 rounded-2xl">
                          <h4 className="text-sm font-bold text-slate-800 uppercase tracking-widest mb-2 font-semibold text-slate-700">Precautions</h4>
                          <p className="text-xs text-slate-600 leading-relaxed">{selectedMedicine.precautions}</p>
                        </div>
                        <div className="p-4 bg-white/40 border border-slate-200/50 rounded-2xl">
                          <h4 className="text-sm font-bold text-slate-800 uppercase tracking-widest mb-2 font-semibold text-slate-700">Contraindications</h4>
                          <p className="text-xs text-slate-600 leading-relaxed">{selectedMedicine.contraindications}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Tab Contents: Maternity */}
                  {detailsTab === "maternity" && (
                    <div className="space-y-6 animate-fade-in text-slate-700">
                      <div className="p-5 bg-teal-50/10 border border-teal-100 rounded-2xl space-y-3">
                        <div className="flex items-center space-x-2.5">
                          <span className="text-xl font-black bg-red-100 text-red-700 border border-red-200 px-3 py-1.5 rounded-xl uppercase leading-none">{selectedMedicine.pregnancyCategory}</span>
                          <div>
                            <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider leading-none">FDA Pregnancy Class Validation</h4>
                            <span className="text-[11px] text-slate-500 font-medium">Approved safety categorization guideline</span>
                          </div>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed pt-2 border-t border-slate-200/60">
                          <strong>Active Profile: </strong> {selectedMedicine.drugInteractions && selectedMedicine.drugInteractions.toLowerCase().includes("no vital") ? "Typically benign with strict doctor assessment." : "Cross-referenced safety benchmarks show careful medical supervision is highly advised."}
                        </p>
                      </div>

                      <div>
                        <h3 className="font-bold text-slate-800 text-sm uppercase tracking-wide mb-2">Interacting Pharmaceutical Formulations</h3>
                        <div className="p-4 bg-white/45 border border-slate-200/50 rounded-2xl text-xs leading-relaxed text-slate-600">
                          {selectedMedicine.drugInteractions}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Tab Contents: Alternatives */}
                  {detailsTab === "alternatives" && (
                    <div className="space-y-4 animate-fade-in">
                      <div className="border-b border-slate-200 pb-2">
                        <h4 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Identical Formulas in Bangladesh</h4>
                        <p className="text-xs text-slate-500 font-medium select-none">These alternate brands have the exact same active generic mapping. Select any to browse details dynamically.</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {selectedMedicine.alternatives && selectedMedicine.alternatives.map((altBrand, idx) => {
                          // Extract core formula name for lookups
                          const cleanName = altBrand.split("(")[0].trim();
                          
                          return (
                            <div
                              key={idx}
                              onClick={() => handleSelectMedicine(`ai-${cleanName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`)}
                              className="bg-white/60 hover:bg-white border border-slate-200/60 hover:border-teal-500/80 p-4 rounded-xl flex items-center justify-between group cursor-pointer transition-all shadow-sm hover:shadow-md"
                            >
                              <div className="flex items-center space-x-3.5">
                                <div className="w-9 h-9 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-xs shrink-0 group-hover:bg-teal-50 group-hover:text-teal-700">
                                  {selectedMedicine.dosageForm === "Tablet" ? "Tab" : selectedMedicine.dosageForm === "Capsule" ? "Cap" : "Liq"}
                                </div>
                                <div className="flex flex-col">
                                  <span className="text-sm font-bold text-slate-800 group-hover:text-teal-700 transition-colors">{cleanName}</span>
                                  <span className="text-[10px] text-slate-500 font-medium italic select-none">
                                    {altBrand.includes("(") ? altBrand.substring(altBrand.indexOf("(")) : "(BD Pharma)"}
                                  </span>
                                </div>
                              </div>
                              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-teal-600 group-hover:translate-x-0.5 transition-all" />
                            </div>
                          );
                        })}
                      </div>

                      <p className="text-[10px] text-slate-400 mt-2 select-none uppercase tracking-widest font-semibold text-center italic">Alternative pricing may deviate minimally based on wholesale adjustments.</p>
                    </div>
                  )}

                </div>

              </div>
            )}
          </div>
        )}

        {/* -------------------- HOME PAGE ROUTE -------------------- */}
        {activeTab === "home" && !selectedMedicineId && (
          <div className="space-y-10 animate-fade-in">
            
            {/* Elegant glassmorphic HERO area */}
            <div className="relative bg-white/20 backdrop-blur-xl border border-white/40 rounded-3xl p-6 md:p-10 flex flex-col items-center justify-center shadow-2xl overflow-hidden min-h-[380px]">
              
              {/* Animated decorative orbs */}
              <div className="absolute -top-10 -left-10 w-40 h-40 bg-teal-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 pointer-events-none"></div>
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-cyan-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 pointer-events-none"></div>
              
              {/* Pill badge indicator */}
              <div className="mb-4 inline-flex items-center space-x-1 px-3 py-1 bg-white/70 border border-slate-200/50 rounded-full text-xs font-bold text-teal-800 shadow-sm animate-pulse">
                <Shield className="w-3.5 h-3.5 text-teal-600" />
                <span>Verified Bangladesh DGDA Formula Database</span>
              </div>

              <h1 className="text-2xl md:text-5xl font-extrabold text-slate-900 tracking-tight text-gradient-premium mb-3 text-center md:max-w-2xl">
                Find Accurate Bangladesh Medicine Information
              </h1>
              <p className="text-sm md:text-base text-slate-600 font-medium mb-8 max-w-xl text-center leading-relaxed">
                Empowering patients and clinicians with official, dynamically-mapped indices of over 35,000+ brand registrations across Bangladesh.
              </p>
              
              {/* Hero Search input & Suggestions trigger box */}
              <div className="w-full max-w-2xl relative" ref={suggestionRef}>
                <form onSubmit={(e) => handleSearchSubmit(e)} className="flex relative">
                  <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none">
                    <Search className="w-5 h-5 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => { setSearchQuery(e.target.value); setShowSuggestions(true); }}
                    onFocus={() => setShowSuggestions(true)}
                    placeholder="Search e.g. Napa, Paracetamol, Seclo, Beximco, Square..."
                    className="w-full pl-14 pr-32 py-4 mr-0 bg-white/90 border-0 rounded-2xl shadow-xl focus:ring-4 focus:ring-teal-500/20 md:text-lg text-slate-800 outline-none placeholder-slate-400 transition-all"
                  />
                  <div className="absolute right-2 top-2 bottom-2 flex space-x-1.5">
                    <button
                      type="submit"
                      className="px-4 md:px-6 bg-teal-600 text-white rounded-xl text-sm font-bold shadow-lg shadow-teal-600/20 hover:bg-teal-700 transition-all cursor-pointer"
                    >
                      Search
                    </button>
                    {/* Ask AI Dynamic tool */}
                    <button
                      type="button"
                      onClick={handleAiLookup}
                      disabled={aiAnalyzing}
                      className="px-3.5 bg-gradient-to-r from-teal-500 to-cyan-600 text-pink-50 rounded-xl font-bold shadow-md shadow-cyan-600/10 hover:opacity-90 disabled:opacity-50 flex items-center justify-center transition-all cursor-pointer"
                      title="Request real-time diagnostic AI search"
                    >
                      {aiAnalyzing ? (
                        <RefreshCw className="w-4 h-4 animate-spin text-white" />
                      ) : (
                        <Sparkles className="w-4 h-4 text-white fill-white" />
                      )}
                    </button>
                  </div>
                </form>

                {/* Autocomplete Suggestions drop-panel */}
                {showSuggestions && suggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl border border-slate-200/70 overflow-hidden z-30 animate-fade-in">
                    <div className="px-4 py-2 border-b border-slate-100 bg-slate-50 text-[10px] uppercase tracking-wider font-extrabold text-slate-400 select-none">Suggestions matching input</div>
                    <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
                      {suggestions.map((sug) => (
                        <div
                          key={sug.id}
                          onClick={() => {
                            setSearchQuery(sug.brandName);
                            setShowSuggestions(false);
                            handleSelectMedicine(sug.id);
                          }}
                          className="px-4 py-3 hover:bg-teal-50/70 cursor-pointer flex items-center justify-between transition-colors"
                        >
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-slate-800">{sug.brandName}</span>
                            <span className="text-xs text-slate-500 italic mt-0.5">{sug.genericName}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className="text-[10px] font-bold bg-slate-100 rounded-full px-2 py-0.5 text-slate-600">{sug.dosageForm}</span>
                            <span className="text-[10px] text-slate-400 font-medium truncate max-w-[120px] hidden sm:block">{sug.manufacturer ? sug.manufacturer.split(" ")[0] : "BD Pharma"}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Trending topics */}
              <div className="mt-8 flex items-center flex-wrap gap-2.5 justify-center text-xs">
                <span className="text-slate-500 font-bold uppercase tracking-wider select-none">Trending BD Searches:</span>
                {["Napa 500mg", "Seclo 20mg", "Fexo 120mg", "Sergel 20mg", "Orsaline-N", "Zimax 500mg"].map((t) => (
                  <button
                    key={t}
                    onClick={() => { setSearchQuery(t); handleSearchSubmit(null, t); }}
                    className="px-3 py-1 bg-white/50 border border-white/60 hover:border-teal-500/50 rounded-full hover:bg-white text-slate-600 font-bold transition-all shadow-sm flex items-center space-x-1 cursor-pointer"
                  >
                    <span>{t}</span>
                  </button>
                ))}
              </div>

            </div>

            {/* Popular and Quick Categories row */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-black text-slate-800 uppercase tracking-wider">Populated Categories</h2>
                  <p className="text-xs text-slate-500 font-medium font-semibold select-none">Browse target therapeutic categories instantaneously.</p>
                </div>
                <button
                  onClick={() => setActiveTab("categories")}
                  className="text-xs font-bold text-teal-600 hover:text-teal-700 flex items-center space-x-1 transition-colors cursor-pointer"
                >
                  <span>See all categories</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                {categories.slice(0, 5).map((cat) => (
                  <div
                    key={cat.id}
                    onClick={() => {
                      setFilterCategory(cat.name);
                      setActiveTab("all-medicines");
                      setSelectedMedicineId(null);
                    }}
                    className="bg-white/50 hover:bg-white border border-white p-4 rounded-2xl group cursor-pointer hover:shadow-xl hover:-translate-y-0.5 transition-all flex flex-col justify-between"
                  >
                    <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-black group-hover:bg-teal-600 group-hover:text-white transition-all mb-3 shadow-inner">
                      <Layers className="w-5 h-5" />
                    </div>
                    <span className="text-sm font-bold text-slate-800 group-hover:text-teal-600 transition-colors truncate">{cat.name}</span>
                    <span className="text-[10px] text-slate-400 font-medium mt-1 uppercase tracking-widest">{cat.count} Medicines</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recently Viewed and Bookmarks */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Popular list grid (8 cols) */}
              <div className="lg:col-span-8 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-black text-slate-800 uppercase tracking-wider">Trending Medicines</h2>
                    <p className="text-xs text-slate-500 font-medium font-semibold select-none">Frequently researched general medications.</p>
                  </div>
                  <button
                    onClick={() => { resetFilters(); setActiveTab("all-medicines"); }}
                    className="text-xs font-bold text-teal-600 hover:text-teal-700 flex items-center space-x-1 cursor-pointer"
                  >
                    <span>View all database</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {POPULAR_MEDICINES.slice(0, 4).map((med) => (
                    <div
                      key={med.id}
                      onClick={() => handleSelectMedicine(med.id)}
                      className="bg-white/60 border border-white/80 rounded-2xl p-4 flex flex-col group cursor-pointer hover:shadow-xl hover:-translate-y-0.5 transition-all relative overflow-hidden justify-between h-40"
                    >
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-[10px] font-bold text-teal-600 bg-teal-50 px-2.5 py-0.5 rounded-full select-none uppercase">{med.dosageForm}</span>
                          <span className="text-xs font-bold text-slate-850 truncate select-none leading-none">৳ {med.price.split(" per ")[0]}</span>
                        </div>

                        <h3 className="font-bold text-slate-800 group-hover:text-teal-600 transition-colors mt-1 truncate">{med.brandName}</h3>
                        <p className="text-xs text-slate-500 italic truncate select-text mt-0.5">{med.genericName}</p>
                      </div>
                      
                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-medium leading-none">
                        <span className="truncate max-w-[170px]">{med.manufacturer}</span>
                        <span className="bg-slate-100 text-slate-500 font-bold px-1.5 py-0.5 rounded shrink-0">{med.strength}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sidebars recently viewed panel (4 cols) */}
              <div className="lg:col-span-4 bg-white/40 backdrop-blur-md border border-white/50 rounded-3xl p-5 shadow-lg space-y-5">
                <div>
                  <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest flex items-center space-x-1.5">
                    <Clock className="w-4.5 h-4.5 text-teal-600" />
                    <span>Recently Visualized</span>
                  </h3>
                  <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wide font-bold">Saved locally on your device</p>
                </div>

                <div className="divide-y divide-slate-200/65">
                  {recentlyViewed.length === 0 ? (
                    <p className="text-xs text-slate-500 py-3 italic font-medium">No recently viewed medicines. Click any medicine details to begin logging.</p>
                  ) : (
                    recentlyViewed.map((viewedMed) => (
                      <div
                        key={viewedMed.id}
                        onClick={() => handleSelectMedicine(viewedMed.id)}
                        className="py-3 flex items-center space-x-3.5 cursor-pointer hover:text-teal-600 group transition-all"
                      >
                        <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center font-black text-xs shrink-0 select-none">
                          {viewedMed.dosageForm ? viewedMed.dosageForm.charAt(0) : "M"}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-xs font-bold text-slate-800 group-hover:text-teal-700 transition-colors truncate">{viewedMed.brandName}</span>
                          <span className="text-[10px] text-slate-400 truncate mt-0.5 italic">{viewedMed.genericName}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* App general info card */}
                <div className="p-4 bg-teal-50/20 border border-teal-100/60 rounded-2xl space-y-2">
                  <div className="flex items-center space-x-1 text-xs font-bold text-teal-800 uppercase tracking-wider">
                    <Info className="w-4 h-4 text-teal-600" />
                    <span>General Stat Indicators</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs pt-2">
                    <div className="flex flex-col">
                      <span className="font-extrabold text-slate-800 text-lg">35K+</span>
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">Listed Regs</span>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-extrabold text-slate-800 text-lg">180+</span>
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">Manufacturers</span>
                    </div>
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}

        {/* -------------------- MEDICINE LISTING / CATALOG PAGE ROUTE -------------------- */}
        {activeTab === "all-medicines" && !selectedMedicineId && (
          <div className="animate-fade-in flex flex-col space-y-6">
            
            {/* Header Title with quick count status */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white/20 backdrop-blur-md p-4 rounded-2xl border border-white/55">
              <div>
                <h1 className="text-xl font-black text-slate-800 uppercase tracking-wider flex items-center space-x-1.5">
                  <Compass className="w-5.5 h-5.5 text-teal-600" />
                  <span>Interactive Medicines Catalog</span>
                </h1>
                <p className="text-xs text-slate-500 font-medium">Filtering a collection of approved pharmaceutical variants in Bangladesh.</p>
              </div>

              {/* View layout mode switch and stats indicator */}
              <div className="flex items-center space-x-3 self-end md:self-auto">
                <span className="text-[11px] font-bold bg-white/60 text-teal-700 px-3 py-1.5 rounded-xl border border-slate-200/40 shadow-sm uppercase tracking-wider leading-none">
                  {totalMedicinesCount} Found entries
                </span>
                
                <div className="flex bg-white/60 p-1.5 rounded-xl border border-slate-200/50">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${viewMode === "grid" ? "bg-teal-600 text-white" : "text-slate-400 hover:text-slate-600"}`}
                  >
                    <Grid className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`p-1.5 rounded-lg transition-colors cursor-pointer ${viewMode === "list" ? "bg-teal-600 text-white" : "text-slate-400 hover:text-slate-600"}`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Quick alphabetical searching strip */}
            <div className="flex items-center space-x-1.5 overflow-x-auto bg-white/30 backdrop-blur-sm p-2 rounded-xl border border-white/50 no-scrollbar select-none">
              <span className="text-[10px] font-black shrink-0 text-slate-400 uppercase tracking-widest pl-2">Starts with:</span>
              <button
                onClick={() => { setFilterAlphabet(""); setCurrentPage(1); }}
                className={`py-1 px-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${filterAlphabet === "" ? "bg-teal-600 text-white" : "bg-white/40 hover:bg-white text-slate-600"}`}
              >
                All
              </button>
              {Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ").map((char) => (
                <button
                  key={char}
                  onClick={() => { setFilterAlphabet(char); setCurrentPage(1); }}
                  className={`w-7 h-7 flex items-center justify-center rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${filterAlphabet === char ? "bg-teal-600 text-white" : "bg-white/40 hover:bg-white text-slate-600"}`}
                >
                  {char}
                </button>
              ))}
            </div>

            {/* Catalog Main Grid: Left Sidebar filter (3 cols) + Right matching collection list (9 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* MOBILE FILTER TOGGLE */}
              <div className="lg:hidden flex justify-end">
                <button
                  onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
                  className="flex items-center space-x-1.5 px-4 py-2.5 bg-teal-600 text-white rounded-xl text-sm font-bold shadow-md shadow-teal-600/25 cursor-pointer"
                >
                  <Filter className="w-4 h-4" />
                  <span>{mobileFilterOpen ? "Hide Filter Options" : "Show Filter Options"}</span>
                </button>
              </div>

              {/* Filters sheet (3 cols) */}
              <aside className={`${mobileFilterOpen ? "block" : "hidden"} lg:block lg:col-span-3 bg-white/40 backdrop-blur-md rounded-2xl p-5 border border-white/50 space-y-6 shadow-md`}>
                
                <div className="flex items-center justify-between border-b border-slate-200/50 pb-3 select-none">
                  <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center space-x-1.5">
                    <Filter className="w-4 h-4 text-teal-600" />
                    <span>Catalog Filters</span>
                  </h3>
                  <button onClick={resetFilters} className="text-[10px] text-teal-600 hover:text-teal-700 font-extrabold uppercase tracking-wide cursor-pointer">
                    Clear all
                  </button>
                </div>

                {/* Filters Input Area: Category selection */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-widest select-none">Med Category</label>
                  <select
                    value={filterCategory}
                    onChange={(e) => { setFilterCategory(e.target.value); setCurrentPage(1); }}
                    className="w-full text-xs font-medium rounded-xl border border-slate-200 bg-white/70 p-2.5 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  >
                    <option value="">-- All Categories --</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                {/* Dosage form selection */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-widest select-none">Dosage Form</label>
                  <select
                    value={filterDosageForm}
                    onChange={(e) => { setFilterDosageForm(e.target.value); setCurrentPage(1); }}
                    className="w-full text-xs font-medium rounded-xl border border-slate-200 bg-white/70 p-2.5 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  >
                    <option value="">-- All Dosage Forms --</option>
                    {["Tablet", "Capsule", "Syrup", "Injection", "Cream", "Ointment", "Drops", "Inhaler", "Powder"].map((form) => (
                      <option key={form} value={form}>{form}</option>
                    ))}
                  </select>
                </div>

                {/* Prescription Required switcher */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-widest select-none">Prescription Requirement</label>
                  <div className="grid grid-cols-3 gap-1 bg-white/60 p-1 rounded-xl border border-slate-200/50">
                    {["all", "yes", "no"].map((opt) => (
                      <button
                        key={opt}
                        onClick={() => { setFilterPrescription(opt); setCurrentPage(1); }}
                        className={`py-1.5 rounded-lg text-[10px] font-bold uppercase transition-colors cursor-pointer ${filterPrescription === opt ? "bg-teal-600 text-white" : "text-slate-500 hover:text-slate-600"}`}
                      >
                        {opt === "all" ? "All" : opt === "yes" ? "Rx" : "OTC"}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Manufacturer picker input */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-widest select-none font-semibold">Manufacturer (BD)</label>
                  <select
                    value={filterManufacturer}
                    onChange={(e) => { setFilterManufacturer(e.target.value); setCurrentPage(1); }}
                    className="w-full text-xs font-medium rounded-xl border border-slate-200 bg-white/70 p-2.5 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  >
                    <option value="">-- All Companies --</option>
                    {["Square Pharmaceuticals", "Beximco Pharmaceuticals", "Incepta Pharmaceuticals", "The Acme Laboratories", "Renata Limited", "Healthcare Pharmaceuticals", "Aristopharma Limited", "Opsonin Pharma", "SMC Enterprise"].map((co) => (
                      <option key={co} value={co}>{co.split(" ")[0]}</option>
                    ))}
                  </select>
                </div>

                {/* Order Selector Sorting */}
                <div className="space-y-2 border-t border-slate-200/50 pt-4">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-widest flex items-center space-x-1.5 select-none">
                    <ArrowUpDown className="w-3.5 h-3.5 text-teal-600" />
                    <span>Order Sorted By</span>
                  </label>
                  <select
                    value={filterSort}
                    onChange={(e) => { setFilterSort(e.target.value); setCurrentPage(1); }}
                    className="w-full text-xs font-medium rounded-xl border border-slate-200 bg-white/70 p-2.5 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  >
                    <option value="popular">Popularity Rank</option>
                    <option value="name-asc">Alphabetical (A - Z)</option>
                    <option value="name-desc">Alphabetical (Z - A)</option>
                    <option value="updated">Recently Cataloged</option>
                  </select>
                </div>

              </aside>

              {/* Medicine Grid matches (9 cols) */}
              <div className="lg:col-span-9 flex flex-col space-y-6">
                
                {/* Loader block */}
                {medsLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {Array.from({ length: 6 }).map((_, idx) => (
                      <div key={idx} className="bg-white/40 h-44 rounded-2xl border border-slate-200/50 animate-pulse"></div>
                    ))}
                  </div>
                ) : medicines.length === 0 ? (
                  <div className="bg-white/50 border border-slate-200/60 rounded-3xl p-10 flex flex-col items-center justify-center text-center space-y-4">
                    <div className="p-4 bg-teal-50 rounded-full text-teal-600 mb-2">
                      <Search className="w-8 h-8" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-800">No Match Found in Database</h3>
                    <p className="text-sm text-slate-500 max-w-sm leading-relaxed">
                      We couldn't locate any records matching your current active search parameters. Ask Gemini to map and generate this formula instantly from the Bangladesh Directorate of Drug Administration!
                    </p>
                    
                    {searchQuery.trim().length > 1 && (
                      <button
                        onClick={handleAiLookup}
                        className="py-2.5 px-5 bg-gradient-to-r from-teal-500 to-cyan-600 text-white font-bold rounded-xl shadow-md flex items-center space-x-2 hover:opacity-90 transition-opacity cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4 fill-white text-white" />
                        <span>Query DGDA via AI Registry Mapping</span>
                      </button>
                    )}

                    <button onClick={resetFilters} className="text-xs font-bold text-teal-600 hover:underline cursor-pointer">
                      Reset listing filters
                    </button>
                  </div>
                ) : (
                  /* Medicine Grid renderer */
                  <div className={viewMode === "grid" ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" : "flex flex-col space-y-3"}>
                    
                    {medicines.map((med) => (
                      <div
                        key={med.id}
                        onClick={() => handleSelectMedicine(med.id)}
                        className={`bg-white/60 border border-white hover:border-teal-400 group cursor-pointer hover:shadow-xl hover:-translate-y-0.5 transition-all relative overflow-hidden flex flex-col justify-between ${viewMode === "grid" ? "p-4 rounded-2xl h-44" : "p-4 rounded-xl"}`}
                      >
                        
                        {/* Grid Content Layout */}
                        {viewMode === "grid" ? (
                          <>
                            <div>
                              <div className="flex justify-between items-center mb-2">
                                <span className="text-[9px] font-black tracking-widest text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full select-none uppercase">{med.dosageForm}</span>
                                <span className="text-xs font-extrabold text-slate-820">৳ {med.price ? med.price.split(" per ")[0] : "4"}</span>
                              </div>

                              <h4 className="font-extrabold text-slate-850 group-hover:text-teal-600 transition-colors mt-2 truncate">{med.brandName}</h4>
                              <p className="text-xs text-slate-500 italic mt-0.5 truncate">{med.genericName}</p>
                            </div>
                            
                            <div className="mt-4 pt-3.5 border-t border-slate-100 flex justify-between items-center text-[10px] text-slate-400 font-medium">
                              <span className="truncate max-w-[130px]">{med.manufacturer ? med.manufacturer.split(" ")[0] : "BD"} Pharma</span>
                              <span className="bg-slate-100 text-slate-500 font-bold rounded px-1.5 py-0.5 font-sans whitespace-nowrap">{med.strength}</span>
                            </div>
                          </>
                        ) : (
                          /* List Content Layout */
                          <div className="flex items-center justify-between w-full">
                            <div className="flex items-center space-x-3.5 min-w-0">
                              <div className="w-9 h-9 bg-teal-50 text-teal-700 font-black rounded-lg flex items-center justify-center text-xs shrink-0 select-none">
                                {med.dosageForm ? med.dosageForm.charAt(0) : "M"}
                              </div>
                              <div className="flex flex-col min-w-0">
                                <span className="font-extrabold text-slate-800 group-hover:text-teal-600 transition-colors truncate">{med.brandName}</span>
                                <span className="text-xs text-slate-500 italic truncate">{med.genericName} &bull; {med.strength}</span>
                              </div>
                            </div>
                            <div className="flex items-center space-x-3 text-right">
                              <div className="flex flex-col">
                                <span className="text-xs font-extrabold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-lg">৳ {med.price ? med.price.split(" per ")[0] : "4"}</span>
                                <span className="text-[9px] text-slate-400 block font-medium mt-1 uppercase tracking-wide truncate max-w-[110px]">{med.manufacturer ? med.manufacturer.split(" ")[0] : "BD"}</span>
                              </div>
                              <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-teal-600 group-hover:translate-x-0.5 transition-all" />
                            </div>
                          </div>
                        )}

                      </div>
                    ))}

                  </div>
                )}

                {/* Pagination Controls bar */}
                {totalPages > 1 && (
                  <div className="flex justify-center items-center space-x-3 pt-4 border-t border-slate-200/50">
                    <button
                      onClick={() => setCurrentPage((c) => Math.max(1, c - 1))}
                      disabled={currentPage === 1 || medsLoading}
                      className="px-4 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold disabled:opacity-40 transition-all select-none cursor-pointer"
                    >
                      Previous
                    </button>
                    <span className="text-xs font-bold text-slate-500">
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      onClick={() => setCurrentPage((c) => Math.min(totalPages, c + 1))}
                      disabled={currentPage === totalPages || medsLoading}
                      className="px-4 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold disabled:opacity-40 transition-all select-none cursor-pointer"
                    >
                      Next
                    </button>
                  </div>
                )}

              </div>

            </div>

          </div>
        )}

        {/* -------------------- MEDICINE CATEGORIES VIEW ROUTE -------------------- */}
        {activeTab === "categories" && !selectedMedicineId && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-white/20 backdrop-blur-md p-5 rounded-2xl border border-white/55">
              <h1 className="text-xl font-black text-slate-800 uppercase tracking-wider flex items-center space-x-1.5 select-none animate-fade-in">
                <Layers className="w-5.5 h-5.5 text-teal-600" />
                <span>Therapeutic Classes Mapping</span>
              </h1>
              <p className="text-xs text-slate-500 font-medium select-none">Identify medicine groups by functional application and drug classification.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  onClick={() => {
                    setFilterCategory(cat.name);
                    setActiveTab("all-medicines");
                    setSelectedMedicineId(null);
                  }}
                  className="bg-white/60 hover:bg-white border border-white hover:border-teal-400 p-6 rounded-2xl cursor-pointer shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all flex flex-col justify-between h-48 group"
                >
                  <div className="flex flex-col space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-black group-hover:bg-teal-600 group-hover:text-white transition-all shadow-inner">
                        <Layers className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-bold text-teal-700 bg-teal-50/50 px-2.5 py-1 rounded-full uppercase tracking-widest">{cat.count} Variants</span>
                    </div>
                    <h3 className="font-extrabold text-slate-800 text-base group-hover:text-teal-600 transition-colors leading-snug">{cat.name}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed font-semibold">{cat.description}</p>
                  </div>

                  <span className="text-[10px] text-teal-600 font-bold group-hover:underline self-end flex items-center">
                    Browse therapeutic variants <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* -------------------- ABOUT & MEDICAL DISCLAIMER ROUTE -------------------- */}
        {activeTab === "about" && !selectedMedicineId && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in">
            
            {/* Disclaimer left block (8 cols) */}
            <div className="lg:col-span-8 bg-white/50 backdrop-blur-md border border-white/60 rounded-3xl p-6 shadow-lg space-y-6">
              
              <div className="border-b border-slate-200/75 pb-3">
                <span className="text-[10px] font-black uppercase text-teal-600 tracking-widest block mb-1 select-none">Standard Medical Disclaimer</span>
                <h1 className="text-2xl font-black text-slate-800 leading-none uppercase tracking-tight">Legal Usage Policy</h1>
              </div>

              <div className="space-y-4 text-sm text-slate-600 leading-relaxed font-semibold">
                <p>
                  All clinical pharmaceutical facts, indices, prices, alternatives, and information items provided on <strong>MedBD</strong> are index mappings constructed for general educational and scientific overview purposes strictly.
                </p>
                <div className="border-l-4 border-amber-400 bg-amber-50/40 p-4 rounded-r-xl text-amber-900 text-xs">
                  <strong>CRITICAL WARNING: </strong> We do NOT sell medications, write prescriptions, supply diagnostics, or execute clinical check procedures. Always schedule a diagnostic evaluation with a licensed clinical physician or medicine registration authority in Bangladesh before deciding to consume any pharmaceuticals or formulation.
                </div>
                <p>
                  Data elements displayed in our interface represent typical market trends in Bangladesh. Brand availability, price variants, retail price caps, packaging volumes, and generic options are subject to change anytime by corresponding manufacturers or regulatory actions by the DGDA (Directorate General of Drug Administration).
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-100 p-5 rounded-2xl text-xs space-y-2 font-semibold">
                <h4 className="font-bold text-slate-800 uppercase tracking-widest">Medical Emergencies</h4>
                <p className="text-slate-500">
                  If you are experiencing a severe health crisis, drug side reaction, or other physical issue, please dial Bangladesh national emergency number <strong>999</strong> immediately or visit the closest professional hospital.
                </p>
              </div>

            </div>

            {/* Quick stats and references right block (4 cols) */}
            <div className="lg:col-span-4 bg-white/40 backdrop-blur-md border border-white/50 rounded-3xl p-6 shadow-md space-y-5 select-none text-slate-600 text-xs leading-relaxed font-semibold">
              
              <div>
                <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest mb-1 shadow-sm font-black">Verified References</h3>
                <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wide">Data origins map & updates</span>
              </div>

              <div className="space-y-3 font-semibold">
                <div className="p-3 bg-teal-50/20 border border-teal-100 rounded-lg flex items-center space-x-2.5">
                  <Globe className="w-4 h-4 text-teal-600" />
                  <span>Directorate of Drug Administration (DGDA)</span>
                </div>
                <div className="p-3 bg-teal-50/20 border border-teal-100 rounded-lg flex items-center space-x-2.5">
                  <Building className="w-4 h-4 text-teal-600" />
                  <span>BD National Formulary Guidelines (BDNF)</span>
                </div>
                <div className="p-3 bg-teal-50/20 border border-teal-100 rounded-lg flex items-center space-x-2.5">
                  <FileText className="w-4 h-4 text-teal-600" />
                  <span>Essential Drugs Company Limited (EDCL)</span>
                </div>
              </div>

              <p className="text-[10px] text-slate-400 leading-normal block pt-3 border-t border-slate-200 font-normal italic">
                MedBD utilizes dynamic REST caching APIs to retain stable local indexes and integrates the ultra-modern Google Gemini models to assist with dynamically translating obscure pharmaceutical formulas beautifully when matching preseeded local references are missing.
              </p>

            </div>

          </div>
        )}

        {/* -------------------- INTERACTIVE DEVELOPER API PLAYGROUND -------------------- */}
        {activeTab === "api-doc" && !selectedMedicineId && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in text-slate-700">
            {/* Left Column: API Directory & Documentation (7 Cols) */}
            <div className="lg:col-span-7 bg-white/50 backdrop-blur-md border border-white/60 rounded-3xl p-6 shadow-lg space-y-6">
              <div className="border-b border-slate-200/75 pb-3">
                <span className="text-[10px] font-black uppercase text-teal-600 tracking-widest block mb-1">Developer Services</span>
                <h1 className="text-2xl font-black text-slate-800 tracking-tight leading-none uppercase">Bangladesh Medicine REST API</h1>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed font-semibold">
                We expose a public RESTful endpoint suite allowing developers to query, analyze, and list all registered brand names, formulas, and pharmaceutical manufacturers in Bangladesh.
              </p>

              <div className="space-y-4">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">Available Endpoints</h3>
                
                {/* Endpoint 1 */}
                <div className="bg-white/80 p-4 rounded-2xl border border-slate-200/50 shadow-sm space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2.5 py-0.5 rounded-md uppercase">GET</span>
                    <code className="text-xs font-mono font-bold text-slate-800">/api/bangladesh-medicines</code>
                  </div>
                  <p className="text-xs text-slate-500 font-semibold">
                    Retrieve the definitive profile of any Bangladesh brand or generic name. Integrates live internet-grounded matching with DGDA directories when localized seeds fall short.
                  </p>
                  <div className="text-[10px] font-mono text-slate-400">
                    <strong>Query parameters:</strong> q (string, required) &mdash; e.g. <code className="text-teal-600 font-bold">?q=Seclo%2020</code>
                  </div>
                </div>

                {/* Endpoint 2 */}
                <div className="bg-white/80 p-4 rounded-2xl border border-slate-200/50 shadow-sm space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2.5 py-0.5 rounded-md uppercase">GET</span>
                    <code className="text-xs font-mono font-bold text-slate-800">/api/medicines</code>
                  </div>
                  <p className="text-xs text-slate-500 font-semibold">
                    Queries and filters the preloaded pharmaceutical registration database.
                  </p>
                  <div className="text-[10px] font-mono text-slate-400">
                    <strong>Query parameters:</strong> searchQuery, category, dosageForm, manufacturer, page, limit
                  </div>
                </div>

                {/* Endpoint 3 */}
                <div className="bg-white/80 p-4 rounded-2xl border border-slate-200/50 shadow-sm space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="bg-amber-100 text-amber-800 text-[10px] font-black px-2.5 py-0.5 rounded-md uppercase">POST</span>
                    <code className="text-xs font-mono font-bold text-slate-800">/api/medicines/ai-lookup</code>
                  </div>
                  <p className="text-xs text-slate-500 font-semibold">
                    Map dynamic user clinical queries or symptoms to specific chemical ingredients and registered brands in Bangladesh.
                  </p>
                  <div className="text-[10px] font-mono text-slate-400">
                    <strong>JSON Payload:</strong> <code className="bg-slate-100 p-0.5 rounded">{"{ \"searchQuery\": \"Napa\" }"}</code>
                  </div>
                </div>

                {/* Endpoint 4 */}
                <div className="bg-white/80 p-4 rounded-2xl border border-slate-200/50 shadow-sm space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2.5 py-0.5 rounded-md uppercase">GET</span>
                    <code className="text-xs font-mono font-bold text-slate-800">/api/suggestions</code>
                  </div>
                  <p className="text-xs text-slate-500 font-semibold">
                    Autocomplete queries returning rapid predictive brand and generic suggestions for search dropdown panels.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Live Testing Playground (5 Cols) */}
            <div className="lg:col-span-5 bg-slate-900 text-slate-100 border border-slate-800 rounded-3xl p-6 shadow-2xl flex flex-col space-y-5">
              <div>
                <span className="text-[10px] font-black uppercase text-teal-400 tracking-widest block mb-1">Live Developer terminal</span>
                <h3 className="text-lg font-black text-white tracking-tight uppercase font-extrabold">Interactive Playground</h3>
              </div>

              {/* Endpoint selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-400 block">HTTP Request Target</label>
                <div className="grid grid-cols-1 gap-2">
                  <select
                    value={apiEndpoint}
                    onChange={(e) => {
                      setApiEndpoint(e.target.value);
                      if (e.target.value === "/api/suggestions") {
                        setApiQueryInput("Napa");
                      } else {
                        setApiQueryInput("Napa Extra");
                      }
                    }}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-200 outline-none focus:ring-2 focus:ring-teal-500 transition-all font-semibold"
                  >
                    <option value="/api/bangladesh-medicines">GET /api/bangladesh-medicines (Grounding API)</option>
                    <option value="/api/medicines">GET /api/medicines (Catalog Database)</option>
                    <option value="/api/suggestions">GET /api/suggestions (Autocomplete Prefix)</option>
                  </select>
                </div>
              </div>

              {/* URL Variable input */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-400 block">Query parameter value</label>
                <div className="flex relative">
                  <input
                    type="text"
                    value={apiQueryInput}
                    onChange={(e) => setApiQueryInput(e.target.value)}
                    placeholder="e.g. Paracetamol, Napa Extra, Seclo..."
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-sm font-mono text-slate-200 outline-none focus:ring-2 focus:ring-teal-500 transition-all font-semibold"
                  />
                </div>
                <div className="flex justify-between items-center text-[10px] text-slate-500 pt-1 font-mono">
                  <span>URL Payload: <code className="text-slate-400 bg-slate-800/50 px-1 py-0.5 rounded">{apiEndpoint === "/api/bangladesh-medicines" ? "?q=" : "?searchQuery="}{encodeURIComponent(apiQueryInput)}</code></span>
                </div>
              </div>

              {/* Send Button */}
              <button
                onClick={handleTestApi}
                disabled={apiLoading}
                className="w-full py-3 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 transition-all text-white font-bold rounded-xl text-sm tracking-wide shadow-md shadow-teal-500/10 hover:shadow-teal-500/20 active:translate-y-px disabled:opacity-50 select-none flex items-center justify-center space-x-2 cursor-pointer"
              >
                {apiLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-white" />
                    <span>Executing Request on Live Host...</span>
                  </>
                ) : (
                  <>
                    <Globe className="w-4 h-4 text-white animate-pulse" />
                    <span>Run API Call</span>
                  </>
                )}
              </button>

              {/* Response Code Block Terminal */}
              <div className="flex-1 flex flex-col space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-medium text-slate-400 block font-bold">Raw JSON Output</label>
                  {apiStatus && (
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono ${apiStatus === 200 ? "bg-emerald-950/50 border border-emerald-900 text-emerald-400" : "bg-red-950/50 border border-red-900 text-red-400"}`}>
                      HTTP STATUS: {apiStatus}
                    </span>
                  )}
                </div>
                
                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 overflow-hidden h-72 flex flex-col justify-between">
                  <div className="flex-1 font-mono text-xs overflow-y-auto leading-relaxed text-slate-300 scrollbar-thin scrollbar-thumb-slate-800">
                    {apiLoading ? (
                      <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-2 select-none">
                        <RefreshCw className="w-5 h-5 animate-spin text-teal-400" />
                        <span className="font-semibold text-xs text-slate-400">Waiting for response...</span>
                      </div>
                    ) : apiResponse ? (
                      <pre className="text-emerald-400 whitespace-pre-wrap">{JSON.stringify(apiResponse.body || apiResponse, null, 2)}</pre>
                    ) : (
                      <div className="text-slate-600 font-semibold select-none flex flex-col items-center justify-center h-full text-center">
                        <span>Terminal Idle</span>
                        <span className="text-[11px] font-normal text-slate-500">Submit an API request to view active JSON response payload.</span>
                      </div>
                    )}
                  </div>

                  {apiResponse && (
                    <div className="flex justify-between items-center text-[10px] text-slate-500 pt-3 border-t border-slate-900 select-none">
                      <span>Server response time: <code className="text-teal-400 font-bold font-mono">{apiResponse.timeMs || "N/A"}</code></span>
                      <button
                        onClick={() => {
                          try {
                            navigator.clipboard.writeText(JSON.stringify(apiResponse.body, null, 2));
                            showToast("API Response copied to clipboard!", "success");
                          } catch (e) {
                            console.error(e);
                          }
                        }}
                        className="flex items-center space-x-1 hover:text-teal-400 cursor-pointer text-slate-400"
                        title="Copy perfect JSON payload to clipboard"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span className="font-bold uppercase tracking-wider">Copy json</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

      </main>

      {/* Footer Navigation panel */}
      <footer id="global-footer" className="bg-slate-900 text-white flex flex-col md:flex-row items-center justify-between p-6 px-4 md:px-8 mt-auto text-xs space-y-4 md:space-y-0">
        <div className="flex flex-col space-y-2 text-center md:text-left select-none font-semibold">
          <span className="font-extrabold text-sm text-slate-100 uppercase tracking-widest flex items-center justify-center md:justify-start">
            <Layers className="w-4 h-4 mr-2 text-teal-400" /> MedInfo BD
          </span>
          <p className="text-slate-400 font-medium">
            Copyright &copy; 2026 Bangladesh Medicine Information Manual. All medical assets are for informational use.
          </p>
        </div>

        <div className="flex items-center space-x-6 text-slate-400 font-bold uppercase tracking-wider">
          <span className="flex items-center text-[10px]"><span className="w-2.5 h-2.5 bg-emerald-500 rounded-full mr-2 shadow-lg shadow-emerald-500/50"></span> DGDA SYNCED</span>
          <span className="text-slate-500 text-[10px]">v2.4.0 PROD API</span>
        </div>
      </footer>

    </div>
  );
}
