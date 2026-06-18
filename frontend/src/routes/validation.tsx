import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import {
  Phone,
  PhoneOff,
  CalendarCheck,
  CalendarX,
  Copy,
  CircleAlert,
  Wand2,
  Search,
  Download,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { useQuery, useMutation } from "@tanstack/react-query";
import { PageHeader, SectionCard } from "@/components/common/PageHeader";
import { apiPost } from "@/lib/api";
import { useUploadId } from "@/lib/store";

export const Route = createFileRoute("/validation")({
  head: () => ({
    meta: [
      { title: "Validation Report — Xeno" },
      { name: "description", content: "Detailed validation results and error breakdowns." },
    ],
  }),
  component: ValidationPage,
});

interface ValidationReport {
  _id: string;
  totalRecords: number;
  validRecords: number;
  invalidPhoneNumbers: number;
  invalidDates: number;
  duplicateRecords: number;
  missingValues: number;
}

interface ValidationErrorRow {
  rowNumber: number;
  errors: { field: string; value: string; reason: string }[];
}

interface ValidationResponse {
  success: boolean;
  data: {
    report: ValidationReport;
    totalErrorRows: number;
  };
}

interface ProcessResponse {
  success: boolean;
  data: { _id: string; fileName: string; rows: number; fileSize: number }[];
}

const toneStyles: Record<string, string> = {
  success: "bg-success/10 text-success",
  destructive: "bg-destructive/10 text-destructive",
  warning: "bg-warning/10 text-warning-foreground",
};

const severityOf = (field: string) => {
  if (field === "phone_number" || field === "created_at") return "High";
  if (field === "amount") return "Medium";
  return "Low";
};

const severityStyles: Record<string, string> = {
  High: "bg-destructive/10 text-destructive",
  Medium: "bg-warning/10 text-warning-foreground",
  Low: "bg-info/10 text-info",
};

const PAGE_SIZE = 10;

function ValidationPage() {
  const navigate = useNavigate();
  const uploadId = useUploadId();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["validation", uploadId],
    queryFn: () => apiPost<ValidationResponse>(`/validate/${uploadId}`),
    enabled: !!uploadId,
    staleTime: Infinity,
  });

  const processMutation = useMutation({
    mutationFn: () => apiPost<ProcessResponse>(`/process/${uploadId}`),
    onSuccess: () => {
      toast.success("Processing complete");
      navigate({ to: "/processed" });
    },
    onError: (e: Error) => toast.error("Processing failed", { description: e.message }),
  });

  if (!uploadId) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <AlertTriangle className="h-10 w-10 text-warning mb-4" />
        <p className="text-lg font-semibold">No dataset uploaded</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Go to the Upload page first and upload a CSV file.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-sm text-muted-foreground">Running validation…</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <AlertTriangle className="h-10 w-10 text-destructive mb-4" />
        <p className="text-lg font-semibold">Validation failed</p>
        <p className="mt-1 text-sm text-muted-foreground">{(error as Error).message}</p>
      </div>
    );
  }

  const report = data!.data.report;

  const summary = [
    {
      label: "Valid Records",
      value: report.validRecords.toLocaleString(),
      icon: Phone,
      tone: "success",
    },
    {
      label: "Invalid Phone Numbers",
      value: report.invalidPhoneNumbers.toLocaleString(),
      icon: PhoneOff,
      tone: "destructive",
    },
    {
      label: "Valid Dates",
      value: (report.totalRecords - report.invalidDates).toLocaleString(),
      icon: CalendarCheck,
      tone: "success",
    },
    {
      label: "Invalid Dates",
      value: report.invalidDates.toLocaleString(),
      icon: CalendarX,
      tone: "destructive",
    },
    {
      label: "Duplicate Records",
      value: report.duplicateRecords.toLocaleString(),
      icon: Copy,
      tone: "warning",
    },
    {
      label: "Missing Values",
      value: report.missingValues.toLocaleString(),
      icon: CircleAlert,
      tone: "warning",
    },
  ];

  // Build flat error rows from the report for display
  // The backend returns totalErrorRows count; we synthesise display rows from report fields
  // since the raw ValidationError documents are not returned in this endpoint.
  // We show what we know: aggregate counts as rows for the table.
  const rawErrors: ValidationErrorRow[] = [];

  // We re-query the validation endpoint which returns report + totalErrorRows.
  // Since the backend doesn't expose a paginated errors endpoint, we display
  // the aggregate summary and the error breakdown we do have.
  const syntheticErrors = [
    report.invalidPhoneNumbers > 0 && {
      field: "phone_number",
      count: report.invalidPhoneNumbers,
      reason: "Invalid phone number format",
    },
    report.invalidDates > 0 && {
      field: "created_at",
      count: report.invalidDates,
      reason: "Invalid date format",
    },
    report.duplicateRecords > 0 && {
      field: "row",
      count: report.duplicateRecords,
      reason: "Duplicate record",
    },
    report.missingValues > 0 && {
      field: "multiple",
      count: report.missingValues,
      reason: "Missing required value",
    },
  ].filter(Boolean) as { field: string; count: number; reason: string }[];

  const filtered = syntheticErrors.filter(
    (e) =>
      !search ||
      e.field.toLowerCase().includes(search.toLowerCase()) ||
      e.reason.toLowerCase().includes(search.toLowerCase()),
  );

  const handleExport = () => {
    const rows = [
      ["Field", "Count", "Reason", "Severity"],
      ...syntheticErrors.map((e) => [e.field, e.count, e.reason, severityOf(e.field)]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "validation_report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <PageHeader
        eyebrow="Step 2"
        title="Validation report"
        description="Review issues detected across rows, fields, and severity levels."
        actions={
          <div className="flex gap-2">
            <button
              onClick={handleExport}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-surface px-3 text-sm font-medium transition hover:bg-accent"
            >
              <Download className="h-4 w-4" /> Export report
            </button>
            <button
              disabled={processMutation.isPending}
              onClick={() => processMutation.mutate()}
              className="inline-flex h-10 items-center gap-2 rounded-lg gradient-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {processMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Wand2 className="h-4 w-4" />
              )}
              Process & Clean
            </button>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_1.6fr]">
        <div>
          <SectionCard title="Validation summary" description="Counts by validation rule">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {summary.map((s, i) => {
                const Icon = s.icon;
                return (
                  <motion.div
                    key={s.label}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="rounded-xl border border-border bg-surface p-4 transition hover:shadow-card"
                  >
                    <div className={`grid h-9 w-9 place-items-center rounded-lg ${toneStyles[s.tone]}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <p className="mt-3 text-xl font-bold tabular-nums">{s.value}</p>
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                  </motion.div>
                );
              })}
            </div>
            <div className="mt-4 rounded-lg border border-border bg-muted/30 px-4 py-3 text-sm">
              <span className="text-muted-foreground">Total records: </span>
              <span className="font-semibold">{report.totalRecords.toLocaleString()}</span>
              <span className="mx-2 text-border">·</span>
              <span className="text-muted-foreground">Error rows: </span>
              <span className="font-semibold">{data!.data.totalErrorRows.toLocaleString()}</span>
            </div>
          </SectionCard>
        </div>

        <SectionCard
          title="Validation errors"
          description="Breakdown by error type"
          actions={
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                placeholder="Search errors"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="h-9 w-48 rounded-lg border border-border bg-surface pl-9 pr-3 text-sm outline-none transition focus:border-primary/40 focus:ring-4 focus:ring-ring/20"
              />
            </div>
          }
        >
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              {search ? "No errors match your search." : "No validation errors found. 🎉"}
            </div>
          ) : (
            <>
              <div className="-mx-2 overflow-x-auto">
                <table className="w-full min-w-[540px] text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
                      <th className="px-2 py-3 font-medium">Field</th>
                      <th className="px-2 py-3 font-medium">Count</th>
                      <th className="px-2 py-3 font-medium">Reason</th>
                      <th className="px-2 py-3 font-medium">Severity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((e, i) => {
                      const severity = severityOf(e.field);
                      return (
                        <motion.tr
                          key={e.field}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.04 }}
                          className="border-t border-border/70 transition hover:bg-muted/40"
                        >
                          <td className="px-2 py-3.5 font-medium">{e.field}</td>
                          <td className="px-2 py-3.5 tabular-nums text-muted-foreground">
                            {e.count.toLocaleString()}
                          </td>
                          <td className="px-2 py-3.5 text-muted-foreground">{e.reason}</td>
                          <td className="px-2 py-3.5">
                            <span
                              className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ${severityStyles[severity]}`}
                            >
                              {severity}
                            </span>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </SectionCard>
      </div>
    </>
  );
}
