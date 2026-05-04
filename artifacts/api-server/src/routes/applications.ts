import { Router } from "express";
import { db } from "@workspace/db";
import { applications } from "@workspace/db";
import { eq, and } from "drizzle-orm";

const router = Router();

router.get("/applications", async (req, res) => {
  try {
    const apps = await db.select().from(applications).where(eq(applications.userId, "default"));
    res.json(apps.map((a) => ({
      ...a,
      appliedAt: a.appliedAt.toISOString(),
      updatedAt: a.updatedAt.toISOString(),
    })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to get applications" });
  }
});

router.post("/applications", async (req, res) => {
  try {
    const body = req.body as {
      jobId: string;
      jobTitle: string;
      company: string;
      companyLogo?: string;
      location: string;
      salary?: string;
      notes?: string;
    };

    const id = `app-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const [app] = await db.insert(applications).values({
      id,
      jobId: body.jobId,
      jobTitle: body.jobTitle,
      company: body.company,
      companyLogo: body.companyLogo ?? null,
      location: body.location,
      salary: body.salary ?? null,
      notes: body.notes ?? null,
      status: "applied",
      userId: "default",
    }).returning();

    res.status(201).json({
      ...app!,
      appliedAt: app!.appliedAt.toISOString(),
      updatedAt: app!.updatedAt.toISOString(),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to create application" });
  }
});

router.put("/applications/:id", async (req, res) => {
  try {
    const { status, notes } = req.body as { status: string; notes?: string };
    const [app] = await db.update(applications)
      .set({ status, notes: notes ?? null, updatedAt: new Date() })
      .where(and(eq(applications.id, req.params["id"]!), eq(applications.userId, "default")))
      .returning();

    if (!app) return res.status(404).json({ error: "Application not found" });

    res.json({
      ...app,
      appliedAt: app.appliedAt.toISOString(),
      updatedAt: app.updatedAt.toISOString(),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to update application" });
  }
});

router.delete("/applications/:id", async (req, res) => {
  try {
    await db.delete(applications).where(
      and(eq(applications.id, req.params["id"]!), eq(applications.userId, "default"))
    );
    res.status(204).send();
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to delete application" });
  }
});

export default router;
