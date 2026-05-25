import { Request, Response, NextFunction } from "express";
import { z, ZodSchema } from "zod";

export const createAssignmentSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  subject: z.string().min(1, "Subject is required").max(100),
  classGrade: z.string().min(1, "Class/Grade is required").max(50),
  dueDate: z.string().min(1, "Due date is required"),
  questionTypes: z
    .array(
      z.object({
        id: z.string(),
        type: z.string().min(1),
        count: z.number().int().positive().max(100),
        marks: z.number().int().positive().max(50),
      })
    )
    .min(1, "At least one question type is required"),
  additionalInstructions: z.string().max(2000).optional().default(""),
  uploadedFileName: z.string().optional(),
});

export function validateBody(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const issues = result.error.issues.map((i) => ({
        path: i.path.join("."),
        message: i.message,
      }));
      return res.status(400).json({
        error: "Validation failed",
        issues,
      });
    }
    req.body = result.data;
    next();
  };
}
