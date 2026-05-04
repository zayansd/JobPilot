import { Router } from "express";
import { db } from "@workspace/db";
import { profiles } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

const DEFAULT_PROFILE = {
  id: "profile-default",
  name: "Alex Chen",
  email: "alex.chen@email.com",
  title: "Senior Software Engineer",
  bio: "Passionate about building products that matter.",
  location: "San Francisco, CA",
  skills: ["React", "TypeScript", "Node.js", "Python"],
  experience: 5,
  careerField: "Software Engineering",
  resumeText: null,
  avatarUrl: null,
  jobAlertsEnabled: false,
  jobAlertKeywords: [] as string[],
  userId: "default",
};

async function ensureProfileExists() {
  const existing = await db
    .select()
    .from(profiles)
    .where(eq(profiles.userId, "default"))
    .limit(1);
  if (!existing[0]) {
    await db.insert(profiles).values(DEFAULT_PROFILE).onConflictDoNothing();
    return DEFAULT_PROFILE;
  }
  return existing[0];
}

router.get("/profile", async (req, res) => {
  try {
    const profile = await ensureProfileExists();
    res.json(profile);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to get profile" });
  }
});

router.put("/profile", async (req, res) => {
  try {
    await ensureProfileExists();
    const body = req.body as {
      name: string;
      title?: string | null;
      bio?: string | null;
      location?: string | null;
      skills?: string[];
      experience?: number | null;
      careerField?: string | null;
      resumeText?: string | null;
      jobAlertsEnabled?: boolean;
      jobAlertKeywords?: string[];
    };

    const [updated] = await db
      .update(profiles)
      .set({
        name: body.name,
        title: body.title ?? null,
        bio: body.bio ?? null,
        location: body.location ?? null,
        skills: body.skills ?? [],
        experience: body.experience ?? null,
        careerField: body.careerField ?? null,
        resumeText: body.resumeText ?? null,
        jobAlertsEnabled: body.jobAlertsEnabled ?? false,
        jobAlertKeywords: body.jobAlertKeywords ?? [],
        updatedAt: new Date(),
      })
      .where(eq(profiles.userId, "default"))
      .returning();

    res.json(updated);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to update profile" });
  }
});

export default router;
