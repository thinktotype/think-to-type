import { redirect } from "next/navigation";
import { getAuthEnv, isPreviewSandboxRuntime } from "@/lib/auth/env";
import { loginErrorMessage } from "@/lib/auth/errors";
import { safeRedirectPath } from "@/lib/auth/redirects";
import { getServerAuth } from "@/lib/auth/server-session";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const redirectTo = safeRedirectPath(params.redirect, "/profile");
  const { user } = await getServerAuth();
  if (user) redirect(redirectTo);

  const env = await getAuthEnv();
  const errorCode = typeof params.error === "string" ? params.error : undefined;

  return (
    <LoginForm
      siteKey={env.TURNSTILE_SITE_KEY?.trim() ?? ""}
      redirectTo={redirectTo}
      error={errorCode ? loginErrorMessage(errorCode) : ""}
      previewMode={isPreviewSandboxRuntime()}
    />
  );
}
