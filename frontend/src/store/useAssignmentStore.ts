import { create } from "zustand";
import type { Assignment, AssignmentFormData, QuestionPaper } from "@/types";

interface AssignmentStore {
  // List
  assignments: Assignment[];
  setAssignments: (list: Assignment[]) => void;
  addAssignment: (a: Assignment) => void;
  updateAssignment: (id: string, patch: Partial<Assignment>) => void;
  removeAssignment: (id: string) => void;

  // Active generation
  activeId: string | null;
  setActiveId: (id: string | null) => void;
  progress: number;
  progressLabel: string;
  setProgress: (p: number, label: string) => void;
  generatedPaper: QuestionPaper | null;
  setGeneratedPaper: (paper: QuestionPaper | null) => void;

  // Form
  form: AssignmentFormData;
  setForm: (patch: Partial<AssignmentFormData>) => void;
  resetForm: () => void;
}

// Use deterministic IDs for initial rows to avoid SSR hydration mismatch.
// New rows added at runtime use crypto.randomUUID() (browser-side only).
const initialForm: AssignmentFormData = {
  title: "",
  subject: "",
  classGrade: "",
  dueDate: "",
  questionTypes: [
    { id: "qt-default-mcq", type: "Multiple Choice Questions", count: 4, marks: 1 },
    { id: "qt-default-short", type: "Short Answer Questions", count: 3, marks: 2 },
    { id: "qt-default-diagram", type: "Diagram/Graph Based Questions", count: 5, marks: 5 },
    { id: "qt-default-numerical", type: "Numerical Problems", count: 5, marks: 5 },
  ],
  additionalInstructions: "",
};

export const useAssignmentStore = create<AssignmentStore>((set) => ({
  assignments: [],
  setAssignments: (list) => set({ assignments: list }),
  addAssignment: (a) =>
    set((s) => ({ assignments: [a, ...s.assignments] })),
  updateAssignment: (id, patch) =>
    set((s) => ({
      assignments: s.assignments.map((a) =>
        a._id === id ? { ...a, ...patch } : a
      ),
    })),
  removeAssignment: (id) =>
    set((s) => ({ assignments: s.assignments.filter((a) => a._id !== id) })),

  activeId: null,
  setActiveId: (id) => set({ activeId: id }),
  progress: 0,
  progressLabel: "",
  setProgress: (p, label) => set({ progress: p, progressLabel: label }),
  generatedPaper: null,
  setGeneratedPaper: (paper) => set({ generatedPaper: paper }),

  form: initialForm,
  setForm: (patch) =>
    set((s) => ({ form: { ...s.form, ...patch } })),
  resetForm: () =>
    set({
      form: {
        ...initialForm,
        questionTypes: [
          { id: "qt-default-mcq", type: "Multiple Choice Questions", count: 4, marks: 1 },
          { id: "qt-default-short", type: "Short Answer Questions", count: 3, marks: 2 },
          { id: "qt-default-diagram", type: "Diagram/Graph Based Questions", count: 5, marks: 5 },
          { id: "qt-default-numerical", type: "Numerical Problems", count: 5, marks: 5 },
        ],
      },
    }),
}));
