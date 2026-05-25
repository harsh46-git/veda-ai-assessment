import { Router, Request, Response } from "express";
import { Assignment } from "../models/Assignment";
import { enqueueGeneration } from "../services/queue";
import {
  cacheAssignment,
  getCachedAssignment,
  invalidateAssignment,
} from "../services/cache";
import { validateBody, createAssignmentSchema } from "../middleware/validate";

const router = Router();

// GET /api/assignments — list
router.get("/", async (_req: Request, res: Response) => {
  try {
    const list = await Assignment.find({})
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/assignments/:id
router.get("/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const cached = await getCachedAssignment(id);
    if (cached) {
      res.setHeader("X-Cache", "HIT");
      return res.json(cached);
    }
    const doc = await Assignment.findById(id);
    if (!doc) return res.status(404).json({ error: "Assignment not found" });
    await cacheAssignment(doc);
    res.setHeader("X-Cache", "MISS");
    res.json(doc.toJSON());
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/assignments/:id/status — lightweight polling fallback
router.get("/:id/status", async (req: Request, res: Response) => {
  try {
    const doc = await Assignment.findById(req.params.id)
      .select("status progress progressLabel error")
      .lean();
    if (!doc) return res.status(404).json({ error: "Not found" });
    res.json(doc);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/assignments — create + enqueue
router.post(
  "/",
  validateBody(createAssignmentSchema),
  async (req: Request, res: Response) => {
    try {
      const body = req.body;
      const doc = await Assignment.create({
        title: body.title,
        subject: body.subject,
        classGrade: body.classGrade,
        dueDate: new Date(body.dueDate),
        questionTypes: body.questionTypes,
        additionalInstructions: body.additionalInstructions || "",
        uploadedFileName: body.uploadedFileName,
        status: "pending",
        progress: 0,
        progressLabel: "Queued",
      });

      await enqueueGeneration({
        assignmentId: doc.id,
        input: {
          title: body.title,
          subject: body.subject,
          classGrade: body.classGrade,
          dueDate: body.dueDate,
          questionTypes: body.questionTypes,
          additionalInstructions: body.additionalInstructions || "",
          uploadedFileName: body.uploadedFileName,
        },
      });

      await cacheAssignment(doc);
      res.status(201).json(doc.toJSON());
    } catch (err: any) {
      console.error("[POST /assignments] error:", err);
      res.status(500).json({ error: err.message });
    }
  }
);

// POST /api/assignments/:id/regenerate
router.post("/:id/regenerate", async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const doc = await Assignment.findById(id);
    if (!doc) return res.status(404).json({ error: "Not found" });

    doc.status = "pending";
    doc.progress = 0;
    doc.progressLabel = "Queued";
    doc.paper = undefined;
    doc.error = undefined;
    await doc.save();
    await invalidateAssignment(id);

    await enqueueGeneration({
      assignmentId: doc.id,
      input: {
        title: doc.title,
        subject: doc.subject,
        classGrade: doc.classGrade,
        dueDate: doc.dueDate.toISOString(),
        questionTypes: doc.questionTypes as any,
        additionalInstructions: doc.additionalInstructions || "",
        uploadedFileName: doc.uploadedFileName,
      },
    });

    res.json(doc.toJSON());
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/assignments/:id
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const result = await Assignment.findByIdAndDelete(req.params.id);
    await invalidateAssignment(req.params.id);
    if (!result) return res.status(404).json({ error: "Not found" });
    res.json({ deleted: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
