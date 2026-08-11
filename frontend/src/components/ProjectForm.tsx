import { useState } from "react";
import type { ProjectFormData } from "../types/project";
import {
  PROJECT_PRIORITIES,
  PROJECT_STATUSES,
  type Project,
} from "../types/project";

interface ProjectFormProps {
  project?: Project;
  onSubmit: (data: ProjectFormData) => Promise<void>;
  onCancel: () => void;
}

const emptyForm: ProjectFormData = {
  clientName: "",
  projectName: "",
  description: "",
  status: "Planning",
  priority: "Medium",
  startDate: "",
  dueDate: "",
};

export default function ProjectForm({
  project,
  onSubmit,
  onCancel,
}: ProjectFormProps) {
  const [form, setForm] = useState<ProjectFormData>(
    project
      ? {
          clientName: project.clientName,
          projectName: project.projectName,
          description: project.description,
          status: project.status,
          priority: project.priority,
          startDate: project.startDate,
          dueDate: project.dueDate,
        }
      : emptyForm
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});

    try {
      await onSubmit(form);
    } catch (err: unknown) {
      const apiError = err as { message?: string; errors?: Record<string, string> };
      if (apiError.errors) {
        setErrors(apiError.errors);
      } else {
        setErrors({ form: apiError.message || "Failed to save project" });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal modal-form" onClick={(e) => e.stopPropagation()}>
        <form className="project-form" onSubmit={handleSubmit}>
          <h2>{project ? "Edit Project" : "New Project"}</h2>

          {errors.form && <div className="form-error-banner">{errors.form}</div>}

          <div className="form-grid">
        <div className="form-group">
          <label htmlFor="clientName">Client Name *</label>
          <input
            id="clientName"
            name="clientName"
            value={form.clientName}
            onChange={handleChange}
            className={errors.clientName ? "input-error" : ""}
          />
          {errors.clientName && (
            <span className="field-error">{errors.clientName}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="projectName">Project Name *</label>
          <input
            id="projectName"
            name="projectName"
            value={form.projectName}
            onChange={handleChange}
            className={errors.projectName ? "input-error" : ""}
          />
          {errors.projectName && (
            <span className="field-error">{errors.projectName}</span>
          )}
        </div>

        <div className="form-group full-width">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={form.description}
            onChange={handleChange}
            rows={3}
          />
        </div>

        <div className="form-group">
          <label htmlFor="status">Status</label>
          <select
            id="status"
            name="status"
            value={form.status}
            onChange={handleChange}
            className={errors.status ? "input-error" : ""}
          >
            {PROJECT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          {errors.status && (
            <span className="field-error">{errors.status}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="priority">Priority</label>
          <select
            id="priority"
            name="priority"
            value={form.priority}
            onChange={handleChange}
            className={errors.priority ? "input-error" : ""}
          >
            {PROJECT_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          {errors.priority && (
            <span className="field-error">{errors.priority}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="startDate">Start Date</label>
          <input
            id="startDate"
            name="startDate"
            type="date"
            value={form.startDate}
            onChange={handleChange}
            className={errors.startDate ? "input-error" : ""}
          />
          {errors.startDate && (
            <span className="field-error">{errors.startDate}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="dueDate">Due Date</label>
          <input
            id="dueDate"
            name="dueDate"
            type="date"
            value={form.dueDate}
            onChange={handleChange}
            className={errors.dueDate ? "input-error" : ""}
          />
          {errors.dueDate && (
            <span className="field-error">{errors.dueDate}</span>
          )}
        </div>
      </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={onCancel}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Saving..." : project ? "Update Project" : "Create Project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
