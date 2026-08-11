import type { Project, ProjectPriority, ProjectStatus } from "../types/project";

export type SortField = "projectName" | "clientName" | "dueDate" | "priority";
export type SortDirection = "asc" | "desc";

export interface FilterState {
  search: string;
  status: ProjectStatus | "All";
  priority: ProjectPriority | "All";
  sortField: SortField;
  sortDirection: SortDirection;
}

const PRIORITY_ORDER: Record<ProjectPriority, number> = {
  Low: 1,
  Medium: 2,
  High: 3,
};

export function filterAndSortProjects(
  projects: Project[],
  filters: FilterState
): Project[] {
  let result = [...projects];

  if (filters.search.trim()) {
    const query = filters.search.toLowerCase();
    result = result.filter(
      (p) =>
        p.clientName.toLowerCase().includes(query) ||
        p.projectName.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query)
    );
  }

  if (filters.status !== "All") {
    result = result.filter((p) => p.status === filters.status);
  }

  if (filters.priority !== "All") {
    result = result.filter((p) => p.priority === filters.priority);
  }

  result.sort((a, b) => {
    let comparison = 0;

    switch (filters.sortField) {
      case "projectName":
        comparison = a.projectName.localeCompare(b.projectName);
        break;
      case "clientName":
        comparison = a.clientName.localeCompare(b.clientName);
        break;
      case "dueDate":
        comparison = a.dueDate.localeCompare(b.dueDate);
        break;
      case "priority":
        comparison = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
        break;
    }

    return filters.sortDirection === "asc" ? comparison : -comparison;
  });

  return result;
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function getStatusClass(status: ProjectStatus): string {
  const map: Record<ProjectStatus, string> = {
    Planning: "status-planning",
    "In Progress": "status-in-progress",
    "On Hold": "status-on-hold",
    Completed: "status-completed",
  };
  return map[status];
}

export function getPriorityClass(priority: ProjectPriority): string {
  const map: Record<ProjectPriority, string> = {
    Low: "priority-low",
    Medium: "priority-medium",
    High: "priority-high",
  };
  return map[priority];
}
