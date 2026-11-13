import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getPrisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  let env: CloudflareEnv;
  try {
    ({ env } = await getCloudflareContext({ async: true }));
  } catch {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }
  if (
    env.STAGING_D1_PROBE_ENABLED !== "true" ||
    !["localhost", "127.0.0.1"].includes(request.nextUrl.hostname)
  ) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const prisma = await getPrisma();
  const identifier = `staging-probe-${randomUUID()}`;
  const token = randomUUID();
  const initialExpiry = new Date(Date.now() + 60_000);
  const updatedExpiry = new Date(Date.now() + 120_000);

  try {
    await prisma.verificationToken.create({
      data: { identifier, token, expires: initialExpiry },
    });
    const created = await prisma.verificationToken.findUnique({ where: { token } });
    if (!created || created.identifier !== identifier) throw new Error("D1 read did not match the inserted record.");

    const updated = await prisma.verificationToken.update({
      where: { token },
      data: { expires: updatedExpiry },
    });
    if (updated.expires.getTime() !== updatedExpiry.getTime()) throw new Error("D1 update was not persisted.");

    await prisma.verificationToken.delete({ where: { token } });
    const deleted = await prisma.verificationToken.findUnique({ where: { token } });
    if (deleted) throw new Error("D1 delete was not persisted.");

    const userCount = await prisma.user.count();
    return NextResponse.json(
      { ok: true, operations: ["create", "read", "update", "delete"], prismaQuery: "User.count", userCount },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    await prisma.verificationToken.deleteMany({ where: { token } }).catch(() => undefined);
    console.error("Local D1 probe failed:", error);
    return NextResponse.json({ error: "D1 probe failed." }, { status: 500 });
  }
}
