import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import type { Project } from "./types";

const dataDir = path.join(__dirname, "..", "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, "projects.db");

const db = new Database(dbPath);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_name TEXT NOT NULL,
    project_name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL,
    priority TEXT NOT NULL,
    start_date TEXT NOT NULL,
    due_date TEXT NOT NULL
  )
`);

function rowToProject(row: Record<string, unknown>): Project {
  return {
    id: row.id as number,
    clientName: row.client_name as string,
    projectName: row.project_name as string,
    description: row.description as string,
    status: row.status as Project["status"],
    priority: row.priority as Project["priority"],
    startDate: row.start_date as string,
    dueDate: row.due_date as string,
  };
}

export function getAllProjects(): Project[] {
  const rows = db
    .prepare("SELECT * FROM projects ORDER BY id ASC")
    .all() as Record<string, unknown>[];
  return rows.map(rowToProject);
}

export function getProjectById(id: number): Project | undefined {
  const row = db
    .prepare("SELECT * FROM projects WHERE id = ?")
    .get(id) as Record<string, unknown> | undefined;
  return row ? rowToProject(row) : undefined;
}

export function createProject(input: Omit<Project, "id">): Project {
  const result = db
    .prepare(
      `INSERT INTO projects (client_name, project_name, description, status, priority, start_date, due_date)
       VALUES (@clientName, @projectName, @description, @status, @priority, @startDate, @dueDate)`
    )
    .run({
      clientName: input.clientName,
      projectName: input.projectName,
      description: input.description,
      status: input.status,
      priority: input.priority,
      startDate: input.startDate,
      dueDate: input.dueDate,
    });

  return getProjectById(Number(result.lastInsertRowid))!;
}

export function updateProject(
  id: number,
  input: Partial<Omit<Project, "id">>
): Project | undefined {
  const existing = getProjectById(id);
  if (!existing) return undefined;

  const updated = { ...existing, ...input };

  db.prepare(
    `UPDATE projects SET
      client_name = @clientName,
      project_name = @projectName,
      description = @description,
      status = @status,
      priority = @priority,
      start_date = @startDate,
      due_date = @dueDate
     WHERE id = @id`
  ).run({ ...updated, id });

  return getProjectById(id);
}

export function deleteProject(id: number): boolean {
  const result = db.prepare("DELETE FROM projects WHERE id = ?").run(id);
  return result.changes > 0;
}

export function seedProjects(projects: Omit<Project, "id">[]): void {
  const count = db.prepare("SELECT COUNT(*) as count FROM projects").get() as {
    count: number;
  };

  if (count.count > 0) return;

  const insert = db.prepare(
    `INSERT INTO projects (client_name, project_name, description, status, priority, start_date, due_date)
     VALUES (@clientName, @projectName, @description, @status, @priority, @startDate, @dueDate)`
  );

  const insertMany = db.transaction((items: Omit<Project, "id">[]) => {
    for (const project of items) {
      insert.run(project);
    }
  });

  insertMany(projects);
}

export default db;
