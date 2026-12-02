"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Building2, UploadCloud, CheckCircle2, AlertCircle } from "lucide-react";

export default function SubmitPropertyPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("RESIDENTIAL_PLOT");
  const [price, setPrice] = useState("");
  const [size, setSize] = useState("");
  const [location, setLocation] = useState("");
  const [address, setAddress] = useState("");
  const [bedrooms, setBedrooms] = useState("0");
  const [bathrooms, setBathrooms] = useState("0");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80");
  const [features, setFeatures] = useState("Gated Security, Clear Deed, Prime Road Access");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/properties", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          price,
          size,
          location,
          address,
          bedrooms,
          bathrooms,
          description,
          images: [imageUrl],
          features: features.split(",").map((f) => f.trim()).filter(Boolean),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit property listing");

      setSuccess(true);
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        <div>
          <Link
            href="/real-estate"
            className="inline-flex items-center gap-2 text-xs font-semibold text-brand-sky hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Marketplace
          </Link>
        </div>

        <div className="pb-4 border-b border-slate-800">
          <h1 className="text-3xl font-extrabold text-white">Submit Property Listing</h1>
          <p className="text-slate-400 text-xs mt-1">
            List your residential plot, commercial development, or home. Listings undergo administrator verification before public publishing.
          </p>
        </div>

        {success ? (
          <div className="p-8 rounded-3xl bg-slate-900/90 border border-slate-800 text-center space-y-4 shadow-xl">
            <div className="w-14 h-14 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-white">Listing Submitted for Review!</h2>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              Your property submission has been saved to the database. An administrator can now review and approve it from the Admin Dashboard.
            </p>
            <div className="pt-4 flex justify-center gap-4">
              <Link
                href="/real-estate"
                className="px-6 py-2.5 rounded-xl bg-slate-800 text-xs font-semibold text-white hover:bg-slate-700 transition"
              >
                Browse Marketplace
              </Link>
              <Link
                href="/dashboard/real-estate"
                className="px-6 py-2.5 rounded-xl bg-brand-blue text-xs font-semibold text-white hover:bg-blue-600 transition"
              >
                View in Dashboard
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-8 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-6 shadow-2xl">
            {error && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Property Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Solaria Executive Residential Villa"
                className="w-full px-4 py-3 rounded-xl bg-navy-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-brand-sky"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-navy-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-brand-sky"
                >
                  <option value="RESIDENTIAL_PLOT">Residential Plot</option>
                  <option value="COMMERCIAL_PLOT">Commercial Plot</option>
                  <option value="HOUSE_SALE">House for Sale</option>
                  <option value="HOUSE_RENT">House for Rent</option>
                  <option value="PROPERTY_RESALE">Property Resale</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Price ($ USD)</label>
                <input
                  type="number"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g. 750000"
                  className="w-full px-4 py-3 rounded-xl bg-navy-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-brand-sky"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Area Size</label>
                <input
                  type="text"
                  required
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  placeholder="e.g. 5,200 sq ft"
                  className="w-full px-4 py-3 rounded-xl bg-navy-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-brand-sky"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Bedrooms</label>
                <input
                  type="number"
                  value={bedrooms}
                  onChange={(e) => setBedrooms(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-navy-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-brand-sky"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Bathrooms</label>
                <input
                  type="number"
                  value={bathrooms}
                  onChange={(e) => setBathrooms(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-navy-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-brand-sky"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">City / Region</label>
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. Marina District, Dubai"
                  className="w-full px-4 py-3 rounded-xl bg-navy-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-brand-sky"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Full Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street / Lot Number"
                  className="w-full px-4 py-3 rounded-xl bg-navy-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-brand-sky"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Image URL</label>
              <input
                type="url"
                required
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://..."
                className="w-full px-4 py-3 rounded-xl bg-navy-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-brand-sky"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Features (comma separated)</label>
              <input
                type="text"
                value={features}
                onChange={(e) => setFeatures(e.target.value)}
                placeholder="Swimming Pool, Smart Security, Ocean View"
                className="w-full px-4 py-3 rounded-xl bg-navy-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-brand-sky"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Description</label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detailed property description, zoning info, investment potential..."
                className="w-full p-4 rounded-xl bg-navy-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-brand-sky"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-xl bg-gradient-to-r from-brand-blue via-brand-purple to-brand-violet text-white font-bold text-sm shadow-xl shadow-brand-blue/30 hover:opacity-95 transition disabled:opacity-50"
            >
              {loading ? "Submitting Listing..." : "Submit Property for Verification"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
