"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  List,
  PlusCircle,
  ClipboardList,
  Settings,
  LogOut,
  Menu,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { useState } from "react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/app", label: "Dashboard", icon: LayoutDashboard },
  { href: "/app/decisions", label: "Decisions", icon: List },
  { href: "/app/decisions/new", label: "New decision", icon: PlusCircle },
  { href: "/app/review", label: "Review queue", icon: ClipboardList },
  { href: "/app/settings", label: "Settings", icon: Settings },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { data } = useQuery({
    queryKey: ["me"],
    queryFn: async () => {
      const res = await fetch("/api/auth/me");
      if (!res.ok) throw new Error("Unauthorized");
      return res.json();
    },
  });

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-background">
      {/* ================= HEADER ================= */}
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-xl">
        <div className="flex h-14 items-center gap-4 px-4">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </Button>

          <Link href="/app" className="flex items-center gap-2 font-semibold">
            <Sparkles className="h-5 w-5 text-primary" />
            ThinkTrace
          </Link>

          <div className="flex-1" />

          <ThemeToggle />

          {data?.user && (
            <span className="hidden sm:inline text-sm text-muted-foreground">
              {data.user.email}
            </span>
          )}

          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4 sm:mr-1" />
            <span className="hidden sm:inline">Log out</span>
          </Button>
        </div>
      </header>

      {/* ================= SIDEBAR ================= */}
      <AnimatePresence>
        {(sidebarOpen || typeof window !== "undefined") && (
          <motion.aside
            initial={{ x: -280, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -280, opacity: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 28 }}
            className={cn(
              "fixed inset-y-0 left-0 z-30 w-64 border-r bg-background/70 backdrop-blur-xl pt-14",
              "md:translate-x-0 md:opacity-100",
              !sidebarOpen && "hidden md:block"
            )}
          >
            {/* glow */}
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute -top-10 left-6 h-32 w-32 rounded-full bg-indigo-500/20 blur-3xl" />
              <div className="absolute bottom-10 right-6 h-32 w-32 rounded-full bg-fuchsia-500/10 blur-3xl" />
            </div>

            {/* profile */}
            <div className="relative px-4 pb-4">
              <div className="rounded-2xl border bg-background/60 p-3">
                <p className="font-semibold truncate">
                  {data?.user?.name || "User"}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {data?.user?.email || "—"}
                </p>
              </div>
            </div>

            {/* nav */}
            <nav className="relative flex flex-col gap-1 px-3">
              {nav.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/app" && pathname.startsWith(item.href));

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <motion.div
                      whileHover={{ x: 4 }}
                      whileTap={{ scale: 0.98 }}
                      className={cn(
                        "group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-all",
                        isActive
                          ? "text-primary"
                          : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {/* active pill */}
                      {isActive && (
                        <motion.span
                          layoutId="active-pill"
                          className="absolute inset-0 rounded-xl bg-primary/10"
                          transition={{ type: "spring", stiffness: 300, damping: 30 }}
                        />
                      )}

                      <item.icon className="h-4 w-4 relative z-10" />
                      <span className="relative z-10">{item.label}</span>
                    </motion.div>
                  </Link>
                );
              })}
            </nav>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* ================= MOBILE OVERLAY ================= */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-20 bg-black/50 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* ================= MAIN ================= */}
      <main className="md:pl-64 p-4 md:p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
