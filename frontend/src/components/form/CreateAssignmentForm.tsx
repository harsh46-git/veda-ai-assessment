"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAssignmentStore } from "@/store/useAssignmentStore";
import { useSocket } from "@/hooks/useSocket";
import { FileUpload } from "./FileUpload";
import { QuestionTypeRow } from "./QuestionTypeRow";
import { NumberStepper } from "./NumberStepper";
import { validateForm, totals } from "@/lib/validation";
import { assignmentsApi } from "@/lib/api";
import {
  PlusIcon,
  CalendarIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  MicIcon,
} from "@/components/ui/icons";
import type { QuestionTypeConfig, QuestionTypeName } from "@/types";

const Q_TYPES: QuestionTypeName[] = [
  "Multiple Choice Questions",
  "Short Answer Questions",
  "Long Answer Questions",
  "Diagram/Graph Based Questions",
  "Numerical Problems",
  "Fill in the Blanks",
  "True/False Questions",
  "Match the Following",
];

export function CreateAssignmentForm() {
  const router = useRouter();
  const form = useAssignmentStore((s) => s.form);
  const setForm = useAssignmentStore((s) => s.setForm);
  const addAssignment = useAssignmentStore((s) => s.addAssignment);
  const setActiveId = useAssignmentStore((s) => s.setActiveId);
  const resetForm = useAssignmentStore((s) => s.resetForm);
  const { subscribe } = useSocket();

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const { totalQuestions, totalMarks } = totals(form);

  const updateQType = (id: string, patch: Partial<QuestionTypeConfig>) => {
    setForm({
      questionTypes: form.questionTypes.map((q) =>
        q.id === id ? { ...q, ...patch } : q
      ),
    });
  };

  const removeQType = (id: string) => {
    if (form.questionTypes.length <= 1) return;
    setForm({ questionTypes: form.questionTypes.filter((q) => q.id !== id) });
  };

  const addQType = () => {
    const usedTypes = new Set(form.questionTypes.map((q) => q.type));
    const next = Q_TYPES.find((t) => !usedTypes.has(t)) || "Short Answer Questions";
    setForm({
      questionTypes: [
        ...form.questionTypes,
        { id: crypto.randomUUID(), type: next, count: 3, marks: 2 },
      ],
    });
  };

  const handleSubmit = async () => {
    const validationErrors = validateForm(form);
    if (validationErrors.length > 0) {
      const errMap: Record<string, string> = {};
      validationErrors.forEach((e) => (errMap[e.field] = e.message));
      setErrors(errMap);
      document.querySelector("[data-error='true']")?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const created = await assignmentsApi.create(form);
      addAssignment(created);
      setActiveId(created._id);
      subscribe(created._id);
      resetForm();
      router.push(`/assignments/${created._id}`);
    } catch (e: any) {
      alert("Failed to create: " + (e?.response?.data?.error || e?.message));
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1103px] mx-auto animate-fade-in">
      {/* Title header (top of frame in Figma) */}
      <div className="flex items-center gap-3 mb-8 px-2">
        <span className="w-2.5 h-2.5 rounded-full bg-success animate-pulse" />
        <div>
          <h2 className="text-[20px] font-bold text-ink-900 tracking-figma leading-[1.4]">
            Create Assignment
          </h2>
          <p className="text-[14px] tracking-figma leading-[1.4]" style={{ color: "rgba(94,94,94,0.55)" }}>
            Set up a new assignment for your students
          </p>
        </div>
      </div>

      {/* Step progress bar (two halves — first solid, second muted) */}
      <div className="flex items-center justify-center gap-3 mb-8 max-w-[815px] mx-auto">
        <div className="flex-1 h-[3px] rounded-full bg-ink-900" />
        <div className="flex-1 h-[3px] rounded-full bg-surface-off3" />
      </div>

      {/* Main form card — bg rgba(255,255,255,0.5), 32px padding, 32px radius */}
      <div
        className="rounded-card32 p-6 sm:p-8 max-w-[810px] mx-auto"
        style={{ background: "rgba(255, 255, 255, 0.5)" }}
      >
        {/* Section title */}
        <div className="text-center mb-8">
          <h3 className="text-[20px] font-bold text-ink-900 tracking-figma leading-[1.4]">
            Assignment Details
          </h3>
          <p className="text-[14px] tracking-figma leading-[1.4]" style={{ color: "rgba(94,94,94,0.8)" }}>
            Basic information about your assignment
          </p>
        </div>

        <div className="space-y-6">
          {/* Title / Subject / Class */}
          <div data-error={!!errors.title}>
            <label className="block text-[16px] font-bold text-ink-900 tracking-figma mb-2">
              Title <span className="text-danger">*</span>
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ title: e.target.value })}
              placeholder="e.g. Quiz on Electricity"
              className={`input-pill ${errors.title ? "border-danger" : ""}`}
            />
            {errors.title && (
              <p className="text-[12px] text-danger tracking-figma mt-1">{errors.title}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div data-error={!!errors.subject}>
              <label className="block text-[16px] font-bold text-ink-900 tracking-figma mb-2">
                Subject <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ subject: e.target.value })}
                placeholder="e.g. Science"
                className={`input-pill ${errors.subject ? "border-danger" : ""}`}
              />
              {errors.subject && (
                <p className="text-[12px] text-danger tracking-figma mt-1">{errors.subject}</p>
              )}
            </div>
            <div data-error={!!errors.classGrade}>
              <label className="block text-[16px] font-bold text-ink-900 tracking-figma mb-2">
                Class / Grade <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                value={form.classGrade}
                onChange={(e) => setForm({ classGrade: e.target.value })}
                placeholder="e.g. 8th"
                className={`input-pill ${errors.classGrade ? "border-danger" : ""}`}
              />
              {errors.classGrade && (
                <p className="text-[12px] text-danger tracking-figma mt-1">{errors.classGrade}</p>
              )}
            </div>
          </div>

          {/* Upload dropzone */}
          <div>
            <FileUpload onFileChange={(f) => setForm({ uploadedFileName: f?.name })} />
            <p
              className="text-[16px] font-medium tracking-figma text-center mt-3"
              style={{ color: "rgba(48,48,48,0.6)" }}
            >
              Upload images of your preferred document/image
            </p>
          </div>

          {/* Due date */}
          <div data-error={!!errors.dueDate}>
            <label className="block text-[16px] font-bold text-ink-900 tracking-figma mb-2">
              Due Date <span className="text-danger">*</span>
            </label>
            <div className="relative">
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ dueDate: e.target.value })}
                min={new Date().toISOString().split("T")[0]}
                placeholder="DD-MM-YYYY"
                className={`input-pill pr-12 ${errors.dueDate ? "border-danger" : ""}`}
              />
              <CalendarIcon
                size={24}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-900 pointer-events-none"
              />
            </div>
            {errors.dueDate && (
              <p className="text-[12px] text-danger tracking-figma mt-1">{errors.dueDate}</p>
            )}
          </div>

          {/* Question Types — two-column layout */}
          <div className="flex gap-4 items-start">
            {/* Left: heading + dropdown rows */}
            <div className="flex-1 min-w-0 space-y-4">
              <h4 className="text-[16px] font-bold text-ink-900 tracking-figma">
                Question Type
              </h4>
              {form.questionTypes.map((qt) => (
                <QuestionTypeRow
                  key={qt.id}
                  config={qt}
                  onChange={(patch) => updateQType(qt.id, patch)}
                  onRemove={() => removeQType(qt.id)}
                  canRemove={form.questionTypes.length > 1}
                />
              ))}
              <button
                type="button"
                onClick={addQType}
                className="flex items-center gap-2 mt-1"
              >
                <span className="w-9 h-9 rounded-full bg-btn-plus text-white flex items-center justify-center">
                  <PlusIcon size={16} />
                </span>
                <span className="text-[14px] font-bold text-ink-900 tracking-figma">
                  Add Question Type
                </span>
              </button>
            </div>

            {/* Right: two stepper columns (No. of Questions, Marks) */}
            <div className="hidden sm:flex gap-4 shrink-0">
              <div className="flex flex-col items-center gap-4">
                <span className="text-[16px] font-medium text-ink-900 tracking-figma text-center">
                  No. of Questions
                </span>
                {form.questionTypes.map((qt) => (
                  <NumberStepper
                    key={`count-${qt.id}`}
                    value={qt.count}
                    onChange={(v) => updateQType(qt.id, { count: v })}
                    min={1}
                    max={100}
                  />
                ))}
              </div>
              <div className="flex flex-col items-center gap-4">
                <span className="text-[16px] font-medium text-ink-900 tracking-figma text-center">
                  Marks
                </span>
                {form.questionTypes.map((qt) => (
                  <NumberStepper
                    key={`marks-${qt.id}`}
                    value={qt.marks}
                    onChange={(v) => updateQType(qt.id, { marks: v })}
                    min={1}
                    max={50}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Mobile-only steppers (stacked inline under each row) */}
          <div className="sm:hidden space-y-3">
            {form.questionTypes.map((qt) => (
              <div key={`m-${qt.id}`} className="flex items-center justify-between bg-white rounded-card p-3">
                <span className="text-[13px] font-medium text-ink-900 tracking-figma truncate flex-1 mr-2">
                  {qt.type}
                </span>
                <div className="flex gap-2 shrink-0">
                  <NumberStepper
                    value={qt.count}
                    onChange={(v) => updateQType(qt.id, { count: v })}
                  />
                  <NumberStepper
                    value={qt.marks}
                    onChange={(v) => updateQType(qt.id, { marks: v })}
                    min={1}
                    max={50}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Totals — right-aligned */}
          <div className="flex justify-end pt-2">
            <div className="text-right space-y-1.5">
              <p className="text-[16px] font-medium text-ink-900 tracking-figma leading-[1.1]">
                Total Questions :&nbsp;&nbsp;{totalQuestions}
              </p>
              <p className="text-[16px] font-medium text-ink-900 tracking-figma leading-[1.1]">
                Total Marks :&nbsp;&nbsp;{totalMarks}
              </p>
            </div>
          </div>

          {/* Additional Information */}
          <div>
            <label className="block text-[16px] font-bold text-ink-900 tracking-figma mb-2">
              Additional Information (For better output)
            </label>
            <div
              className="border-[1.25px] border-dashed border-surface-off3 rounded-card p-4 relative"
              style={{ background: "rgba(255, 255, 255, 0.25)" }}
            >
              <textarea
                value={form.additionalInstructions}
                onChange={(e) => setForm({ additionalInstructions: e.target.value })}
                placeholder="e.g Generate a question paper for 3 hour exam duration..."
                rows={3}
                className="w-full bg-transparent text-[14px] font-medium tracking-figma resize-none
                           focus:outline-none placeholder:text-ink-300"
                style={{ color: "#303030" }}
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  className="w-9 h-9 rounded-full bg-surface-off2 flex items-center justify-center
                             hover:bg-surface-off3 transition-colors"
                  aria-label="Voice input"
                >
                  <MicIcon size={16} className="text-ink-900" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions — outside the card, full-width split */}
      <div className="flex items-center justify-between gap-3 mt-6 max-w-[810px] mx-auto">
        <button
          type="button"
          onClick={() => router.back()}
          className="btn-secondary"
          disabled={submitting}
        >
          <ArrowLeftIcon size={20} />
          Previous
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitting}
          className="btn-primary"
        >
          {submitting ? "Generating..." : "Next"}
          <ArrowRightIcon size={20} />
        </button>
      </div>
    </div>
  );
}
