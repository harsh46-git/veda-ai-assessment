"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAssignmentStore } from "@/store/useAssignmentStore";
import { AssignmentCard } from "./AssignmentCard";
import { EmptyState } from "./EmptyState";
import { SearchIcon, FilterIcon, PlusIcon } from "@/components/ui/icons";
import { assignmentsApi } from "@/lib/api";

export function AssignmentsList() {
  const router = useRouter();
  const assignments = useAssignmentStore((s) => s.assignments);
  const removeAssignment = useAssignmentStore((s) => s.removeAssignment);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "pending" | "processing" | "completed">("all");

  const filtered = useMemo(() => {
    return assignments.filter((a) => {
      if (filter !== "all" && a.status !== filter) return false;
      if (
        query &&
        !a.title.toLowerCase().includes(query.toLowerCase()) &&
        !a.subject?.toLowerCase().includes(query.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [assignments, query, filter]);

  const handleDelete = async (id: string) => {
    try {
      await assignmentsApi.remove(id);
      removeAssignment(id);
    } catch {
      alert("Failed to delete. Please try again.");
    }
  };

  if (assignments.length === 0) return <EmptyState />;

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-success" />
            <h2 className="text-[20px] font-bold text-ink-900 tracking-figma leading-[1.4]">
              Assignments
            </h2>
          </div>
          <p className="text-[14px] text-ink-700 tracking-figma">
            Manage and create assignments for your classes
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <div className="relative inline-flex">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
            className="appearance-none bg-white border-[1.25px] border-surface-off3 rounded-pill
                       pl-9 pr-9 h-10 text-[14px] font-medium text-ink-900 tracking-figma
                       cursor-pointer focus:outline-none focus:border-ink-900"
          >
            <option value="all">Filter by</option>
            <option value="pending">Pending</option>
            <option value="processing">Generating</option>
            <option value="completed">Ready</option>
          </select>
          <FilterIcon size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-700 pointer-events-none" />
        </div>

        <div className="relative flex-1 min-w-[180px] max-w-md ml-auto">
          <SearchIcon size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-700 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Assignment"
            className="w-full bg-white border-[1.25px] border-surface-off3 rounded-pill
                       pl-9 pr-3 h-10 text-[14px] text-ink-900 tracking-figma
                       placeholder:text-ink-400 focus:outline-none focus:border-ink-900"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="text-center text-ink-700 tracking-figma py-10 text-[14px]">
          No assignments match your filter.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((a) => (
            <AssignmentCard key={a._id} assignment={a} onDelete={handleDelete} />
          ))}
        </div>
      )}

      <div className="mt-8 flex justify-center">
        <button
          onClick={() => router.push("/assignments/new")}
          className="btn-primary"
        >
          <PlusIcon size={14} /> Create Assignment
        </button>
      </div>
    </div>
  );
}
