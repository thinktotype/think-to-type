import { NextRequest } from "next/server";
import { handleLink } from "@/lib/auth/handlers";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  return handleLink(request);
}
