import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const runs = await prisma.run.findMany({
      where: { promptId: id },
      orderBy: { date: "desc" },
    });

    return NextResponse.json(runs);
  } catch (error) {
    console.error("Failed to fetch runs:", error);
    return NextResponse.json(
      { error: "Failed to fetch runs" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const {
      date,
      engine,
      brandMentioned,
      brandOrder,
      competitors,
      notes,
      visibilityScore,
      accuracyScore,
      competitiveScore,
      suggestedAction,
    } = body;

    if (!date) {
      return NextResponse.json(
        { error: "Date is required" },
        { status: 400 }
      );
    }
    if (!engine || typeof engine !== "string") {
      return NextResponse.json(
        { error: "Engine is required" },
        { status: 400 }
      );
    }
    if (typeof brandMentioned !== "boolean") {
      return NextResponse.json(
        { error: "brandMentioned must be true or false" },
        { status: 400 }
      );
    }
    const scores = [visibilityScore, accuracyScore, competitiveScore];
    if (scores.some((s: unknown) => typeof s !== "number" || s < 0 || s > 2)) {
      return NextResponse.json(
        { error: "visibilityScore, accuracyScore, competitiveScore must be 0-2" },
        { status: 400 }
      );
    }

    const prompt = await prisma.prompt.findUnique({ where: { id } });
    if (!prompt) {
      return NextResponse.json({ error: "Prompt not found" }, { status: 404 });
    }

    const run = await prisma.run.create({
      data: {
        promptId: id,
        date: new Date(date),
        engine: engine.trim(),
        brandMentioned,
        brandOrder: brandOrder != null ? Number(brandOrder) : null,
        competitors: competitors?.trim() || null,
        notes: notes?.trim() || null,
        visibilityScore,
        accuracyScore,
        competitiveScore,
        suggestedAction: suggestedAction?.trim() || null,
      },
    });

    return NextResponse.json(run);
  } catch (error) {
    console.error("Failed to create run:", error);
    return NextResponse.json(
      { error: "Failed to create run" },
      { status: 500 }
    );
  }
}
