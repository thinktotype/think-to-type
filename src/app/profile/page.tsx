import { getAuthEnv } from "@/lib/auth/env";
import { linkErrorMessage } from "@/lib/auth/errors";
import { getServerAuth } from "@/lib/auth/server-session";
import { getPrisma } from "@/lib/prisma";
import { parseAuthProvider } from "@/types/auth";
import { ProfileClient } from "./ProfileClient";

export const dynamic = "force-dynamic";

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const { user } = await getServerAuth();

  let linkedProviders: string[] = [];
  if (user) {
    const prisma = await getPrisma();
    const accounts = await prisma.account.findMany({
      where: { userId: user.id },
      select: { provider: true },
    });
    linkedProviders = [...new Set(accounts.map((account) => account.provider))];
  }

  const env = await getAuthEnv();
  const linked = parseAuthProvider(params.linked);
  const errorCode = typeof params.error === "string" ? params.error : undefined;

  return (
    <ProfileClient
      user={user}
      linkedProviders={linkedProviders}
      siteKey={env.TURNSTILE_SITE_KEY?.trim() ?? ""}
      notice={linked ? `${linked === "google" ? "Google" : "GitHub"} linked successfully.` : ""}
      linkError={errorCode ? linkErrorMessage(errorCode) : ""}
    />
  );
}
