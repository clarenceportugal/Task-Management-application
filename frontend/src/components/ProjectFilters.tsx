import {
  PROJECT_PRIORITIES,
  PROJECT_STATUSES,
  type ProjectPriority,
  type ProjectStatus,
} from "../types/project";
import type { FilterState, SortField } from "../utils/projectUtils";

interface ProjectFiltersProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  resultCount: number;
  totalCount: number;
}

export default function ProjectFilters({
  filters,
  onChange,
  resultCount,
  totalCount,
}: ProjectFiltersProps) {
  function update(partial: Partial<FilterState>) {
    onChange({ ...filters, ...partial });
  }

  return (
    <div className="filters-bar">
      <div className="filters-row">
        <input
          type="search"
          placeholder="Search projects..."
          value={filters.search}
          onChange={(e) => update({ search: e.target.value })}
          className="search-input"
        />

        <select
          value={filters.status}
          onChange={(e) =>
            update({ status: e.target.value as ProjectStatus | "All" })
          }
        >
          <option value="All">All Statuses</option>
          {PROJECT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={filters.priority}
          onChange={(e) =>
            update({ priority: e.target.value as ProjectPriority | "All" })
          }
        >
          <option value="All">All Priorities</option>
          {PROJECT_PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <select
          value={filters.sortField}
          onChange={(e) =>
            update({ sortField: e.target.value as SortField })
          }
        >
          <option value="projectName">Sort by Name</option>
          <option value="clientName">Sort by Client</option>
          <option value="dueDate">Sort by Due Date</option>
          <option value="priority">Sort by Priority</option>
        </select>

        <button
          className="btn btn-sm btn-secondary sort-toggle"
          onClick={() =>
            update({
              sortDirection: filters.sortDirection === "asc" ? "desc" : "asc",
            })
          }
          title={`Sort ${filters.sortDirection === "asc" ? "descending" : "ascending"}`}
        >
          {filters.sortDirection === "asc" ? "↑ Asc" : "↓ Desc"}
        </button>
      </div>

      <p className="results-count">
        Showing {resultCount} of {totalCount} projects
      </p>
    </div>
  );
}
