import { pgTable, text, boolean, timestamp } from "drizzle-orm/pg-core";

export const jobs = pgTable("jobs", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  company: text("company").notNull(),
  companyLogo: text("company_logo"),
  location: text("location").notNull(),
  salary: text("salary"),
  type: text("type").notNull().default("full-time"),
  remote: boolean("remote").notNull().default(false),
  description: text("description").notNull(),
  requirements: text("requirements").array().notNull().default([]),
  skills: text("skills").array().notNull().default([]),
  postedAt: text("posted_at").notNull(),
  applyUrl: text("apply_url"),
  externalId: text("external_id"),
  sourceApi: text("source_api").default("seed"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const savedJobs = pgTable("saved_jobs", {
  id: text("id").primaryKey(),
  jobId: text("job_id").notNull(),
  userId: text("user_id").notNull().default("default"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
