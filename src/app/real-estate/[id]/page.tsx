import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { 
  MapPin, 
  Bed, 
  Bath, 
  ShieldCheck, 
  CheckCircle2, 
  ArrowLeft,
  User,
  Share2
} from "lucide-react";
import InquiryForm from "@/components/real-estate/InquiryForm";

export const revalidate = 0;

export default async function PropertyDetailPage({ params }: { params: { id: string } }) {
  const property = await prisma.property.findUnique({
    where: { id: params.id },
    include: {
      owner: {
        select: { fullName: true, role: true },
      },
    },
  });

  if (!property) {
    notFound();
  }

  let images: string[] = [];
  try {
    images = JSON.parse(property.images);
  } catch {
    images = ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80"];
  }

  let features: string[] = [];
  try {
    features = JSON.parse(property.features);
  } catch {
    features = ["Prime Location", "Clear Title", "Verified Documentation"];
  }

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-10">
        <div>
          <Link
            href="/real-estate"
            className="inline-flex items-center gap-2 text-xs font-semibold text-brand-sky hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Real Estate Marketplace
          </Link>
        </div>

        {/* Title & Price Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2.5 mb-2">
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-brand-sky border border-brand-blue/30">
                {property.category.replace(/_/g, " ")}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                Status: {property.status}
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white">{property.title}</h1>
            <div className="text-sm text-slate-400 flex items-center gap-2 mt-2">
              <MapPin className="w-4 h-4 text-brand-sky shrink-0" />
              <span>{property.address || `${property.locationCity}, ${property.locationCountry}`}</span>
            </div>
          </div>

          <div className="text-left md:text-right">
            <div className="text-xs text-slate-400 uppercase tracking-wider">Listing Valuation</div>
            <div className="text-3xl sm:text-4xl font-black text-emerald-400">
              ${property.priceDisplay.toLocaleString()}
              {property.category === "HOUSE_RENT" ? <span className="text-sm font-normal text-slate-400"> / month</span> : ""}
            </div>
            <div className="text-xs text-slate-500 mt-1">Verified Escrow-Eligible</div>
          </div>
        </div>

        {/* Image Showcase Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 h-96 rounded-3xl overflow-hidden bg-slate-900 border border-slate-800">
            <img
              src={images[0]}
              alt={property.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-1 gap-4 h-96">
            <div className="h-44 md:h-[184px] rounded-2xl overflow-hidden bg-slate-900 border border-slate-800">
              <img
                src={images[1] || images[0]}
                alt="Property View 2"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="h-44 md:h-[184px] rounded-2xl overflow-hidden bg-slate-900 border border-slate-800">
              <img
                src={images[2] || images[0]}
                alt="Property View 3"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Content & Inquiries Form Split */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-8">
            <div className="grid grid-cols-3 gap-4 p-5 rounded-2xl bg-slate-900/80 border border-slate-800 text-center">
              <div>
                <span className="text-xs text-slate-400 block">Total Area</span>
                <span className="text-base font-bold text-white mt-1 block">{property.size}</span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Bedrooms</span>
                <span className="text-base font-bold text-white mt-1 block">
                  {property.bedrooms ? `${property.bedrooms} Beds` : "N/A (Land)"}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-400 block">Bathrooms</span>
                <span className="text-base font-bold text-white mt-1 block">
                  {property.bathrooms ? `${property.bathrooms} Baths` : "N/A"}
                </span>
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-bold text-white">Property Description</h2>
              <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                {property.description}
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-xl font-bold text-white">Features & Highlights</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {features.map((feature, i) => (
                  <div key={i} className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 text-xs text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-brand-emerald shrink-0" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-brand-sky flex items-center justify-center font-bold">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs text-slate-400">Curated Listing Owner</div>
                  <div className="text-sm font-bold text-white">
                    {property.owner?.fullName || "XRV Corporate Desk"}
                  </div>
                </div>
              </div>
              <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                Verified Title Deed
              </span>
            </div>
          </div>

          <div>
            <div className="sticky top-24">
              <InquiryForm propertyId={property.id} propertyTitle={property.title} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
