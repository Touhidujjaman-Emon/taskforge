import { pgTable, text, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { tasks } from "./tasks";
import { users } from "./auth";

export const comments = pgTable("comments", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  body: text("body").notNull(), // markdown content
  taskId: text("task_id")
    .notNull()
    .references(() => tasks.id, { onDelete: "cascade" }),
  authorId: text("author_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  editedAt: timestamp("edited_at"),
  deletedAt: timestamp("deleted_at"), // soft delete
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const activityEventEnum = pgEnum("activity_event", [
  "task_created",
  "task_updated",
  "task_assigned",
  "task_status_changed",
  "task_priority_changed",
  "comment_added",
  "attachment_added",
  "member_invited",
  "member_joined",
  "project_created",
]);

// WHY: Immutable audit log — never update these rows
export const activityLogs = pgTable("activity_logs", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  event: activityEventEnum("event").notNull(),
  // WHY: Store diff as JSON — flexible, no schema change needed per event type
  metadata: text("metadata"), // JSON string: { from: "todo", to: "in_progress" }
  taskId: text("task_id").references(() => tasks.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
