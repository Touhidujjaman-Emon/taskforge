import { pgTable, text, timestamp, pgEnum, integer } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { organizations } from "./orgs";
import { users } from "./auth";
import { tasks } from "./tasks";

export const projectStatusEnum = pgEnum("project_status", [
  "active",
  "archived",
  "completed",
]);

export const projects = pgTable("projects", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  description: text("description"),
  emoji: text("emoji").default("📋"), // quick visual identifier
  color: text("color").default("#6366f1"), // Tailwind indigo-500
  status: projectStatusEnum("status").default("active").notNull(),
  organizationId: text("organization_id")
    .notNull()
    .references(() => organizations.id, { onDelete: "cascade" }),
  createdBy: text("created_by")
    .notNull()
    .references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const projectsRelations = relations(projects, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [projects.organizationId],
    references: [organizations.id],
  }),
  creator: one(users, { fields: [projects.createdBy], references: [users.id] }),
  tasks: many(tasks),
}));
