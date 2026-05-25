"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { DotsVerticalIcon, EyeIcon, TrashIcon } from "@/components/ui/icons";
import type { Assignment } from "@/types";

interface Props {
  assignment: Assignment;
  onDelete: (id: string) => void;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

function StatusBadge({ status }: { status: Assignment["status"] }) {
  const styles: Record<Assignment["status"], string> = {
    pending: "bg-surface-off1 text-ink-700",
    processing: "bg-warn-light text-warn",
    completed: "bg-success-light text-success",
    failed: "bg-danger-light text-danger",
  };
  const labels: Record<Assignment["status"], string> = {
    pending: "Pending",
    processing: "Generating…",
    completed: "Ready",
    failed: "Failed",
  };
  return (
    <span
      className={`px-2 py-0.5 rounded-pill text-[11px] font-bold uppercase tracking-figma ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
}

export function AssignmentCard({ assignment, onDelete }: Props) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const handleView = () => {
    setMenuOpen(false);
    router.push(`/assignments/${assignment._id}`);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMenuOpen(false);
    if (confirm(`Delete "${assignment.title}"?`)) onDelete(assignment._id);
  };

  return (
    <div
      onClick={handleView}
      className="bg-white rounded-card p-5 hover:shadow-md cursor-pointer transition-shadow
                 relative animate-slide-up"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <StatusBadge status={assignment.status} />
          </div>
          <h3 className="text-[16px] font-bold text-ink-900 tracking-figma leading-[1.4] truncate">
            {assignment.title}
          </h3>
          {assignment.subject && (
            <p className="text-[14px] text-ink-700 tracking-figma mt-0.5">
              {assignment.subject}
              {assignment.classGrade && ` · ${assignment.classGrade}`}
            </p>
          )}
        </div>

        <div className="relative shrink-0" ref={menuRef}>
          <button
            onClick={(e) => { e.stopPropagation(); setMenuOpen((o) => !o); }}
            className="w-8 h-8 rounded-full hover:bg-surface-off1 text-ink-700
                       flex items-center justify-center transition-colors"
            aria-label="Menu"
          >
            <DotsVerticalIcon size={18} />
          </button>
          {menuOpen && (
            <div
              className="absolute right-0 top-9 bg-white rounded-card shadow-sidebar
                         py-1 z-10 min-w-[160px] animate-fade-in"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={handleView}
                className="w-full px-3 py-2 text-left text-[14px] text-ink-900 tracking-figma
                           hover:bg-surface-off1 flex items-center gap-2"
              >
                <EyeIcon size={14} /> View Assignment
              </button>
              <button
                onClick={handleDelete}
                className="w-full px-3 py-2 text-left text-[14px] text-danger tracking-figma
                           hover:bg-danger-light flex items-center gap-2"
              >
                <TrashIcon size={14} /> Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {assignment.status === "processing" && (
        <div className="mb-3">
          <div className="h-1.5 bg-surface-off2 rounded-full overflow-hidden">
            <div
              className="h-full bg-brand transition-all duration-300"
              style={{ width: `${assignment.progress || 0}%` }}
            />
          </div>
          {assignment.progressLabel && (
            <p className="text-[12px] text-ink-700 tracking-figma mt-1">
              {assignment.progressLabel}
            </p>
          )}
        </div>
      )}

      <div className="flex items-center justify-between text-[12px] text-ink-700 tracking-figma pt-3 border-t border-surface-off3">
        <span>
          <span className="text-ink-400">Assigned on:</span>{" "}
          <span className="text-ink-900 font-medium">{formatDate(assignment.createdAt)}</span>
        </span>
        <span>
          <span className="text-ink-400">Due:</span>{" "}
          <span className="text-ink-900 font-medium">{formatDate(assignment.dueDate)}</span>
        </span>
      </div>
    </div>
  );
}
