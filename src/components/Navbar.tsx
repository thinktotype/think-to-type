import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Keyboard, Menu, X, Gamepad2, BookOpen, Target, Trophy, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";

export function Navbar() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/85 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 md:px-12 py-3.5">
        <Link to="/" className="flex items-center gap-2.5 group">
          <span className="w-8 h-8 rounded-lg bg-surface border border-border flex items-center justify-center group-hover:border-primary/60 transition-colors">
            <Keyboard className="w-4 h-4 text-primary" />
          </span>
          <span className="font-semibold text-base tracking-tight text-foreground">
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
                className={`text-sm font-medium transition-colors relative py-1 ${
                  isActive ? "text-foreground" : "text-muted hover:text-foreground"
                }`}
              >
                <span>{link.name}</span>
                {isActive && (
                  <motion.div
                    layoutId="nav-underline"
                    className="absolute left-0 right-0 -bottom-[15px] h-[2px] bg-primary"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to={accountHref}
            className={`hidden sm:inline-flex items-center rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              user
                ? "bg-surface border border-border text-foreground hover:border-primary/50"
                : "bg-primary text-[#0E0F12] hover:bg-burn"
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
                    className={`flex items-center justify-between p-3.5 rounded-xl border transition-colors ${
                      isActive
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

              <div className="pt-2">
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
