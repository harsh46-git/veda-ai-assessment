"use client";

import { useRouter } from "next/navigation";
import { NoAssignmentsIllustration, PlusIcon } from "@/components/ui/icons";

export function EmptyState() {
  const router = useRouter();

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center animate-fade-in">
      <NoAssignmentsIllustration className="w-44 h-44 sm:w-52 sm:h-52 mb-6" />
      <h2 className="text-[20px] sm:text-[24px] font-bold text-ink-900 tracking-figma mb-2 leading-[1.4]">
        No assignments yet
      </h2>
      <p className="text-[14px] text-ink-700 tracking-figma max-w-md mb-6 leading-[1.4]">
        Create your first assignment to start collecting and grading student
        submissions. You can set up rubrics, define marking criteria, and let
        AI assist with grading.
      </p>
      <button
        onClick={() => router.push("/assignments/new")}
        className="btn-primary"
      >
        <PlusIcon size={16} />
        Create Your First Assignment
      </button>
    </div>
  );
}
