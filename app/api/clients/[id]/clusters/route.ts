import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const clusters = await prisma.cluster.findMany({
      where: { clientId: id },
      include: { prompts: true },
      orderBy: { name: "asc" },
    });

    return NextResponse.json(clusters);
  } catch (error) {
    console.error("Failed to fetch clusters:", error);
    return NextResponse.json(
      { error: "Failed to fetch clusters" },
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
    const { name } = body;

    if (!name || typeof name !== "string") {
      return NextResponse.json(
        { error: "Name is required" },
        { status: 400 }
      );
    }

    const client = await prisma.client.findUnique({ where: { id } });
    if (!client) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 });
    }

    const cluster = await prisma.cluster.create({
      data: {
        name: name.trim(),
        clientId: id,
      },
    });

    return NextResponse.json(cluster);
  } catch (error) {
    console.error("Failed to create cluster:", error);
    return NextResponse.json(
      { error: "Failed to create cluster" },
      { status: 500 }
    );
  }
}
