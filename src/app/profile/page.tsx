import { getAuthEnv, isPreviewSandboxRuntime } from "@/lib/auth/env";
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
  const previewMode = isPreviewSandboxRuntime();
  const { user } = await getServerAuth();

  let linkedProviders: string[] = [];
  if (user) {
    try {
      const prisma = await getPrisma();
      const accounts = await prisma.account.findMany({
        where: { userId: user.id },
        select: { provider: true },
      });
      linkedProviders = [...new Set(accounts.map((account) => account.provider))];
    } catch (error) {
      if (!previewMode) throw error;
    }
  }

  const env = await getAuthEnv();
  const linked = parseAuthProvider(params.linked);
  const errorCode = typeof params.error === "string" ? params.error : undefined;
  const notice = linked
    ? `${linked === "google" ? "Google" : "GitHub"} linked successfully.`
    : previewMode
      ? "Preview sandbox mode: sign-in and persistent profile history are disabled in UI previews."
      : "";

  return (
    <ProfileClient
      user={user}
      linkedProviders={linkedProviders}
      siteKey={env.TURNSTILE_SITE_KEY?.trim() ?? ""}
      notice={notice}
      linkError={errorCode ? linkErrorMessage(errorCode) : ""}
    />
  );
}
