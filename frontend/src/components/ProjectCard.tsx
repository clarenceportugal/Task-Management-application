import type { Project } from "../types/project";
import {
  formatDate,
  getPriorityClass,
  getStatusClass,
} from "../utils/projectUtils";

interface ProjectCardProps {
  project: Project;
  onEdit: (project: Project) => void;
  onDelete: (project: Project) => void;
}

export default function ProjectCard({
  project,
  onEdit,
  onDelete,
}: ProjectCardProps) {
  return (
    <div className="project-card">
      <div className="card-header">
        <div>
          <h3>{project.projectName}</h3>
          <p className="client-name">{project.clientName}</p>
        </div>
        <div className="card-badges">
          <span className={`badge ${getStatusClass(project.status)}`}>
            {project.status}
          </span>
          <span className={`badge ${getPriorityClass(project.priority)}`}>
            {project.priority}
          </span>
        </div>
      </div>

      {project.description && (
        <p className="card-description">{project.description}</p>
      )}

      <div className="card-dates">
        <span>Start: {formatDate(project.startDate)}</span>
        <span>Due: {formatDate(project.dueDate)}</span>
      </div>

      <div className="card-actions">
        <button className="btn btn-sm btn-secondary" onClick={() => onEdit(project)}>
          Edit
        </button>
        <button className="btn btn-sm btn-danger" onClick={() => onDelete(project)}>
          Delete
        </button>
      </div>
    </div>
  );
}
