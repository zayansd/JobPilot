import { pgTable, text, integer, timestamp } from "drizzle-orm/pg-core";

export const profiles = pgTable("profiles", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  title: text("title"),
  bio: text("bio"),
  location: text("location"),
  skills: text("skills").array().notNull().default([]),
  experience: integer("experience"),
  careerField: text("career_field"),
  resumeText: text("resume_text"),
  avatarUrl: text("avatar_url"),
  userId: text("user_id").notNull().default("default"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
