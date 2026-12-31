import { desc } from "drizzle-orm";
import { db } from "@/db";
import { classes } from "@/db/schema";
import { THEME_KEYS } from "./themes";
import type { ClassInput, ClassItem } from "./types";

type Row = typeof classes.$inferSelect;

export function toItem(row: Row): ClassItem {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    theme: row.theme,
    trainees: row.trainees,
    materials: row.materials,
    status: row.status === "inactive" ? "inactive" : "active",
    progressDone: row.progressDone,
    progressMid: row.progressMid,
    progressTodo: row.progressTodo,
    instructor: row.instructor,
    featured: row.featured,
  };
}

type Seed = Omit<typeof classes.$inferInsert, "id" | "createdAt">;

const SEED: Seed[] = [
  {
    title: "JavaScript Essentials",
    description:
      "In this course, you will learn web front-end development through the development of applications that run on a single browser.",
    theme: "pink",
    trainees: 120,
    materials: 15,
    status: "active",
    progressDone: 12,
    progressMid: 7,
    progressTodo: 8,
    instructor: "David Wallace",
    featured: true,
  },
  {
    title: "自動アンロックしない",
    description:
      "このコースは、Webシステム開発に必要なデータベースについてや、SQLを用いたプログラミングを学んでいきます。",
    theme: "teal",
    trainees: 48,
    materials: 10,
    status: "active",
    progressDone: 12,
    progressMid: 5,
    progressTodo: 8,
    instructor: "John Doe",
    featured: true,
  },
  {
    title: "Problem Solving",
    description: "Algorithms, patterns and the habits of great engineers.",
    theme: "orange",
    trainees: 120,
    materials: 15,
    status: "inactive",
    progressDone: 14,
    progressMid: 10,
    progressTodo: 12,
    instructor: "Sara Lindqvist",
    featured: false,
  },
  {
    title: "Front End Fundamentals",
    description: "HTML, CSS and modern layout techniques from the ground up.",
    theme: "blue",
    trainees: 120,
    materials: 15,
    status: "active",
    progressDone: 16,
    progressMid: 9,
    progressTodo: 8,
    instructor: "Amir Rahimi",
    featured: false,
  },
  {
    title: "JavaScript",
    description: "Deep dive into the language: closures, async and the DOM.",
    theme: "green",
    trainees: 120,
    materials: 15,
    status: "active",
    progressDone: 18,
    progressMid: 8,
    progressTodo: 9,
    instructor: "David Wallace",
    featured: false,
  },
  {
    title: "Learning Soft Skills",
    description: "Communication, teamwork and feedback for technical teams.",
    theme: "cyan",
    trainees: 120,
    materials: 15,
    status: "active",
    progressDone: 11,
    progressMid: 12,
    progressTodo: 7,
    instructor: "Maria Chen",
    featured: false,
  },
  {
    title: "PHP 101",
    description: "Server-side scripting basics and building small web apps.",
    theme: "purple",
    trainees: 120,
    materials: 15,
    status: "active",
    progressDone: 15,
    progressMid: 6,
    progressTodo: 11,
    instructor: "Jonas Weber",
    featured: false,
  },
  {
    title: "Intro to JS",
    description: "A gentle first step into programming with JavaScript.",
    theme: "yellow",
    trainees: 120,
    materials: 15,
    status: "inactive",
    progressDone: 10,
    progressMid: 9,
    progressTodo: 13,
    instructor: "John Doe",
    featured: false,
  },
  {
    title: "SQL Essentials",
    description: "Querying, joining and modelling relational data.",
    theme: "teal",
    trainees: 120,
    materials: 15,
    status: "active",
    progressDone: 17,
    progressMid: 7,
    progressTodo: 8,
    instructor: "Priya Nair",
    featured: false,
  },
  {
    title: "Data Structures",
    description: "Lists, trees, graphs and how to choose between them.",
    theme: "pink",
    trainees: 86,
    materials: 12,
    status: "active",
    progressDone: 9,
    progressMid: 8,
    progressTodo: 14,
    instructor: "Sara Lindqvist",
    featured: false,
  },
];

export async function getClasses(): Promise<ClassItem[]> {
  let rows = await db.select().from(classes).orderBy(desc(classes.id));
  if (rows.length === 0) {
    // reversed so that the first seed ends up with the highest id (listed first)
    await db.insert(classes).values([...SEED].reverse());
    rows = await db.select().from(classes).orderBy(desc(classes.id));
  }
  return rows.map(toItem);
}

const clamp = (n: unknown, min: number, max: number, fallback: number) => {
  const v = Number(n);
  if (!Number.isFinite(v)) return fallback;
  return Math.min(max, Math.max(min, Math.round(v)));
};

export function parseInput(
  body: unknown,
): { ok: true; value: ClassInput } | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Invalid body" };
  }
  const b = body as Record<string, unknown>;
  const title = typeof b.title === "string" ? b.title.trim() : "";
  if (title.length < 2) return { ok: false, error: "Title is too short" };
  if (title.length > 80) return { ok: false, error: "Title is too long" };
  const theme =
    typeof b.theme === "string" &&
    (THEME_KEYS as string[]).includes(b.theme)
      ? b.theme
      : "pink";
  const description =
    typeof b.description === "string" ? b.description.trim().slice(0, 300) : "";
  const instructor =
    typeof b.instructor === "string" && b.instructor.trim()
      ? b.instructor.trim().slice(0, 60)
      : "Unassigned";
  return {
    ok: true,
    value: {
      title,
      theme,
      description,
      instructor,
      trainees: clamp(b.trainees, 0, 100000, 0),
      materials: clamp(b.materials, 0, 1000, 0),
    },
  };
}
