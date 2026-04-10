import {
  pgTable,
  text,
  timestamp,
  pgEnum,
  integer,
  index,
  boolean,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { projects } from "./projects";
import { users } from "./auth";
import { activityLogs, comments } from "./comments";
import { attachments } from "./attachments";

export const taskStatusEnum = pgEnum("task_status", [
  "backlog",
  "todo",
  "in_progress",
  "in_review",
  "done",
  "cancelled",
]);

export const taskPriorityEnum = pgEnum("task_priority", [
  "no_priority",
  "low",
  "medium",
  "high",
  "urgent",
]);

export const tasks = pgTable(
  "tasks",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    title: text("title").notNull(),
    description: text("description"), // rich text / markdown
    status: taskStatusEnum("status").default("todo").notNull(),
    priority: taskPriorityEnum("priority").default("no_priority").notNull(),
    // WHY float for order: insert between any two cards without reindexing
    // e.g., between order=1.0 and order=2.0 → insert at 1.5
    order: integer("order").default(0).notNull(),
    dueDate: timestamp("due_date"),
    completedAt: timestamp("completed_at"),
    // WHY: Soft delete — never lose task history
    deletedAt: timestamp("deleted_at"),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    parentTaskId: text("parent_task_id"), // self-reference for subtasks
    assigneeId: text("assignee_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdBy: text("created_by")
      .notNull()
      .references(() => users.id),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("tasks_project_status_idx").on(table.projectId, table.status),
    index("tasks_project_order_idx").on(table.projectId, table.order),
    index("tasks_assignee_idx").on(table.assigneeId),
  ],
);

export const labels = pgTable("labels", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  color: text("color").notNull(), // hex color
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
});

// WHY junction table: M:N relationship — one task can have many labels
export const taskLabels = pgTable(
  "task_labels",
  {
    taskId: text("task_id")
      .notNull()
      .references(() => tasks.id, { onDelete: "cascade" }),
    labelId: text("label_id")
      .notNull()
      .references(() => labels.id, { onDelete: "cascade" }),
  },
  (table) => [index("task_labels_pk_idx").on(table.taskId, table.labelId)],
);

export const tasksRelations = relations(tasks, ({ one, many }) => ({
  project: one(projects, {
    fields: [tasks.projectId],
    references: [projects.id],
  }),
  assignee: one(users, { fields: [tasks.assigneeId], references: [users.id] }),
  creator: one(users, { fields: [tasks.createdBy], references: [users.id] }),
  subtasks: many(tasks, { relationName: "subtasks" }), // self-join
  parentTask: one(tasks, {
    fields: [tasks.parentTaskId],
    references: [tasks.id],
    relationName: "subtasks",
  }),
  labels: many(taskLabels),
  comments: many(comments),
  attachments: many(attachments),
  activityLogs: many(activityLogs),
}));
