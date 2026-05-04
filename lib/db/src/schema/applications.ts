import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const applications = pgTable("applications", {
  id: text("id").primaryKey(),
  jobId: text("job_id").notNull(),
  jobTitle: text("job_title").notNull(),
  company: text("company").notNull(),
  companyLogo: text("company_logo"),
  location: text("location").notNull(),
  salary: text("salary"),
  status: text("status").notNull().default("applied"),
  notes: text("notes"),
  userId: text("user_id").notNull().default("default"),
  appliedAt: timestamp("applied_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
