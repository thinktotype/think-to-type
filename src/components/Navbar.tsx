import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Gamepad2, BookOpen, Target, Trophy, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuth } from "@/context/AuthContext";

export function Navbar() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isPosterHeroTop =
    (pathname === "/" || pathname === "/learn" || pathname === "/games" || pathname === "/leaderboard") &&
    !scrolled &&
    !mobileMenuOpen;
  const isAcademyRoute = pathname === "/learn" || pathname.startsWith("/learn/");
  const isGamesRoute = pathname === "/games" || pathname.startsWith("/games/");

  const links = [
    { name: "Practice", href: "/practice", desc: "Speed tests & metrics", icon: Target },
    { name: "Learn", href: "/learn", desc: "Guided lessons & stories", icon: BookOpen },
    { name: "Games", href: "/games", desc: "Five typing mini-games", icon: Gamepad2 },
    { name: "Leaderboard", href: "/leaderboard", desc: "Verified top scores", icon: Trophy },
    { name: "Profile", href: "/profile", desc: "Stats & badges", icon: User },
  ];

  const accountLabel = user ? (user.username ? `@${user.username}` : "Profile") : "Sign in";
  const accountHref = user ? "/profile" : "/login";

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${isPosterHeroTop
        ? "bg-gradient-to-b from-[#171510]/55 via-[#171510]/20 to-transparent border-b border-transparent"
        : "bg-[#12110E]/90 backdrop-blur-md border-b border-border"
        }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 md:px-12 py-3.5">
        <Link to="/" className="flex items-center gap-2.5 group">
          <BrandLogo
            className={`w-8 h-8 border transition-colors ${isPosterHeroTop
              ? "border-white/40 group-hover:border-[#F6EDD6]"
              : "border-border group-hover:border-primary/60"
              }`}
          />
          <span className="font-semibold text-base tracking-tight text-[#F6EDD6]">
            Think to Type
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          {links.map((link) => {
            const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(`${link.href}/`));
            return (
              <Link
                key={link.name}
                to={link.href}
                className={`text-sm font-medium transition-colors relative py-1 ${isPosterHeroTop
                  ? isActive
                    ? "text-white font-semibold"
                    : "text-[#FFF6E5]/85 hover:text-white"
                  : isActive
                    ? "text-foreground"
                    : "text-muted hover:text-foreground"
                  }`}
              >
                <span>{link.name}</span>
                {isActive && (
                  <motion.div
                    layoutId="nav-underline"
                    className={`absolute left-0 right-0 -bottom-[15px] h-[2px] ${
                      isAcademyRoute
                        ? "bg-[#D8FF3E]"
                        : isGamesRoute
                          ? "bg-[#60A5FA]"
                          : isPosterHeroTop
                            ? "bg-[#F6EDD6]"
                            : "bg-primary"
                    }`}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="hidden sm:inline-flex">
            <ThemeToggle variant="compact" />
          </div>

          <Link
            to={accountHref}
            className={`hidden sm:inline-flex items-center rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-wider transition-all ${user
              ? "bg-[#171510]/85 border border-white/20 text-[#F6EDD6] hover:border-[#FF6B2B]"
              : "bg-[#F6EDD6] text-[#171510] hover:bg-white shadow-sm"
              }`}
          >
            {accountLabel}
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-foreground hover:bg-surface transition-colors focus:outline-none"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-border bg-background px-6 py-5 overflow-hidden"
          >
            <div className="flex flex-col gap-2.5">
              {links.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(`${link.href}/`));
                return (
                  <Link
                    key={link.name}
                    to={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between p-3.5 rounded-xl border transition-colors ${isActive
                      ? "border-primary/60 bg-primary/10 text-foreground"
                      : "border-border bg-background-2 text-muted hover:text-foreground"
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isActive ? "text-primary" : "text-muted"}`} />
                      <div>
                        <div className="text-sm font-medium text-foreground">{link.name}</div>
                        <div className="text-xs text-muted">{link.desc}</div>
                      </div>
                    </div>
                    <span className="font-mono text-xs text-primary">→</span>
                  </Link>
                );
              })}

              <div className="pt-2 space-y-2.5">
                <ThemeToggle variant="full" />

                <Link
                  to={accountHref}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full py-3 rounded-xl text-center text-sm font-semibold text-[#0E0F12] bg-primary"
                >
                  {user ? `Account (${accountLabel})` : "Sign in"}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
