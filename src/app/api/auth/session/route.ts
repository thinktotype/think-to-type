import { NextRequest } from "next/server";
import { handleSession } from "@/lib/auth/handlers";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  return handleSession(request);
}
