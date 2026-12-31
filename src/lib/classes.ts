import type { ClassInput, ClassItem } from "./types";

export const INITIAL_CLASSES: ClassItem[] = [
  { id: 10, title: "JavaScript Essentials", description: "Learn front-end development by building applications for the browser.", theme: "pink", trainees: 120, materials: 15, status: "active", progressDone: 12, progressMid: 7, progressTodo: 8, instructor: "David Wallace", featured: true },
  { id: 9, title: "Database Fundamentals", description: "Learn database design and SQL for modern web applications.", theme: "teal", trainees: 48, materials: 10, status: "active", progressDone: 12, progressMid: 5, progressTodo: 8, instructor: "John Doe", featured: true },
  { id: 8, title: "Problem Solving", description: "Algorithms, patterns and the habits of great engineers.", theme: "orange", trainees: 120, materials: 15, status: "inactive", progressDone: 14, progressMid: 10, progressTodo: 12, instructor: "Sara Lindqvist", featured: false },
  { id: 7, title: "Front End Fundamentals", description: "HTML, CSS and modern layout techniques from the ground up.", theme: "blue", trainees: 120, materials: 15, status: "active", progressDone: 16, progressMid: 9, progressTodo: 8, instructor: "Amir Rahimi", featured: false },
  { id: 6, title: "JavaScript", description: "Deep dive into the language: closures, async and the DOM.", theme: "green", trainees: 120, materials: 15, status: "active", progressDone: 18, progressMid: 8, progressTodo: 9, instructor: "David Wallace", featured: false },
  { id: 5, title: "Learning Soft Skills", description: "Communication, teamwork and feedback for technical teams.", theme: "cyan", trainees: 120, materials: 15, status: "active", progressDone: 11, progressMid: 12, progressTodo: 7, instructor: "Maria Chen", featured: false },
  { id: 4, title: "PHP 101", description: "Server-side scripting basics and building small web apps.", theme: "purple", trainees: 120, materials: 15, status: "active", progressDone: 15, progressMid: 6, progressTodo: 11, instructor: "Jonas Weber", featured: false },
  { id: 3, title: "Intro to JS", description: "A gentle first step into programming with JavaScript.", theme: "yellow", trainees: 120, materials: 15, status: "inactive", progressDone: 10, progressMid: 9, progressTodo: 13, instructor: "John Doe", featured: false },
  { id: 2, title: "SQL Essentials", description: "Querying, joining and modelling relational data.", theme: "teal", trainees: 120, materials: 15, status: "active", progressDone: 17, progressMid: 7, progressTodo: 8, instructor: "Priya Nair", featured: false },
  { id: 1, title: "Data Structures", description: "Lists, trees, graphs and how to choose between them.", theme: "pink", trainees: 86, materials: 12, status: "active", progressDone: 9, progressMid: 8, progressTodo: 14, instructor: "Sara Lindqvist", featured: false },
];

let nextId = Math.max(...INITIAL_CLASSES.map((item) => item.id)) + 1;

export function createClassItem(input: ClassInput): ClassItem {
  const materials = Math.max(0, input.materials);
  const done = Math.round(materials * 0.2);
  const mid = Math.round(materials * 0.2);
  return {
    ...input,
    id: nextId++,
    title: input.title.trim(),
    description: input.description.trim(),
    instructor: input.instructor.trim() || "Unassigned",
    status: "active",
    progressDone: done,
    progressMid: mid,
    progressTodo: Math.max(1, materials - done - mid),
    featured: false,
  };
}
