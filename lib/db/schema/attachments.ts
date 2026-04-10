import { pgTable, text, timestamp, integer } from "drizzle-orm/pg-core";
import { tasks } from "./tasks";
import { users } from "./auth";

export const attachments = pgTable("attachments", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(), // original filename
  url: text("url").notNull(), // UploadThing CDN URL
  mimeType: text("mime_type").notNull(),
  size: integer("size").notNull(), // bytes
  taskId: text("task_id")
    .notNull()
    .references(() => tasks.id, { onDelete: "cascade" }),
  uploadedBy: text("uploaded_by")
    .notNull()
    .references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
