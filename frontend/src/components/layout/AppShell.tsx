import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  UploadCloud,
  ShieldCheck,
  FileCheck2,
  BarChart3,
  Settings,
  Search,
  Bell,
  Menu,
  X,
  Sparkles,
  Command,
} from "lucide-react";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/upload", label: "Upload Dataset", icon: UploadCloud },
  { to: "/validation", label: "Validation Report", icon: ShieldCheck },
  { to: "/processed", label: "Processed Files", icon: FileCheck2 },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="min-h-screen w-full text-foreground">
      {/* Sidebar — desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-border/70 bg-sidebar/80 backdrop-blur-xl lg:flex">
        <SidebarContent pathname={pathname} />
      </aside>

      {/* Sidebar — mobile */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-foreground/30 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 24, stiffness: 240 }}
              className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-sidebar lg:hidden"
            >
              <SidebarContent pathname={pathname} onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main column */}
      <div className="lg:pl-64">
        <TopNav onMenu={() => setMobileOpen((v) => !v)} mobileOpen={mobileOpen} />
        <main className="px-4 pb-16 pt-6 sm:px-6 lg:px-10">
          <div className="mx-auto w-full max-w-[1400px]">{children}</div>
        </main>
      </div>
    </div>
  );
}

function SidebarContent({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-3 border-b border-border/70 px-5">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl gradient-primary shadow-glow">
          <Sparkles className="h-5 w-5 text-primary-foreground" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold tracking-tight">Xeno</p>
          <p className="truncate text-[11px] text-muted-foreground">Validation Platform</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/80">
          Workspace
        </p>
        {navItems.map((item) => {
          const active =
            item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={[
                "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-sm"
                  : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
              ].join(" ")}
            >
              {active && (
                <motion.span
                  layoutId="sidebar-active"
                  className="absolute inset-y-1 left-0 w-1 rounded-r-full bg-primary"
                  transition={{ type: "spring", damping: 26, stiffness: 280 }}
                />
              )}
              <Icon className={`h-[18px] w-[18px] shrink-0 ${active ? "text-primary" : ""}`} />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border/70 p-3">
        <div className="rounded-xl border border-border/80 bg-gradient-to-br from-primary-soft to-transparent p-4">
          <p className="text-xs font-semibold">Need help?</p>
          <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
            Read docs or contact the data ops team for onboarding.
          </p>
          <button className="mt-3 w-full rounded-md gradient-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow-sm transition hover:opacity-90">
            View documentation
          </button>
        </div>
      </div>
    </div>
  );
}

function TopNav({ onMenu, mobileOpen }: { onMenu: () => void; mobileOpen: boolean }) {
  return (
    <header className="sticky top-0 z-20 border-b border-border/70 bg-background/70 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-10">
        <button
          onClick={onMenu}
          aria-label="Toggle menu"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-border bg-surface lg:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>

        <div className="hidden min-w-0 items-center gap-2 lg:flex">
          <span className="rounded-md bg-primary-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-primary">
            Project
          </span>
          <span className="truncate text-sm font-semibold">Xeno Transaction Validation</span>
        </div>

        <div className="ml-auto flex flex-1 items-center justify-end gap-2 sm:gap-3">
          <div className="relative hidden w-full max-w-md md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search transactions, files, errors…"
              className="h-10 w-full rounded-lg border border-border bg-surface pl-9 pr-16 text-sm outline-none ring-ring/20 transition placeholder:text-muted-foreground focus:border-primary/40 focus:ring-4"
            />
            <kbd className="pointer-events-none absolute right-2 top-1/2 hidden -translate-y-1/2 items-center gap-1 rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground md:inline-flex">
              <Command className="h-3 w-3" /> K
            </kbd>
          </div>

          <button
            aria-label="Notifications"
            className="relative grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-border bg-surface transition hover:bg-accent"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-primary ring-2 ring-background" />
          </button>

          <div className="flex shrink-0 items-center gap-2 rounded-full border border-border bg-surface py-1 pl-1 pr-3">
            <div className="grid h-7 w-7 place-items-center rounded-full gradient-primary text-[11px] font-semibold text-primary-foreground">
              AK
            </div>
            <div className="hidden sm:block">
              <p className="text-xs font-semibold leading-tight">Anya Kapoor</p>
              <p className="text-[10px] leading-tight text-muted-foreground">Ops Admin</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
