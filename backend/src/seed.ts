import fs from "fs";
import path from "path";
import { seedProjects } from "./db";
import type { Project } from "./types";

const dataPath = path.join(__dirname, "..", "..", "test_data.json");
const raw = fs.readFileSync(dataPath, "utf-8");
const projects = JSON.parse(raw) as Omit<Project, "id">[];

seedProjects(projects);
console.log(`Seeded ${projects.length} projects.`);
