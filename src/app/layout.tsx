import type { Metadata } from "next";
import { Space_Grotesk, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { VercelRedirect } from "@/components/VercelRedirect";
import { isVercelRuntime } from "@/lib/auth/env";
import { getLiveSiteOrigin } from "@/lib/redirect-config";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Think to Type",
  description: "Master your typing skills with structured learning paths, real-time feedback, and engaging games.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const vercelRedirectActive = isVercelRuntime();
  const targetOrigin = vercelRedirectActive ? getLiveSiteOrigin() : null;

  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${ibmPlexMono.variable} h-full antialiased`}
    >
      <body className={vercelRedirectActive ? "min-h-full" : "min-h-full flex flex-col pt-20"}>
        {vercelRedirectActive ? (
          <VercelRedirect targetOrigin={targetOrigin} />
        ) : (
          <>
            <Navbar />
            <main className="flex-1">
              {children}
            </main>
            <Footer />
          </>
        )}
      </body>
    </html>
  );
}
