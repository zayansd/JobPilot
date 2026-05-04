import { Router } from "express";
import { db } from "@workspace/db";
import { jobs, savedJobs } from "@workspace/db";
import { eq, like, and, sql } from "drizzle-orm";

const router = Router();

const SEED_JOBS = [
  {
    id: "job-1",
    title: "Senior Frontend Engineer",
    company: "Stripe",
    companyLogo: null,
    location: "San Francisco, CA",
    salary: "$180K - $240K",
    type: "full-time" as const,
    remote: true,
    description: "Join Stripe's infrastructure team to build the financial tools of the future. You'll work on high-traffic React applications serving millions of developers worldwide.\n\nWe're looking for engineers who love clean code, performance optimization, and great user experiences. You'll collaborate closely with design and backend teams to ship features used by the world's biggest companies.",
    requirements: ["5+ years of React experience", "TypeScript proficiency", "Experience with large-scale web applications", "Strong CS fundamentals"],
    skills: ["React", "TypeScript", "GraphQL", "Node.js", "CSS-in-JS"],
    postedAt: "2 days ago",
  },
  {
    id: "job-2",
    title: "ML Engineer",
    company: "OpenAI",
    companyLogo: null,
    location: "San Francisco, CA",
    salary: "$250K - $350K",
    type: "full-time" as const,
    remote: false,
    description: "Work on cutting-edge AI research and systems at OpenAI. You'll build and optimize ML infrastructure, train large language models, and help deploy AI systems that are reshaping the world.\n\nThis role requires deep knowledge of machine learning, distributed systems, and a passion for AI safety.",
    requirements: ["PhD or equivalent in ML/CS", "3+ years ML experience", "Proficiency in Python and PyTorch", "Experience with large-scale distributed training"],
    skills: ["Python", "PyTorch", "CUDA", "Distributed Systems", "LLMs"],
    postedAt: "1 day ago",
  },
  {
    id: "job-3",
    title: "Product Designer",
    company: "Figma",
    companyLogo: null,
    location: "New York, NY",
    salary: "$160K - $200K",
    type: "full-time" as const,
    remote: true,
    description: "Design the future of collaborative design tools at Figma. You'll own end-to-end design for core product features, working with engineers and PMs to create experiences loved by millions of designers worldwide.",
    requirements: ["4+ years product design experience", "Expertise in Figma", "Strong portfolio of shipped products", "Systems thinking approach"],
    skills: ["Figma", "Prototyping", "User Research", "Design Systems", "Interaction Design"],
    postedAt: "3 days ago",
  },
  {
    id: "job-4",
    title: "Backend Engineer",
    company: "Vercel",
    companyLogo: null,
    location: "Remote",
    salary: "$160K - $210K",
    type: "full-time" as const,
    remote: true,
    description: "Build the infrastructure powering the modern web at Vercel. You'll work on serverless compute, edge networking, and developer tooling used by millions of developers to deploy their applications globally.",
    requirements: ["4+ years backend experience", "Go or Rust proficiency", "Cloud infrastructure expertise", "Experience with distributed systems"],
    skills: ["Go", "TypeScript", "Docker", "Kubernetes", "AWS", "Edge Computing"],
    postedAt: "5 days ago",
  },
  {
    id: "job-5",
    title: "iOS Engineer",
    company: "Linear",
    companyLogo: null,
    location: "Remote",
    salary: "$170K - $220K",
    type: "full-time" as const,
    remote: true,
    description: "Build exceptional native iOS experiences at Linear, the project management tool loved by the world's best engineering teams. You'll craft fast, beautiful apps that feel native to Apple platforms.",
    requirements: ["3+ years iOS experience", "Swift expertise", "Experience with SwiftUI and UIKit", "Attention to performance details"],
    skills: ["Swift", "SwiftUI", "UIKit", "Core Data", "Xcode"],
    postedAt: "1 week ago",
  },
  {
    id: "job-6",
    title: "Data Scientist",
    company: "Spotify",
    companyLogo: null,
    location: "New York, NY",
    salary: "$140K - $190K",
    type: "full-time" as const,
    remote: false,
    description: "Drive data-informed product decisions at Spotify. You'll develop recommendation algorithms, analyze listening patterns, and build models that help 600M+ users discover music they love.",
    requirements: ["3+ years data science experience", "Python and SQL proficiency", "Machine learning expertise", "Experience with A/B testing"],
    skills: ["Python", "SQL", "Machine Learning", "Spark", "A/B Testing", "Statistics"],
    postedAt: "4 days ago",
  },
  {
    id: "job-7",
    title: "DevOps Engineer",
    company: "Cloudflare",
    companyLogo: null,
    location: "Austin, TX",
    salary: "$150K - $195K",
    type: "full-time" as const,
    remote: true,
    description: "Help run and improve the infrastructure powering Cloudflare's global network. You'll work on CI/CD pipelines, container orchestration, and reliability engineering for one of the internet's largest networks.",
    requirements: ["4+ years DevOps experience", "Kubernetes expertise", "Terraform proficiency", "Strong scripting skills"],
    skills: ["Kubernetes", "Terraform", "AWS", "Python", "Go", "CI/CD"],
    postedAt: "6 days ago",
  },
  {
    id: "job-8",
    title: "Full Stack Engineer",
    company: "Notion",
    companyLogo: null,
    location: "San Francisco, CA",
    salary: "$155K - $200K",
    type: "full-time" as const,
    remote: true,
    description: "Build the connected workspace of the future at Notion. You'll work across the stack on features used by 35M+ users to write, plan, and collaborate. We move fast, care deeply about craft, and ship constantly.",
    requirements: ["3+ years full stack experience", "React and Node.js expertise", "Database design knowledge", "Product sense"],
    skills: ["React", "TypeScript", "Node.js", "PostgreSQL", "Redis"],
    postedAt: "2 days ago",
  },
  {
    id: "job-9",
    title: "Android Engineer",
    company: "Duolingo",
    companyLogo: null,
    location: "Pittsburgh, PA",
    salary: "$145K - $185K",
    type: "full-time" as const,
    remote: false,
    description: "Build the world's most popular language learning app for Android at Duolingo. You'll craft engaging, gamified learning experiences for 500M+ learners worldwide.",
    requirements: ["3+ years Android development", "Kotlin proficiency", "Jetpack Compose experience", "Performance optimization skills"],
    skills: ["Kotlin", "Android", "Jetpack Compose", "Room", "Coroutines"],
    postedAt: "1 week ago",
  },
  {
    id: "job-10",
    title: "Security Engineer",
    company: "GitHub",
    companyLogo: null,
    location: "Remote",
    salary: "$180K - $230K",
    type: "full-time" as const,
    remote: true,
    description: "Protect GitHub's platform and 100M+ developers' code. You'll identify vulnerabilities, build security tooling, and help developers write safer code through GitHub's security features.",
    requirements: ["4+ years security engineering", "Penetration testing experience", "Cryptography knowledge", "Incident response expertise"],
    skills: ["Security", "Python", "Go", "Cryptography", "OWASP", "DevSecOps"],
    postedAt: "3 days ago",
  },
];

async function ensureJobsSeeded() {
  const existingCount = await db.select({ count: sql<string>`count(*)` }).from(jobs);
  if (Number(existingCount[0]!.count) === 0) {
    await db.insert(jobs).values(SEED_JOBS).onConflictDoNothing();
  }
}

router.get("/jobs/saved", async (req, res) => {
  try {
    const saved = await db.select().from(savedJobs).where(eq(savedJobs.userId, "default"));
    const savedJobIds = saved.map((s) => s.jobId);
    if (savedJobIds.length === 0) return res.json([]);

    const savedJobsList = await db.select().from(jobs).where(
      sql`${jobs.id} = ANY(${savedJobIds})`
    );
    res.json(savedJobsList.map((j) => ({ ...j, saved: true, matchScore: null })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to get saved jobs" });
  }
});

router.get("/jobs", async (req, res) => {
  try {
    await ensureJobsSeeded();
    const page = Number(req.query["page"] ?? 1);
    const limit = Number(req.query["limit"] ?? 20);
    const query = req.query["query"] as string | undefined;
    const location = req.query["location"] as string | undefined;
    const remote = req.query["remote"] === "true" ? true : undefined;
    const role = req.query["role"] as string | undefined;

    const offset = (page - 1) * limit;
    const conditions = [];
    if (query) conditions.push(like(jobs.title, `%${query}%`));
    if (location) conditions.push(like(jobs.location, `%${location}%`));
    if (remote !== undefined) conditions.push(eq(jobs.remote, remote));
    if (role) conditions.push(like(jobs.title, `%${role}%`));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const allJobs = await db.select().from(jobs).where(whereClause).limit(limit).offset(offset);
    const totalResult = await db.select({ count: sql<number>`count(*)` }).from(jobs).where(whereClause);
    const total = totalResult[0]!.count;

    const saved = await db.select().from(savedJobs).where(eq(savedJobs.userId, "default"));
    const savedJobIds = new Set(saved.map((s) => s.jobId));

    const jobsWithSaved = allJobs.map((j) => ({
      ...j,
      saved: savedJobIds.has(j.id),
      matchScore: null,
    }));

    res.json({
      jobs: jobsWithSaved,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to get jobs" });
  }
});

router.get("/jobs/:id", async (req, res) => {
  try {
    const job = await db.select().from(jobs).where(eq(jobs.id, req.params["id"]!)).limit(1);
    if (!job[0]) return res.status(404).json({ error: "Job not found" });

    const saved = await db.select().from(savedJobs).where(
      and(eq(savedJobs.jobId, req.params["id"]!), eq(savedJobs.userId, "default"))
    );

    res.json({ ...job[0], saved: saved.length > 0, matchScore: null });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to get job" });
  }
});

router.post("/jobs/:id/save", async (req, res) => {
  try {
    const { saved } = req.body as { saved: boolean };
    const jobId = req.params["id"]!;

    if (saved) {
      const saveId = `save-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      await db.insert(savedJobs).values({ id: saveId, jobId, userId: "default" }).onConflictDoNothing();
    } else {
      await db.delete(savedJobs).where(
        and(eq(savedJobs.jobId, jobId), eq(savedJobs.userId, "default"))
      );
    }

    res.json({ saved, jobId });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to update save status" });
  }
});

export default router;
