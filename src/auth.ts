import { PrismaAdapter } from "@auth/prisma-adapter";
import Discord from "next-auth/providers/discord";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import NextAuth from "next-auth";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getPrisma } from "@/lib/prisma";

export const { handlers, auth, signIn, signOut } = NextAuth(async () => {
  let runtimeEnv: Partial<CloudflareEnv>;
  try {
    runtimeEnv = (await getCloudflareContext({ async: true })).env;
  } catch {
    runtimeEnv = process.env as Partial<CloudflareEnv>;
  }

  const providers = [];
  if (runtimeEnv.AUTH_GOOGLE_ID && runtimeEnv.AUTH_GOOGLE_SECRET) {
    providers.push(Google({ clientId: runtimeEnv.AUTH_GOOGLE_ID, clientSecret: runtimeEnv.AUTH_GOOGLE_SECRET }));
  }
  if (runtimeEnv.AUTH_GITHUB_ID && runtimeEnv.AUTH_GITHUB_SECRET) {
    providers.push(GitHub({ clientId: runtimeEnv.AUTH_GITHUB_ID, clientSecret: runtimeEnv.AUTH_GITHUB_SECRET }));
  }
  if (runtimeEnv.AUTH_DISCORD_ID && runtimeEnv.AUTH_DISCORD_SECRET) {
    providers.push(Discord({ clientId: runtimeEnv.AUTH_DISCORD_ID, clientSecret: runtimeEnv.AUTH_DISCORD_SECRET }));
  }

  return {
    adapter: PrismaAdapter(await getPrisma()),
    providers,
    secret: runtimeEnv.AUTH_SECRET ?? process.env.AUTH_SECRET,
    trustHost: true,
    pages: { signIn: "/login" },
    callbacks: {
      async session({ session, user }) {
        if (session.user && user) {
          session.user.id = user.id;
          (session.user as typeof session.user & { username?: string | null }).username =
            (user as typeof user & { username?: string | null }).username;
        }
        return session;
      },
    },
  };
});
