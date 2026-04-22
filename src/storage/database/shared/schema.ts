import { pgTable, serial, timestamp, varchar, text, index } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const healthCheck = pgTable("health_check", {
	id: serial().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});

// 会议纪要表
export const meetingNotes = pgTable(
  "meeting_notes",
  {
    id: serial().primaryKey(),
    customer_id: varchar("customer_id", { length: 50 }).notNull(),
    customer_name: varchar("customer_name", { length: 100 }).notNull(),
    meeting_topic: text("meeting_topic"),
    customer_concern: varchar("customer_concern", { length: 50 }),
    current_progress: varchar("current_progress", { length: 50 }),
    summary_draft: text("summary_draft"),
    next_step: text("next_step"),
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updated_at: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => [
    index("meeting_notes_customer_id_idx").on(table.customer_id),
    index("meeting_notes_created_at_idx").on(table.created_at),
  ]
);

export type MeetingNote = typeof meetingNotes.$inferSelect;
export type InsertMeetingNote = typeof meetingNotes.$inferInsert;
