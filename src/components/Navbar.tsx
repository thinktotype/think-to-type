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
    { name: "Practice", href: "/practice", desc: "Speed Test & Telemetry", icon: Target },
    { name: "Learn", href: "/learn", desc: "Guided Touch Typing Academy", icon: BookOpen, badge: "Academy", badgeColor: "text-cyan-400 border-cyan-400/40 bg-cyan-400/10" },
    { name: "Games", href: "/games", desc: "5 Playable Arcade Mini-Games", icon: Gamepad2, badge: "Arcade", badgeColor: "text-primary border-primary/40 bg-primary/10" },
    { name: "Leaderboard", href: "/leaderboard", desc: "Global Operative Ranks", icon: Trophy },
    { name: "Profile", href: "/profile", desc: "Stats & Achievements", icon: User },
  ];

  const accountLabel = user ? (user.username ? `@${user.username}` : "Profile") : "Login";
  const accountHref = user ? "/profile" : "/login";

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/85 backdrop-blur-md border-b border-border">
      <div className="flex items-center justify-between px-6 md:px-12 py-3.5">
        <Link to="/" className="flex items-center gap-3 group">
          <Keyboard className="w-6 h-6 text-primary group-hover:text-white transition-colors" />
          <span className="font-semibold text-lg tracking-widest uppercase">
            Think <span className="text-primary">to</span> Type
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          {links.map((link) => {
            const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(`${link.href}/`));
            return (
              <Link
                key={link.name}
                to={link.href}
                className={`font-mono text-xs tracking-[0.18em] uppercase transition-colors relative flex items-center gap-1.5 py-1 ${
                  isActive ? "text-foreground font-bold" : "text-muted hover:text-foreground"
                }`}
              >
                <span>{link.name}</span>
                {link.badge && (
                  <span className={`text-[9px] px-1.5 py-0.2 border rounded-none tracking-normal font-sans font-bold uppercase ${link.badgeColor || "text-muted border-border bg-background-2"}`}>
                    {link.badge}
                  </span>
                )}
                {isActive && (
                  <motion.div
                    layoutId="nav-underline"
                    className="absolute left-0 right-0 -bottom-3.5 h-[2px] bg-primary"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-4">
          <Link
            to={accountHref}
            className="hidden sm:inline-flex font-mono text-xs tracking-[0.2em] uppercase text-primary border border-primary px-4 py-2 hover:bg-primary hover:text-background transition-colors font-bold"
          >
            {accountLabel}
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-foreground hover:text-primary transition-colors focus:outline-none"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-border bg-background px-6 py-6 overflow-hidden"
          >
            <div className="flex flex-col gap-3">
              {links.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(`${link.href}/`));
                return (
                  <Link
                    key={link.name}
                    to={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between p-3 border transition-colors ${
                      isActive
                        ? "border-primary bg-primary/10 text-foreground"
                        : "border-border/70 bg-background-2 text-muted hover:text-foreground hover:border-border"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-5 h-5 ${isActive ? "text-primary" : "text-muted"}`} />
                      <div>
                        <div className="font-mono text-xs tracking-wider uppercase font-bold text-foreground flex items-center gap-2">
                          {link.name}
                          {link.badge && (
                            <span className={`text-[9px] px-1.5 py-0.5 border ${link.badgeColor || "text-muted border-border bg-background-2"}`}>
                              {link.badge}
                            </span>
                          )}
                        </div>
                        <div className="font-mono text-[10px] text-muted">{link.desc}</div>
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
                  className="block w-full py-3 text-center font-mono text-xs tracking-widest uppercase text-background bg-primary font-bold"
                >
                  {user ? `Operative Profile (${accountLabel})` : "Operative Login"}
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
