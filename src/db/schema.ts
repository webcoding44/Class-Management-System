import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const classes = pgTable("classes", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  theme: text("theme").notNull().default("pink"),
  trainees: integer("trainees").notNull().default(0),
  materials: integer("materials").notNull().default(0),
  status: text("status").notNull().default("active"),
  progressDone: integer("progress_done").notNull().default(0),
  progressMid: integer("progress_mid").notNull().default(0),
  progressTodo: integer("progress_todo").notNull().default(0),
  instructor: text("instructor").notNull().default("Unassigned"),
  featured: boolean("featured").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
