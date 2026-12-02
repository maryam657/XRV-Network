import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const query = searchParams.get("query");
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const status = searchParams.get("status") || "APPROVED";

    const where: any = {};

    if (status !== "ALL") {
      where.status = status;
    }

    if (category && category !== "ALL") {
      where.category = category;
    }

    if (query) {
      where.OR = [
        { title: { contains: query } },
        { locationCity: { contains: query } },
        { description: { contains: query } },
      ];
    }

    if (minPrice || maxPrice) {
      where.priceDisplay = {};
      if (minPrice) where.priceDisplay.gte = parseFloat(minPrice);
      if (maxPrice) where.priceDisplay.lte = parseFloat(maxPrice);
    }

    const properties = await prisma.property.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        owner: {
          select: { fullName: true, email: true },
        },
      },
    });

    // Convert BigInt to string for clean JSON serialization
    const serialized = properties.map((p) => ({
      ...p,
      priceMinor: p.priceMinor.toString(),
      price: p.priceDisplay, // backward-compatible alias
      location: `${p.locationCity}, ${p.locationCountry}`,
    }));

    return NextResponse.json({ properties: serialized });
  } catch (error) {
    console.error("Properties GET error:", error);
    return NextResponse.json({ error: "Failed to fetch properties" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized. Please log in." }, { status: 401 });
    }

    const body = await req.json();
    const { title, description, category, price, size, location, address, bedrooms, bathrooms, images, features } = body;

    if (!title || !description || !category || !price || !size || !location) {
      return NextResponse.json({ error: "Missing required property fields." }, { status: 400 });
    }

    const priceNum = parseFloat(price);
    const priceMinorBigInt = BigInt(Math.round(priceNum * 1000000)); // 6 decimals minor units (micro-USDT)
    const slug = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`;

    const city = location.split(",")[0]?.trim() || location;
    const country = location.split(",")[1]?.trim() || "Global";

    const property = await prisma.property.create({
      data: {
        title,
        slug,
        description,
        category,
        priceDisplay: priceNum,
        priceMinor: priceMinorBigInt,
        size,
        locationCity: city,
        locationCountry: country,
        address: address || location,
        bedrooms: bedrooms ? parseInt(bedrooms) : 0,
        bathrooms: bathrooms ? parseInt(bathrooms) : 0,
        status: user.role === "ADMIN" ? "APPROVED" : "PENDING_REVIEW",
        images: JSON.stringify(images && images.length ? images : ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80"]),
        features: JSON.stringify(features && features.length ? features : ["Verified Documentation", "Prime Location"]),
        isFeatured: false,
        ownerId: user.id,
      },
    });

    return NextResponse.json({
      success: true,
      property: {
        ...property,
        priceMinor: property.priceMinor.toString(),
      },
    });
  } catch (error) {
    console.error("Property POST error:", error);
    return NextResponse.json({ error: "Failed to submit property" }, { status: 500 });
  }
}
