import type { AssignmentFormData } from "@/types";

export interface ValidationError {
  field: string;
  message: string;
}

export function validateForm(form: AssignmentFormData): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!form.title.trim()) {
    errors.push({ field: "title", message: "Assignment title is required" });
  }
  if (!form.subject.trim()) {
    errors.push({ field: "subject", message: "Subject is required" });
  }
  if (!form.classGrade.trim()) {
    errors.push({ field: "classGrade", message: "Class / Grade is required" });
  }
  if (!form.dueDate) {
    errors.push({ field: "dueDate", message: "Due date is required" });
  } else {
    const due = new Date(form.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (due < today) {
      errors.push({ field: "dueDate", message: "Due date cannot be in the past" });
    }
  }
  if (form.questionTypes.length === 0) {
    errors.push({
      field: "questionTypes",
      message: "Add at least one question type",
    });
  }
  form.questionTypes.forEach((qt, idx) => {
    if (qt.count <= 0) {
      errors.push({
        field: `questionTypes.${idx}.count`,
        message: `${qt.type}: number of questions must be > 0`,
      });
    }
    if (qt.marks <= 0) {
      errors.push({
        field: `questionTypes.${idx}.marks`,
        message: `${qt.type}: marks per question must be > 0`,
      });
    }
  });

  return errors;
}

export function totals(form: AssignmentFormData) {
  const totalQuestions = form.questionTypes.reduce(
    (sum, qt) => sum + (qt.count || 0),
    0
  );
  const totalMarks = form.questionTypes.reduce(
    (sum, qt) => sum + (qt.count || 0) * (qt.marks || 0),
    0
  );
  return { totalQuestions, totalMarks };
}
