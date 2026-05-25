// Question paper domain types — these mirror what backend will return

export type Difficulty = "easy" | "moderate" | "hard";

export interface Question {
  id: string;
  text: string;
  difficulty: Difficulty;
  marks: number;
  answer?: string;
}

export interface Section {
  id: string;
  title: string;        // "Section A", "Section B"
  instruction: string;  // "Attempt all questions. Each carries 2 marks."
  questions: Question[];
}

export interface QuestionPaper {
  schoolName: string;
  subject: string;
  classGrade: string;
  timeAllowed: string;   // "45 minutes"
  maximumMarks: number;
  sections: Section[];
}

// Form types
export type QuestionTypeName =
  | "Multiple Choice Questions"
  | "Short Answer Questions"
  | "Long Answer Questions"
  | "Diagram/Graph Based Questions"
  | "Numerical Problems"
  | "Fill in the Blanks"
  | "True/False Questions"
  | "Match the Following";

export interface QuestionTypeConfig {
  id: string;
  type: QuestionTypeName;
  count: number;
  marks: number;
}

export interface AssignmentFormData {
  title: string;
  subject: string;
  classGrade: string;
  dueDate: string;
  questionTypes: QuestionTypeConfig[];
  additionalInstructions: string;
  uploadedFileName?: string;
}

// Backend response types
export type AssignmentStatus = "pending" | "processing" | "completed" | "failed";

export interface Assignment {
  _id: string;
  title: string;
  subject: string;
  classGrade: string;
  dueDate: string;
  status: AssignmentStatus;
  progress?: number;
  progressLabel?: string;
  paper?: QuestionPaper;
  createdAt: string;
  updatedAt: string;
  error?: string;
}

// WebSocket events
export interface ProgressEvent {
  assignmentId: string;
  status: AssignmentStatus;
  progress: number;
  label: string;
}

export interface CompleteEvent {
  assignmentId: string;
  paper: QuestionPaper;
}

export interface ErrorEvent {
  assignmentId: string;
  error: string;
}
