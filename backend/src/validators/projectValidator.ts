import { z } from "zod";
import { PROJECT_PRIORITIES, PROJECT_STATUSES } from "../types";

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const projectFields = {
  clientName: z
    .string({ required_error: "Client Name is required" })
    .trim()
    .min(1, "Client Name is required"),
  projectName: z
    .string({ required_error: "Project Name is required" })
    .trim()
    .min(1, "Project Name is required"),
  description: z.string().optional().default(""),
  status: z.enum(PROJECT_STATUSES, {
    errorMap: () => ({
      message: `Status must be one of: ${PROJECT_STATUSES.join(", ")}`,
    }),
  }),
  priority: z.enum(PROJECT_PRIORITIES, {
    errorMap: () => ({
      message: `Priority must be one of: ${PROJECT_PRIORITIES.join(", ")}`,
    }),
  }),
  startDate: z
    .string({ required_error: "Start Date is required" })
    .regex(dateRegex, "Start Date must be in YYYY-MM-DD format"),
  dueDate: z
    .string({ required_error: "Due Date is required" })
    .regex(dateRegex, "Due Date must be in YYYY-MM-DD format"),
};

export const createProjectSchema = z
  .object(projectFields)
  .refine((data) => data.dueDate >= data.startDate, {
    message: "Due Date cannot be earlier than Start Date",
    path: ["dueDate"],
  });

export const updateProjectSchema = z
  .object({
    clientName: projectFields.clientName.optional(),
    projectName: projectFields.projectName.optional(),
    description: projectFields.description.optional(),
    status: projectFields.status.optional(),
    priority: projectFields.priority.optional(),
    startDate: projectFields.startDate.optional(),
    dueDate: projectFields.dueDate.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  })
  .superRefine((data, ctx) => {
    if (data.startDate && data.dueDate && data.dueDate < data.startDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Due Date cannot be earlier than Start Date",
        path: ["dueDate"],
      });
    }
  });

export function formatZodErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "request";
    if (!errors[key]) {
      errors[key] = issue.message;
    }
  }
  return errors;
}
