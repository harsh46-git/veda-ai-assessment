import { Schema, model, Document } from "mongoose";
import type { AssignmentStatus, QuestionPaper, QuestionTypeConfig } from "../types";

export interface IAssignment extends Document {
  title: string;
  subject: string;
  classGrade: string;
  dueDate: Date;
  questionTypes: QuestionTypeConfig[];
  additionalInstructions?: string;
  uploadedFileName?: string;
  status: AssignmentStatus;
  progress: number;
  progressLabel: string;
  paper?: QuestionPaper;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

const QuestionSchema = new Schema(
  {
    id: { type: String, required: true },
    text: { type: String, required: true },
    difficulty: {
      type: String,
      enum: ["easy", "moderate", "hard"],
      required: true,
    },
    marks: { type: Number, required: true },
    answer: { type: String },
  },
  { _id: false }
);

const SectionSchema = new Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    instruction: { type: String, required: true },
    questions: { type: [QuestionSchema], default: [] },
  },
  { _id: false }
);

const PaperSchema = new Schema(
  {
    schoolName: { type: String, required: true },
    subject: { type: String, required: true },
    classGrade: { type: String, required: true },
    timeAllowed: { type: String, required: true },
    maximumMarks: { type: Number, required: true },
    sections: { type: [SectionSchema], default: [] },
  },
  { _id: false }
);

const AssignmentSchema = new Schema<IAssignment>(
  {
    title: { type: String, required: true },
    subject: { type: String, required: true },
    classGrade: { type: String, required: true },
    dueDate: { type: Date, required: true },
    questionTypes: { type: Schema.Types.Mixed, default: [] },
    additionalInstructions: { type: String, default: "" },
    uploadedFileName: { type: String },
    status: {
      type: String,
      enum: ["pending", "processing", "completed", "failed"],
      default: "pending",
    },
    progress: { type: Number, default: 0 },
    progressLabel: { type: String, default: "Queued" },
    paper: { type: PaperSchema },
    error: { type: String },
  },
  { timestamps: true }
);

AssignmentSchema.index({ createdAt: -1 });
AssignmentSchema.index({ status: 1 });

export const Assignment = model<IAssignment>("Assignment", AssignmentSchema);
