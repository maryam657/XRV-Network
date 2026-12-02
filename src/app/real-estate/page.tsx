"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Building2, 
  Search, 
  MapPin, 
  Filter, 
  DollarSign, 
  Home, 
  Bed, 
  Bath, 
  Maximize2, 
  PlusCircle, 
  ArrowRight,
  ShieldAlert,
  ChevronRight
} from "lucide-react";

const CATEGORIES = [
  { id: "ALL", label: "All Properties" },
  { id: "RESIDENTIAL_PLOT", label: "Residential Plots" },
  { id: "COMMERCIAL_PLOT", label: "Commercial Plots" },
  { id: "HOUSE_SALE", label: "Houses for Sale" },
  { id: "HOUSE_RENT", label: "Houses for Rent" },
  { id: "PROPERTY_RESALE", label: "Property Resale" },
];

export default function RealEstatePage() {
  const [properties, setProperties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [priceFilter, setPriceFilter] = useState("ALL");

  useEffect(() => {
    fetchProperties();
  }, [selectedCategory, searchQuery, priceFilter]);

  const fetchProperties = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedCategory !== "ALL") params.append("category", selectedCategory);
      if (searchQuery.trim()) params.append("query", searchQuery.trim());

      if (priceFilter === "UNDER_500K") {
        params.append("maxPrice", "500000");
      } else if (priceFilter === "500K_1M") {
        params.append("minPrice", "500000");
        params.append("maxPrice", "1000000");
      } else if (priceFilter === "OVER_1M") {
        params.append("minPrice", "1000000");
      }

      const res = await fetch(`/api/properties?${params.toString()}`);
      const data = await res.json();
      if (data.properties) {
        setProperties(data.properties);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Header with Title and Submit CTA */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-800">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-brand-sky border border-brand-blue/30 text-xs font-semibold uppercase tracking-wider mb-3">
              <Home className="w-3.5 h-3.5" />
              Tangible Asset Marketplace
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white">
              Real Estate Opportunities
            </h1>
            <p className="text-slate-400 text-sm sm:text-base mt-2 max-w-2xl">
              Explore verified residential plots, high-yield commercial land, turnkey executive residences, and curated resale estates.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/real-estate/submit"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-brand-blue to-brand-purple text-white font-semibold text-sm shadow-lg shadow-brand-blue/20 hover:opacity-95 transition"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Submit Property Listing</span>
            </Link>
          </div>
        </div>

        {/* Prototype Disclaimer Banner */}
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-400 flex items-start gap-3">
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p>
            <strong>Local Demonstration Notice:</strong> Listings displayed are realistic development prototypes to showcase marketplace filtering, inquiry dispatching, and admin approval workflows.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search Input */}
            <div className="relative md:col-span-2">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by city, title, or keywords (e.g. Dubai, Villa, Austin, Plot)..."
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-navy-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-brand-sky"
              />
            </div>

            {/* Price Filter */}
            <div>
              <select
                value={priceFilter}
                onChange={(e) => setPriceFilter(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-navy-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-brand-sky"
              >
                <option value="ALL">All Price Ranges</option>
                <option value="UNDER_500K">Under $500,000</option>
                <option value="500K_1M">$500,000 - $1,000,000</option>
                <option value="OVER_1M">Over $1,000,000</option>
              </select>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                  selectedCategory === cat.id
                    ? "bg-brand-blue text-white shadow-md shadow-brand-blue/30"
                    : "bg-navy-950 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Property Grid */}
        {loading ? (
          <div className="text-center py-20">
            <div className="w-10 h-10 border-4 border-brand-sky border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm text-slate-400">Loading properties...</p>
          </div>
        ) : properties.length === 0 ? (
          <div className="p-16 rounded-3xl bg-slate-900/60 border border-slate-800 text-center space-y-4">
            <Building2 className="w-12 h-12 text-slate-600 mx-auto" />
            <h3 className="text-lg font-bold text-white">No properties found</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto">
              No active listings matched your search criteria. Try adjusting your filters or search keywords.
            </p>
            <button
              onClick={() => {
                setSelectedCategory("ALL");
                setSearchQuery("");
                setPriceFilter("ALL");
              }}
              className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-white hover:bg-slate-700 transition"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {properties.map((prop) => {
              let imgList: string[] = [];
              try {
                imgList = JSON.parse(prop.images);
              } catch {
                imgList = ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80"];
              }
              const mainImg = imgList[0] || "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80";

              return (
                <div
                  key={prop.id}
                  className="rounded-3xl bg-slate-900/80 border border-slate-800 overflow-hidden hover:border-brand-sky/50 transition-all duration-300 group flex flex-col shadow-lg"
                >
                  {/* Image */}
                  <div className="relative h-60 w-full overflow-hidden bg-slate-950">
                    <img
                      src={mainImg}
                      alt={prop.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-navy-950/80 backdrop-blur-md text-brand-sky border border-brand-sky/30">
                        {prop.category.replace(/_/g, " ")}
                      </span>
                    </div>
                    <div className="absolute top-3 right-3">
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/90 text-white shadow-lg">
                        ${prop.price.toLocaleString()}
                        {prop.category === "HOUSE_RENT" ? " / mo" : ""}
                      </span>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="text-xs text-slate-400 flex items-center gap-1.5 mb-2">
                        <MapPin className="w-3.5 h-3.5 text-brand-sky shrink-0" />
                        <span className="truncate">{prop.location}</span>
                      </div>
                      <h3 className="text-lg font-bold text-white group-hover:text-brand-sky transition mb-2 line-clamp-1">
                        {prop.title}
                      </h3>
                      <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-4">
                        {prop.description}
                      </p>

                      {/* Specs */}
                      <div className="grid grid-cols-3 gap-2 py-3 px-3 rounded-xl bg-navy-950/80 border border-slate-800 text-[11px] text-slate-300 mb-4 text-center">
                        <div>
                          <span className="text-slate-500 block text-[10px]">Area</span>
                          <span className="font-semibold text-white">{prop.size}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">Bedrooms</span>
                          <span className="font-semibold text-white">{prop.bedrooms || "N/A"}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">Bathrooms</span>
                          <span className="font-semibold text-white">{prop.bathrooms || "N/A"}</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between">
                      <span className="text-xs text-emerald-400 font-medium flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        Verified Listing
                      </span>
                      <Link
                        href={`/real-estate/${prop.id}`}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-slate-800 hover:bg-brand-blue px-3 py-2 rounded-xl transition"
                      >
                        <span>View Details</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
