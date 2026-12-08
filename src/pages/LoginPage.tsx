import { Navigate, useSearchParams } from "react-router-dom";
import { LoginForm } from "@/components/LoginForm";
import { useAuth } from "@/context/AuthContext";
import { loginErrorMessage } from "@/lib/auth/errors";
import { safeRedirectPath } from "@/lib/auth/redirects";

export function LoginPage() {
  const [searchParams] = useSearchParams();
  const { loading, user, turnstileSiteKey, previewMode } = useAuth();
  const redirectTo = safeRedirectPath(searchParams.get("redirect"), "/profile");
  const errorCode = searchParams.get("error") ?? undefined;

  if (!loading && user) {
    return <Navigate to={redirectTo} replace />;
  }

  return (
    <LoginForm
      siteKey={turnstileSiteKey}
      redirectTo={redirectTo}
      error={errorCode ? loginErrorMessage(errorCode) : ""}
      previewMode={previewMode}
    />
  );
}
