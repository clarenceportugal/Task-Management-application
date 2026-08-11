import type { Project } from "../types/project";

interface DeleteConfirmProps {
  project: Project;
  onConfirm: () => void;
  onCancel: () => void;
  deleting: boolean;
}

export default function DeleteConfirm({
  project,
  onConfirm,
  onCancel,
  deleting,
}: DeleteConfirmProps) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2>Delete Project</h2>
        <p>
          Are you sure you want to delete <strong>{project.projectName}</strong>{" "}
          for <strong>{project.clientName}</strong>? This action cannot be undone.
        </p>
        <div className="form-actions">
          <button className="btn btn-secondary" onClick={onCancel} disabled={deleting}>
            Cancel
          </button>
          <button className="btn btn-danger" onClick={onConfirm} disabled={deleting}>
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
