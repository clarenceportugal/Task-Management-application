import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createProject,
  deleteProject as deleteProjectApi,
  fetchProjects,
  updateProject,
} from "./api/projects";
import ConfirmDialog from "./components/ConfirmDialog";
import ProjectCard from "./components/ProjectCard";
import ProjectFilters from "./components/ProjectFilters";
import ProjectForm from "./components/ProjectForm";
import SuccessDialog from "./components/SuccessDialog";
import type { Project, ProjectFormData } from "./types/project";
import {
  filterAndSortProjects,
  type FilterState,
} from "./utils/projectUtils";

type FormMode = "create" | "edit" | null;

const defaultFilters: FilterState = {
  search: "",
  status: "All",
  priority: "All",
  sortField: "dueDate",
  sortDirection: "asc",
};

export default function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formMode, setFormMode] = useState<FormMode>(null);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [filters, setFilters] = useState<FilterState>(defaultFilters);
  const [successMessage, setSuccessMessage] = useState<{
    title: string;
    message: string;
  } | null>(null);

  function showSuccess(title: string, message: string) {
    setSuccessMessage({ title, message });
  }

  const loadProjects = useCallback(async () => {
    try {
      setError(null);
      const data = await fetchProjects();
      setProjects(data);
    } catch {
      setError("Failed to load projects. Make sure the backend server is running.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const filteredProjects = useMemo(
    () => filterAndSortProjects(projects, filters),
    [projects, filters]
  );

  async function handleCreate(data: ProjectFormData) {
    const created = await createProject(data);
    setProjects((prev) => [...prev, created]);
    setFormMode(null);
    showSuccess(
      "Project Created",
      `"${created.projectName}" was created successfully.`
    );
  }

  async function handleUpdate(data: ProjectFormData) {
    if (!editingProject) return;
    const updated = await updateProject(editingProject.id, data);
    setProjects((prev) =>
      prev.map((p) => (p.id === updated.id ? updated : p))
    );
    setEditingProject(null);
    setFormMode(null);
    showSuccess(
      "Project Updated",
      `"${updated.projectName}" was updated successfully.`
    );
  }

  async function handleDelete() {
    if (!deletingProject) return;
    setDeleting(true);
    try {
      await deleteProjectApi(deletingProject.id);
      setProjects((prev) => prev.filter((p) => p.id !== deletingProject.id));
      showSuccess(
        "Project Deleted",
        `"${deletingProject.projectName}" was deleted successfully.`
      );
      setDeletingProject(null);
    } catch {
      setError("Failed to delete project.");
    } finally {
      setDeleting(false);
    }
  }

  function handleEdit(project: Project) {
    setEditingProject(project);
    setFormMode("edit");
  }

  function closeForm() {
    setEditingProject(null);
    setFormMode(null);
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1>Client Project Tracker</h1>
          <p className="subtitle">Manage and monitor client projects</p>
        </div>
        {!formMode && (
          <button className="btn btn-primary" onClick={() => setFormMode("create")}>
            + New Project
          </button>
        )}
      </header>

      <main className="app-main">
        {error && (
          <div className="error-banner">
            {error}
            <button onClick={() => setError(null)}>&times;</button>
          </div>
        )}

        {loading && <div className="loading">Loading projects...</div>}

        {!loading && (
          <>
            <ProjectFilters
              filters={filters}
              onChange={setFilters}
              resultCount={filteredProjects.length}
              totalCount={projects.length}
            />

            {filteredProjects.length === 0 ? (
              <div className="empty-state">
                {projects.length === 0 ? (
                  <>
                    <p>No projects yet.</p>
                    <button
                      className="btn btn-primary"
                      onClick={() => setFormMode("create")}
                    >
                      Create your first project
                    </button>
                  </>
                ) : (
                  <p>No projects match your filters.</p>
                )}
              </div>
            ) : (
              <div className="project-grid">
                {filteredProjects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    onEdit={handleEdit}
                    onDelete={setDeletingProject}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {formMode === "create" && (
        <ProjectForm onSubmit={handleCreate} onCancel={closeForm} />
      )}

      {formMode === "edit" && editingProject && (
        <ProjectForm
          project={editingProject}
          onSubmit={handleUpdate}
          onCancel={closeForm}
        />
      )}

      {deletingProject && (
        <ConfirmDialog
          title="Delete Project"
          message={
            <>
              Are you sure you want to delete{" "}
              <strong>{deletingProject.projectName}</strong> for{" "}
              <strong>{deletingProject.clientName}</strong>? This action cannot
              be undone.
            </>
          }
          confirmLabel="Delete"
          cancelLabel="Cancel"
          variant="danger"
          onConfirm={handleDelete}
          onCancel={() => setDeletingProject(null)}
          loading={deleting}
        />
      )}

      {successMessage && (
        <SuccessDialog
          title={successMessage.title}
          message={successMessage.message}
          onClose={() => setSuccessMessage(null)}
        />
      )}
    </div>
  );
}
