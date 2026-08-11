import { Router, Request, Response, NextFunction } from "express";
import {
  createProject,
  deleteProject,
  getAllProjects,
  getProjectById,
  updateProject,
} from "../db";
import {
  createProjectSchema,
  formatZodErrors,
  updateProjectSchema,
} from "../validators/projectValidator";

const router = Router();

function parseId(raw: string | string[]): number | null {
  const id = parseInt(Array.isArray(raw) ? raw[0] : raw, 10);
  return isNaN(id) ? null : id;
}

router.get("/", (_req: Request, res: Response) => {
  res.json(getAllProjects());
});

router.get("/:id", (req: Request, res: Response, next: NextFunction) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return next({ status: 400, message: "Invalid project ID" });
  }

  const project = getProjectById(id);
  if (!project) {
    return next({ status: 404, message: `Project with ID ${id} not found` });
  }

  res.json(project);
});

router.post("/", (req: Request, res: Response, next: NextFunction) => {
  const result = createProjectSchema.safeParse(req.body);
  if (!result.success) {
    return next({
      status: 400,
      message: "Validation failed",
      errors: formatZodErrors(result.error),
    });
  }

  const project = createProject(result.data);
  res.status(201).json(project);
});

router.put("/:id", (req: Request, res: Response, next: NextFunction) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return next({ status: 400, message: "Invalid project ID" });
  }

  const existing = getProjectById(id);
  if (!existing) {
    return next({ status: 404, message: `Project with ID ${id} not found` });
  }

  const result = updateProjectSchema.safeParse(req.body);
  if (!result.success) {
    return next({
      status: 400,
      message: "Validation failed",
      errors: formatZodErrors(result.error),
    });
  }

  const merged = { ...existing, ...result.data };
  if (merged.dueDate < merged.startDate) {
    return next({
      status: 400,
      message: "Validation failed",
      errors: { dueDate: "Due Date cannot be earlier than Start Date" },
    });
  }

  const project = updateProject(id, result.data);
  res.json(project);
});

router.delete("/:id", (req: Request, res: Response, next: NextFunction) => {
  const id = parseId(req.params.id);
  if (id === null) {
    return next({ status: 400, message: "Invalid project ID" });
  }

  const deleted = deleteProject(id);
  if (!deleted) {
    return next({ status: 404, message: `Project with ID ${id} not found` });
  }

  res.status(204).send();
});

export default router;
