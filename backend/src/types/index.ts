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
  title: string;
  instruction: string;
  questions: Question[];
}

export interface QuestionPaper {
  schoolName: string;
  subject: string;
  classGrade: string;
  timeAllowed: string;
  maximumMarks: number;
  sections: Section[];
}

export interface QuestionTypeConfig {
  id: string;
  type: string;
  count: number;
  marks: number;
}

export interface AssignmentInput {
  title: string;
  subject: string;
  classGrade: string;
  dueDate: string;
  questionTypes: QuestionTypeConfig[];
  additionalInstructions?: string;
  uploadedFileName?: string;
}

export type AssignmentStatus = "pending" | "processing" | "completed" | "failed";

export interface GenerationJobData {
  assignmentId: string;
  input: AssignmentInput;
}
