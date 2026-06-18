import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { Bell, Lock, User, Sliders, Save } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, SectionCard } from "@/components/common/PageHeader";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Xeno" },
      { name: "description", content: "Manage workspace preferences and validation rules." },
    ],
  }),
  component: SettingsPage,
});

const tabs = [
  { id: "profile", label: "Profile", icon: User },
  { id: "preferences", label: "Validation Rules", icon: Sliders },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: Lock },
] as const;

function SettingsPage() {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("profile");

  return (
    <>
      <PageHeader
        eyebrow="Configuration"
        title="Settings"
        description="Manage your workspace, validation rules, and notification preferences."
        actions={
          <button
            onClick={() => toast.success("Settings saved")}
            className="inline-flex h-10 items-center gap-2 rounded-lg gradient-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90"
          >
            <Save className="h-4 w-4" /> Save changes
          </button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <nav className="space-y-1">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={[
                  "relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                  active
                    ? "bg-primary-soft text-primary"
                    : "text-foreground/70 hover:bg-muted/60",
                ].join(" ")}
              >
                {active && (
                  <motion.span
                    layoutId="settings-active"
                    className="absolute inset-y-1 left-0 w-1 rounded-r-full bg-primary"
                  />
                )}
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </nav>

        <SectionCard>
          {tab === "profile" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name" defaultValue="Anya Kapoor" />
              <Field label="Email" type="email" defaultValue="anya@xeno.io" />
              <Field label="Workspace" defaultValue="Xeno Operations" />
              <Field label="Role" defaultValue="Ops Admin" />
            </div>
          )}
          {tab === "preferences" && (
            <div className="space-y-4">
              <Toggle label="Strict phone validation" description="Reject numbers without country codes" defaultOn />
              <Toggle label="Detect duplicates" description="Flag duplicate transaction IDs across files" defaultOn />
              <Toggle label="Auto-normalize dates" description="Convert dates to ISO-8601" defaultOn />
              <Toggle label="Reject missing required fields" description="Fail rows missing amount or currency" />
            </div>
          )}
          {tab === "notifications" && (
            <div className="space-y-4">
              <Toggle label="Email on completion" description="Notify when a validation job finishes" defaultOn />
              <Toggle label="Slack alerts" description="Post to #data-ops on failure" />
              <Toggle label="Weekly digest" description="Summary email every Monday" defaultOn />
            </div>
          )}
          {tab === "security" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Current password" type="password" />
              <Field label="New password" type="password" />
              <Toggle label="Two-factor authentication" description="Require 2FA on every sign-in" defaultOn />
              <Toggle label="Single sign-on" description="Restrict access to your IdP" />
            </div>
          )}
        </SectionCard>
      </div>
    </>
  );
}

function Field({ label, type = "text", defaultValue }: { label: string; type?: string; defaultValue?: string }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <input
        type={type}
        defaultValue={defaultValue}
        className="mt-1.5 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none transition focus:border-primary/40 focus:ring-4 focus:ring-ring/20"
      />
    </label>
  );
}

function Toggle({ label, description, defaultOn = false }: { label: string; description: string; defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-border p-4">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
      </div>
      <button
        onClick={() => setOn((v) => !v)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${on ? "bg-primary" : "bg-muted"}`}
        aria-pressed={on}
      >
        <motion.span
          layout
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow ${on ? "left-[22px]" : "left-0.5"}`}
        />
      </button>
    </div>
  );
}
