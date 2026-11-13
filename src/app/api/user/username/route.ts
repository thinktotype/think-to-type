import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { getPrisma } from "@/lib/prisma";
import { readJsonBody } from "@/lib/http";

export async function POST(req: NextRequest) {
  try {
    const origin = req.headers.get("origin");
    if (origin && origin !== new URL(req.url).origin) {
      return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 });
    }
    if (req.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() !== "application/json") {
      return NextResponse.json({ error: "JSON content type required." }, { status: 415 });
    }

    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const prisma = await getPrisma();
    const payload = await readJsonBody(req, 2_048);
    if (!payload.ok) {
      return NextResponse.json({ error: payload.status === 413 ? "Request is too large." : "Invalid JSON body." }, { status: payload.status });
    }
    if (typeof payload.data !== "object" || payload.data === null || Array.isArray(payload.data)) {
      return NextResponse.json({ error: "Invalid username." }, { status: 400 });
    }
    const { username: rawUsername } = payload.data as Record<string, unknown>;
    const username = typeof rawUsername === "string" ? rawUsername.trim().toLowerCase() : rawUsername;

    if (typeof username !== "string" || !/^[a-z0-9_]{3,20}$/.test(username)) {
      return NextResponse.json({ error: "Use 3–20 letters, numbers, or underscores." }, { status: 400 });
    }

    // Check if username is taken
    const existing = await prisma.user.findUnique({
      where: { username }
    });

    if (existing && existing.id !== session.user.id) {
      return NextResponse.json({ error: "Username is already taken." }, { status: 409 });
    }

    // Update user
    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: { username }
    });

    return NextResponse.json({ success: true, username: updatedUser.username });
  } catch (error) {
    console.error("Error updating username:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
