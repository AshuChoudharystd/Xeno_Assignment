import { createFileRoute } from "@tanstack/react-router";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  RadialBarChart,
  RadialBar,
  Legend,
} from "recharts";
import { PageHeader, SectionCard } from "@/components/common/PageHeader";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics — Xeno" },
      { name: "description", content: "Performance dashboards for validation throughput." },
    ],
  }),
  component: AnalyticsPage,
});

const phoneSuccess = [{ name: "Success", value: 94.2, fill: "var(--color-primary)" }];

const countries = [
  { country: "IN", count: 32400 },
  { country: "US", count: 24180 },
  { country: "UK", count: 12420 },
  { country: "DE", count: 9012 },
  { country: "SG", count: 6810 },
  { country: "AU", count: 4920 },
];

const processingTime = Array.from({ length: 12 }).map((_, i) => ({
  m: `${i + 1}`,
  ms: Math.round(120 + Math.sin(i) * 30 + Math.random() * 40),
}));

const perUpload = Array.from({ length: 8 }).map((_, i) => ({
  upload: `U${i + 1}`,
  txns: Math.round(2000 + Math.random() * 6000),
}));

const errorsBreakdown = [
  { name: "Phone", value: 412, color: "var(--color-chart-1)" },
  { name: "Date", value: 218, color: "var(--color-chart-2)" },
  { name: "Currency", value: 96, color: "var(--color-chart-3)" },
  { name: "Country", value: 73, color: "var(--color-chart-4)" },
  { name: "Missing", value: 312, color: "var(--color-chart-5)" },
];

const sizeDistribution = [
  { size: "<1MB", files: 12 },
  { size: "1–5MB", files: 34 },
  { size: "5–20MB", files: 52 },
  { size: "20–100MB", files: 28 },
  { size: ">100MB", files: 9 },
];

const tooltipStyle = {
  background: "var(--surface)",
  border: "1px solid var(--border)",
  borderRadius: 12,
  fontSize: 12,
};

function AnalyticsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Insights"
        title="Analytics"
        description="Trends across validation accuracy, throughput, and error distribution."
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <SectionCard title="Phone Validation Success Rate" description="Across last 30 days">
          <div className="h-56">
            <ResponsiveContainer>
              <RadialBarChart innerRadius="65%" outerRadius="100%" data={phoneSuccess} startAngle={90} endAngle={-270}>
                <RadialBar background dataKey="value" cornerRadius={20} />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
          <div className="-mt-32 text-center">
            <p className="text-3xl font-bold tracking-tight">94.2%</p>
            <p className="text-xs text-muted-foreground">success</p>
          </div>
          <div className="mt-24" />
        </SectionCard>

        <SectionCard title="Country Distribution" description="Top sources by volume">
          <div className="h-56">
            <ResponsiveContainer>
              <BarChart data={countries} layout="vertical" margin={{ left: 0, right: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="country" tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} width={32} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" fill="var(--color-primary)" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="Processing Time" description="Avg per chunk (ms)">
          <div className="h-56">
            <ResponsiveContainer>
              <LineChart data={processingTime}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="m" tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line type="monotone" dataKey="ms" stroke="var(--color-chart-2)" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="Transactions Per Upload" description="Volume per recent run">
          <div className="h-56">
            <ResponsiveContainer>
              <BarChart data={perUpload}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="upload" tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="txns" fill="var(--color-primary)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="Validation Errors Breakdown" description="By error type">
          <div className="h-56">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={errorsBreakdown} dataKey="value" innerRadius={45} outerRadius={80} paddingAngle={3} stroke="none">
                  {errorsBreakdown.map((d) => (
                    <Cell key={d.name} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="CSV Size Distribution" description="Files by size bucket">
          <div className="h-56">
            <ResponsiveContainer>
              <BarChart data={sizeDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis dataKey="size" tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="files" fill="var(--color-chart-2)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
      </div>
    </>
  );
}
