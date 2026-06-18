import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  FileInput,
  ShieldCheck,
  Sparkles,
  Scissors,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import { PageHeader, SectionCard } from "@/components/common/PageHeader";
import { apiPost, downloadUrl } from "@/lib/api";
import { useUploadId } from "@/lib/store";

export const Route = createFileRoute("/processed")({
  head: () => ({
    meta: [
      { title: "Processed Files — Xeno" },
      { name: "description", content: "Download cleaned and chunked CSV outputs." },
    ],
  }),
  component: ProcessedPage,
});

const steps = [
  { label: "Original File", icon: FileInput },
  { label: "Validation", icon: ShieldCheck },
  { label: "Cleaning", icon: Sparkles },
  { label: "Chunk Generation", icon: Scissors },
  { label: "Completed", icon: CheckCircle2 },
];

interface ProcessedFile {
  _id: string;
  fileName: string;
  rows: number;
  fileSize: number;
}

interface ProcessResponse {
  success: boolean;
  data: ProcessedFile[];
}

function ProcessedPage() {
  const uploadId = useUploadId();

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["processed", uploadId],
    queryFn: () => apiPost<ProcessResponse>(`/process/${uploadId}`),
    enabled: !!uploadId,
    staleTime: Infinity,
  });

  if (!uploadId) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <AlertTriangle className="h-10 w-10 text-warning mb-4" />
        <p className="text-lg font-semibold">No dataset uploaded</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Upload a CSV and run validation first.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-3 text-sm text-muted-foreground">Processing files…</span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <AlertTriangle className="h-10 w-10 text-destructive mb-4" />
        <p className="text-lg font-semibold">Processing failed</p>
        <p className="mt-1 text-sm text-muted-foreground">{(error as Error).message}</p>
      </div>
    );
  }

  const files = data!.data;

  const handleDownloadAll = () => {
    files.forEach((f) => {
      const a = document.createElement("a");
      a.href = downloadUrl(f._id);
      a.download = f.fileName;
      a.click();
    });
    toast.success("Downloading all parts");
  };

  return (
    <>
      <PageHeader
        eyebrow="Step 3"
        title="CSV processing"
        description="Track each stage of the pipeline and download cleaned outputs."
      />

      <SectionCard title="Pipeline status" description="Workflow timeline">
        <div className="relative">
          <div className="absolute left-0 right-0 top-7 hidden h-0.5 bg-border md:block" />
          <motion.div
            className="absolute left-0 top-7 hidden h-0.5 gradient-primary md:block"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 1.4, ease: "easeInOut" }}
          />
          <div className="relative grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-5">
            {steps.map((s, i) => {
              const Icon = s.icon;
              const active = i === steps.length - 1;
              return (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.12 }}
                  className="flex flex-col items-center text-center"
                >
                  <div
                    className={[
                      "relative grid h-14 w-14 place-items-center rounded-full border-2 bg-surface",
                      active
                        ? "border-primary text-primary shadow-glow"
                        : "border-success text-success",
                    ].join(" ")}
                  >
                    <Icon className="h-5 w-5" />
                    {active && (
                      <motion.span
                        className="absolute inset-0 rounded-full border-2 border-primary"
                        animate={{ scale: [1, 1.25, 1], opacity: [0.7, 0, 0.7] }}
                        transition={{ duration: 1.6, repeat: Infinity }}
                      />
                    )}
                  </div>
                  <p className="mt-3 text-xs font-semibold">{s.label}</p>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {active ? "In progress" : "Completed"}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </SectionCard>

      <div className="mt-6">
        <SectionCard
          title="Downloadable files"
          description="Chunked outputs ready for ingestion"
          actions={
            <button
              onClick={handleDownloadAll}
              className="inline-flex h-9 items-center gap-2 rounded-lg gradient-primary px-3 text-xs font-medium text-primary-foreground transition hover:opacity-90"
            >
              <Download className="h-3.5 w-3.5" /> Download all
            </button>
          }
        >
          {files.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No processed files found.</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {files.map((f, i) => (
                <motion.div
                  key={f._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                  whileHover={{ y: -3 }}
                  className="rounded-2xl border border-border bg-surface p-5 shadow-card transition-shadow hover:shadow-elevated"
                >
                  <div className="flex items-start justify-between">
                    <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary-soft text-primary">
                      <FileSpreadsheet className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-success/10 px-2 py-0.5 text-[11px] font-medium text-success">
                      Ready
                    </span>
                  </div>
                  <p className="mt-4 truncate text-sm font-semibold">{f.fileName}</p>
                  <div className="mt-1 flex gap-3 text-[11px] text-muted-foreground">
                    <span>{f.rows.toLocaleString()} rows</span>
                    <span>·</span>
                    <span>{(f.fileSize / 1024 / 1024).toFixed(2)} MB</span>
                  </div>
                  <div className="mt-4">
                    <a
                      href={downloadUrl(f._id)}
                      download={f.fileName}
                      onClick={() => toast.success("Download started", { description: f.fileName })}
                      className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg gradient-primary px-3 text-xs font-medium text-primary-foreground transition hover:opacity-90"
                    >
                      <Download className="h-3.5 w-3.5" /> Download
                    </a>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </SectionCard>
      </div>
    </>
  );
}
