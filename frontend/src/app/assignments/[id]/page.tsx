"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { QuestionPaperView } from "@/components/output/QuestionPaperView";
import { GenerationProgress } from "@/components/output/GenerationProgress";
import { useSocket } from "@/hooks/useSocket";
import { useAssignmentStore } from "@/store/useAssignmentStore";
import { assignmentsApi } from "@/lib/api";
import type { Assignment } from "@/types";

export default function AssignmentDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const { subscribe } = useSocket();
  const updateAssignment = useAssignmentStore((s) => s.updateAssignment);
  const addAssignment = useAssignmentStore((s) => s.addAssignment);
  const storeAssignment = useAssignmentStore((s) =>
    s.assignments.find((a) => a._id === id)
  );
  const progress = useAssignmentStore((s) => s.progress);
  const progressLabel = useAssignmentStore((s) => s.progressLabel);

  const [loading, setLoading] = useState(!storeAssignment);
  const [error, setError] = useState<string | null>(null);
  const [regenerating, setRegenerating] = useState(false);

  // Fetch on mount (in case of direct nav)
  useEffect(() => {
    if (!id) return;
    let mounted = true;
    setLoading(true);
    assignmentsApi
      .get(id)
      .then((a: Assignment) => {
        if (!mounted) return;
        if (storeAssignment) {
          updateAssignment(id, a);
        } else {
          addAssignment(a);
        }
        setLoading(false);
      })
      .catch((e) => {
        if (!mounted) return;
        setError(e?.response?.data?.error || e?.message || "Failed to load");
        setLoading(false);
      });

    // Subscribe to WS room
    subscribe(id);

    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleRegenerate = async () => {
    if (!id) return;
    setRegenerating(true);
    try {
      const updated = await assignmentsApi.regenerate(id);
      updateAssignment(id, { ...updated, paper: undefined });
      subscribe(id);
    } catch (e: any) {
      alert("Regenerate failed: " + (e?.message || "Unknown"));
    } finally {
      setRegenerating(false);
    }
  };

  const assignment = storeAssignment;

  return (
    <AppShell title={assignment?.title || "Assignment"}>
      {loading && !assignment && (
        <div className="text-center py-20 text-ink-500">Loading...</div>
      )}
      {error && (
        <div className="max-w-xl mx-auto card p-6 text-center">
          <p className="text-danger font-semibold mb-1">Could not load assignment</p>
          <p className="text-sm text-ink-500">{error}</p>
        </div>
      )}
      {assignment && (
        <>
          {(assignment.status === "pending" || assignment.status === "processing") && (
            <GenerationProgress
              progress={progress || assignment.progress || 0}
              label={progressLabel || assignment.progressLabel || ""}
            />
          )}
          {assignment.status === "failed" && (
            <div className="max-w-xl mx-auto card p-6 text-center">
              <p className="text-danger font-semibold mb-1">Generation failed</p>
              <p className="text-sm text-ink-500 mb-4">
                {assignment.error || "An unknown error occurred."}
              </p>
              <button onClick={handleRegenerate} className="btn-brand">
                Try Again
              </button>
            </div>
          )}
          {assignment.status === "completed" && assignment.paper && (
            <QuestionPaperView
              paper={assignment.paper}
              onRegenerate={handleRegenerate}
              regenerating={regenerating}
            />
          )}
        </>
      )}
    </AppShell>
  );
}
