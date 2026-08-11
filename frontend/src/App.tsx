import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createProject,
  deleteProject as deleteProjectApi,
  fetchProjects,
  updateProject,
} from "./api/projects";
import DeleteConfirm from "./components/DeleteConfirm";
import ProjectCard from "./components/ProjectCard";
import ProjectFilters from "./components/ProjectFilters";
import ProjectForm from "./components/ProjectForm";
import type { Project, ProjectFormData } from "./types/project";
import {
  filterAndSortProjects,
  type FilterState,
} from "./utils/projectUtils";

type View = "list" | "create" | "edit";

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
  const [view, setView] = useState<View>("list");
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [filters, setFilters] = useState<FilterState>(defaultFilters);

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
    setView("list");
  }

  async function handleUpdate(data: ProjectFormData) {
    if (!editingProject) return;
    const updated = await updateProject(editingProject.id, data);
    setProjects((prev) =>
      prev.map((p) => (p.id === updated.id ? updated : p))
    );
    setEditingProject(null);
    setView("list");
  }

  async function handleDelete() {
    if (!deletingProject) return;
    setDeleting(true);
    try {
      await deleteProjectApi(deletingProject.id);
      setProjects((prev) => prev.filter((p) => p.id !== deletingProject.id));
      setDeletingProject(null);
    } catch {
      setError("Failed to delete project.");
    } finally {
      setDeleting(false);
    }
  }

  function handleEdit(project: Project) {
    setEditingProject(project);
    setView("edit");
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <h1>Client Project Tracker</h1>
          <p className="subtitle">Manage and monitor client projects</p>
        </div>
        {view === "list" && (
          <button className="btn btn-primary" onClick={() => setView("create")}>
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

        {!loading && view === "list" && (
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
                      onClick={() => setView("create")}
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

        {view === "create" && (
          <ProjectForm
            onSubmit={handleCreate}
            onCancel={() => setView("list")}
          />
        )}

        {view === "edit" && editingProject && (
          <ProjectForm
            project={editingProject}
            onSubmit={handleUpdate}
            onCancel={() => {
              setEditingProject(null);
              setView("list");
            }}
          />
        )}
      </main>

      {deletingProject && (
        <DeleteConfirm
          project={deletingProject}
          onConfirm={handleDelete}
          onCancel={() => setDeletingProject(null)}
          deleting={deleting}
        />
      )}
    </div>
  );
}
