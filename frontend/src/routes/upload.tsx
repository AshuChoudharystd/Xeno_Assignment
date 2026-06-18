import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  RefreshCw,
  ShieldCheck,
  X,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader, SectionCard } from "@/components/common/PageHeader";
import { apiPost } from "@/lib/api";
import { setUploadId } from "@/lib/store";

export const Route = createFileRoute("/upload")({
  head: () => ({
    meta: [
      { title: "Upload Dataset — Xeno" },
      { name: "description", content: "Upload CSV transaction datasets for validation." },
    ],
  }),
  component: UploadPage,
});

type Stage = "idle" | "uploading" | "done" | "validating";

interface UploadResponse {
  success: boolean;
  data: {
    uploadId: string;
    originalFileName: string;
    fileSize: number;
    processingStatus: string;
  };
}

function UploadPage() {
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [stage, setStage] = useState<Stage>("idle");
  const [uploadId, setLocalUploadId] = useState<string | null>(null);

  const onDrop = useCallback(async (accepted: File[]) => {
    const f = accepted[0];
    if (!f) return;
    setFile(f);
    setStage("uploading");

    const form = new FormData();
    form.append("file", f);

    try {
      const res = await apiPost<UploadResponse>("/upload", form);
      setLocalUploadId(res.data.uploadId);
      setUploadId(res.data.uploadId);
      setStage("done");
      toast.success("Upload complete", { description: f.name });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Upload failed";
      toast.error("Upload failed", { description: msg });
      setStage("idle");
      setFile(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "text/csv": [".csv"] },
    multiple: false,
    disabled: stage === "uploading" || stage === "validating",
  });

  const reset = () => {
    setFile(null);
    setStage("idle");
    setLocalUploadId(null);
  };

  const handleValidate = async () => {
    if (!uploadId) return;
    setStage("validating");
    try {
      await apiPost(`/validate/${uploadId}`);
      toast.success("Validation complete");
      navigate({ to: "/validation" });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Validation failed";
      toast.error("Validation failed", { description: msg });
      setStage("done");
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Step 1"
        title="Upload dataset"
        description="Drop in a CSV file to begin validation. Files are processed securely in your workspace."
      />

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <SectionCard>
          <div
            {...getRootProps()}
            className={[
              "relative flex min-h-[340px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 text-center transition-all",
              isDragActive
                ? "border-primary bg-primary-soft"
                : "border-border bg-muted/30 hover:border-primary/50 hover:bg-primary-soft/40",
              stage === "uploading" || stage === "validating" ? "pointer-events-none opacity-60" : "",
            ].join(" ")}
          >
            <input {...getInputProps()} />
            <motion.div
              animate={{ y: isDragActive ? -8 : 0 }}
              className="grid h-16 w-16 place-items-center rounded-2xl gradient-primary shadow-glow"
            >
              <UploadCloud className="h-8 w-8 text-primary-foreground" />
            </motion.div>
            <h3 className="mt-5 text-lg font-semibold">
              {isDragActive ? "Drop your CSV here" : "Drag & drop CSV here"}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              or <span className="font-medium text-primary">browse files</span> from your computer
            </p>
            <p className="mt-4 text-[11px] uppercase tracking-wider text-muted-foreground">
              CSV · Up to 500MB · UTF-8
            </p>
          </div>

          <AnimatePresence>
            {file && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mt-5 rounded-xl border border-border bg-surface p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  {stage === "idle" || stage === "done" ? (
                    <button
                      onClick={reset}
                      aria-label="Remove file"
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-border text-muted-foreground transition hover:bg-muted"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  ) : null}
                </div>

                {stage === "uploading" && (
                  <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Uploading…
                  </div>
                )}

                {stage === "done" && (
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="mt-4 flex items-center gap-2 rounded-lg bg-success/10 px-3 py-2 text-sm text-success"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Ready for validation
                  </motion.div>
                )}

                {stage === "validating" && (
                  <div className="mt-4 flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-2 text-sm text-primary">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Validating dataset…
                  </div>
                )}

                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    disabled={stage !== "done"}
                    onClick={handleValidate}
                    className="inline-flex h-10 items-center gap-2 rounded-lg gradient-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ShieldCheck className="h-4 w-4" /> Validate Dataset
                  </button>
                  <button
                    onClick={reset}
                    disabled={stage === "uploading" || stage === "validating"}
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-surface px-4 text-sm font-medium transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <RefreshCw className="h-4 w-4" /> Reset
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </SectionCard>

        <div className="space-y-4">
          <SectionCard title="File summary" description="Detected after upload">
            {file ? (
              <dl className="space-y-3 text-sm">
                <Row k="File name" v={file.name} />
                <Row k="Size" v={`${(file.size / 1024 / 1024).toFixed(2)} MB`} />
                <Row k="Encoding" v="UTF-8" />
                <Row
                  k="Status"
                  v={
                    stage === "uploading"
                      ? "Uploading…"
                      : stage === "validating"
                        ? "Validating…"
                        : stage === "done"
                          ? "Uploaded"
                          : "Idle"
                  }
                />
              </dl>
            ) : (
              <EmptyState />
            )}
          </SectionCard>
        </div>
      </div>
    </>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-border/60 pb-2 last:border-0 last:pb-0">
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="truncate font-medium">{v}</dd>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-full bg-muted">
        <FileText className="h-5 w-5 text-muted-foreground" />
      </div>
      <p className="mt-3 text-sm font-medium">No dataset uploaded</p>
      <p className="mt-1 text-xs text-muted-foreground">Drop a CSV to see file details here.</p>
    </div>
  );
}
