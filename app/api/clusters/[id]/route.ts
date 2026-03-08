import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name } = body;

    if (name !== undefined && typeof name !== "string") {
      return NextResponse.json({ error: "Invalid name" }, { status: 400 });
    }

    if (name === undefined) {
      return NextResponse.json({ error: "Name is required for update" }, { status: 400 });
    }

    const cluster = await prisma.cluster.update({
      where: { id },
      data: { name: name.trim() },
    });

    return NextResponse.json(cluster);
  } catch (error) {
    console.error("Failed to update cluster:", error);
    return NextResponse.json(
      { error: "Failed to update cluster" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await prisma.cluster.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete cluster:", error);
    return NextResponse.json(
      { error: "Failed to delete cluster" },
      { status: 500 }
    );
  }
}
