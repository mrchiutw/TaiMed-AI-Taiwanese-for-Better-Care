import { text, sqliteTable } from "drizzle-orm/sqlite-core";

export const learningProgress = sqliteTable("learning_progress", {
  ownerEmail: text("owner_email").primaryKey(),
  stateJson: text("state_json").notNull(),
  updatedAt: text("updated_at").notNull(),
});
