import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Area,
  AreaChart,
} from "recharts";
import {
  Activity,
  CheckCircle2,
  XCircle,
  FileSpreadsheet,
  Download,
  Filter,
  ArrowUpRight,
} from "lucide-react";
import { StatCard } from "@/components/common/StatCard";
import { PageHeader, SectionCard } from "@/components/common/PageHeader";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Xeno Validation Platform" },
      {
        name: "description",
        content: "Overview of transaction validation activity, throughput, and recent files.",
      },
    ],
  }),
  component: Dashboard,
});

const pieData = [
  { name: "Valid", value: 84230, color: "var(--color-success)" },
  { name: "Invalid", value: 9120, color: "var(--color-destructive)" },
  { name: "Duplicates", value: 2410, color: "var(--color-warning)" },
];

const trendData = Array.from({ length: 14 }).map((_, i) => ({
  day: `${i + 1}`,
  uploads: Math.round(20 + Math.sin(i / 2) * 12 + Math.random() * 14),
  validated: Math.round(18 + Math.sin(i / 2) * 10 + Math.random() * 10),
}));

const recent = [
  { file: "transactions_2026_06_18.csv", rows: 42180, status: "Completed", time: "2m ago", valid: 98.1 },
  { file: "payouts_apac.csv", rows: 18602, status: "Processing", time: "5m ago", valid: 95.4 },
  { file: "refunds_q2.csv", rows: 7430, status: "Completed", time: "21m ago", valid: 99.2 },
  { file: "merchants_intl.csv", rows: 12044, status: "Failed", time: "1h ago", valid: 62.3 },
  { file: "ledger_export.csv", rows: 88210, status: "Completed", time: "3h ago", valid: 97.8 },
];

const statusStyles: Record<string, string> = {
  Completed: "bg-success/10 text-success",
  Processing: "bg-info/10 text-info",
  Failed: "bg-destructive/10 text-destructive",
};

function Dashboard() {
  return (
    <>
      <PageHeader
        eyebrow="Overview"
        title="Welcome back, Anya"
        description="Here's what's happening across your validation pipelines today."
        actions={
          <>
            <button className="hidden h-10 items-center gap-2 rounded-lg border border-border bg-surface px-3 text-sm font-medium transition hover:bg-accent sm:inline-flex">
              <Filter className="h-4 w-4" /> Filters
            </button>
            <button className="inline-flex h-10 items-center gap-2 rounded-lg gradient-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90">
              <Download className="h-4 w-4" /> Export
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Transactions" value={95760} delta={12.4} icon={<Activity className="h-5 w-5" />} index={0} />
        <StatCard label="Valid Records" value={84230} delta={8.1} icon={<CheckCircle2 className="h-5 w-5" />} index={1} />
        <StatCard label="Invalid Records" value={9120} delta={-3.2} icon={<XCircle className="h-5 w-5" />} index={2} />
        <StatCard label="Files Processed" value={142} delta={5.7} icon={<FileSpreadsheet className="h-5 w-5" />} index={3} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <SectionCard
          title="Validation Summary"
          description="Outcome distribution across processed records"
          className="lg:col-span-1"
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  innerRadius={60}
                  outerRadius={92}
                  paddingAngle={3}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 space-y-2">
            {pieData.map((d) => (
              <div key={d.name} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} />
                  {d.name}
                </span>
                <span className="font-medium tabular-nums">{d.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          title="Daily Upload Trend"
          description="Uploads and validated files over the last 14 days"
          className="lg:col-span-2"
          actions={
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary" /> Uploads</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-success" /> Validated</span>
            </div>
          }
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="uplArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="valArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-success)" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="var(--color-success)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Area type="monotone" dataKey="uploads" stroke="var(--color-primary)" strokeWidth={2} fill="url(#uplArea)" />
                <Area type="monotone" dataKey="validated" stroke="var(--color-success)" strokeWidth={2} fill="url(#valArea)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
      </div>

      <div className="mt-6">
        <SectionCard
          title="Recent Processing Activity"
          description="Latest validation jobs across your workspace"
          actions={
            <button className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
              View all <ArrowUpRight className="h-3 w-3" />
            </button>
          }
        >
          <div className="-mx-2 overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="px-2 py-3 font-medium">File</th>
                  <th className="px-2 py-3 font-medium">Rows</th>
                  <th className="px-2 py-3 font-medium">Valid %</th>
                  <th className="px-2 py-3 font-medium">Status</th>
                  <th className="px-2 py-3 font-medium">Updated</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((r, i) => (
                  <motion.tr
                    key={r.file}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="border-t border-border/70 transition hover:bg-muted/40"
                  >
                    <td className="px-2 py-3.5 font-medium">{r.file}</td>
                    <td className="px-2 py-3.5 tabular-nums text-muted-foreground">{r.rows.toLocaleString()}</td>
                    <td className="px-2 py-3.5 tabular-nums">{r.valid}%</td>
                    <td className="px-2 py-3.5">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ${statusStyles[r.status]}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="px-2 py-3.5 text-muted-foreground">{r.time}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    </>
  );
}
