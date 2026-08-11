import cors from "cors";
import express, { Request, Response, NextFunction } from "express";
import fs from "fs";
import path from "path";
import { seedProjects } from "./db";
import projectsRouter from "./routes/projects";
import type { Project } from "./types";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/projects", projectsRouter);

interface AppError {
  status: number;
  message: string;
  errors?: Record<string, string>;
}

app.use(
  (err: AppError, _req: Request, res: Response, _next: NextFunction) => {
    res.status(err.status || 500).json({
      message: err.message || "Internal server error",
      ...(err.errors && { errors: err.errors }),
    });
  }
);

function autoSeed(): void {
  const dataPath = path.join(__dirname, "..", "..", "test_data.json");
  if (fs.existsSync(dataPath)) {
    const projects = JSON.parse(
      fs.readFileSync(dataPath, "utf-8")
    ) as Omit<Project, "id">[];
    seedProjects(projects);
  }
}

autoSeed();

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
