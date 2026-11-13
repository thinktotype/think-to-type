import { NextRequest } from "next/server";
import { handleCallback } from "@/lib/auth/handlers";

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ provider: string }> },
) {
  const { provider } = await context.params;
  return handleCallback(request, provider);
}
