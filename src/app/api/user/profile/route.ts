import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getPrisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const prisma = await getPrisma();
    const scores = await prisma.score.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" }
    });

    const achievements = await prisma.achievement.findMany({
      where: { userId: session.user.id },
      orderBy: { unlockedAt: "desc" }
    });

    return NextResponse.json({ scores, achievements }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("Error fetching user profile data:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
