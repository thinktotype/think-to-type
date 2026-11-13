import { NextRequest } from "next/server";
import { handleStart } from "@/lib/auth/handlers";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  return handleStart(request);
}
