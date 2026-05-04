import { Router } from "express";
import { db } from "@workspace/db";
import { jobs, savedJobs } from "@workspace/db";
import { eq, like, and, sql, or } from "drizzle-orm";

const router = Router();

// ---------- helpers ----------

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&#\d+;/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function mapJobType(type: string): string {
  const map: Record<string, string> = {
    full_time: "full-time",
    fulltime: "full-time",
    part_time: "part-time",
    parttime: "part-time",
    contract: "contract",
    freelance: "contract",
    internship: "internship",
  };
  return map[type.toLowerCase().replace(/[\s-]/g, "_")] ?? "full-time";
}

function timeAgo(dateStr: string): string {
  try {
    const diff = Date.now() - new Date(dateStr).getTime();
    const days = Math.floor(diff / 864e5);
    if (days === 0) return "today";
    if (days === 1) return "1 day ago";
    if (days < 7) return `${days} days ago`;
    if (days < 14) return "1 week ago";
    if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
    return `${Math.floor(days / 30)} months ago`;
  } catch {
    return "recently";
  }
}

// ---------- Remotive API fetch ----------

interface RemotiveJob {
  id: number;
  url: string;
  title: string;
  company_name: string;
  company_logo_url: string | null;
  tags: string[];
  job_type: string;
  candidate_required_location: string;
  salary: string;
  description: string;
  publication_date: string;
}

async function fetchRemotiveJobs(
  search?: string,
  limit = 20
): Promise<typeof jobs.$inferInsert[]> {
  const url = new URL("https://remotive.com/api/remote-jobs");
  if (search) url.searchParams.set("search", search);
  url.searchParams.set("limit", String(Math.min(limit, 50)));

  const res = await fetch(url.toString(), {
    headers: { "User-Agent": "JobPilot/1.0" },
    signal: AbortSignal.timeout(8000),
  });

  if (!res.ok) throw new Error(`Remotive API error: ${res.status}`);
  const data = (await res.json()) as { jobs: RemotiveJob[] };

  return data.jobs.map((j) => {
    const desc = stripHtml(j.description);
    const skills = j.tags.slice(0, 8).map((t) => t.trim()).filter(Boolean);
    return {
      id: `remotive-${j.id}`,
      externalId: String(j.id),
      sourceApi: "remotive",
      title: j.title,
      company: j.company_name,
      companyLogo: j.company_logo_url ?? null,
      location: j.candidate_required_location || "Worldwide",
      salary: j.salary?.trim() || null,
      type: mapJobType(j.job_type),
      remote: true,
      description: desc.substring(0, 2000),
      requirements: [],
      skills,
      postedAt: timeAgo(j.publication_date),
      applyUrl: j.url,
    };
  });
}

async function upsertRemotiveJobs(
  remotiveJobs: typeof jobs.$inferInsert[]
): Promise<void> {
  if (!remotiveJobs.length) return;
  await db
    .insert(jobs)
    .values(remotiveJobs)
    .onConflictDoUpdate({
      target: jobs.id,
      set: {
        title: sql`EXCLUDED.title`,
        company: sql`EXCLUDED.company`,
        companyLogo: sql`EXCLUDED.company_logo`,
        description: sql`EXCLUDED.description`,
        skills: sql`EXCLUDED.skills`,
        postedAt: sql`EXCLUDED.posted_at`,
        salary: sql`EXCLUDED.salary`,
        applyUrl: sql`EXCLUDED.apply_url`,
      },
    });
}

// ---------- Seed jobs (kept as fallback for non-remote roles) ----------

const SEED_JOBS: typeof jobs.$inferInsert[] = [
  {
    id: "job-1",
    title: "Senior Frontend Engineer",
    company: "Stripe",
    companyLogo: null,
    location: "San Francisco, CA",
    salary: "$180K – $240K",
    type: "full-time",
    remote: true,
    description:
      "Join Stripe's infrastructure team to build the financial tools of the future. You'll work on high-traffic React applications serving millions of developers worldwide. We're looking for engineers who love clean code, performance optimization, and great user experiences.",
    requirements: [
      "5+ years of React experience",
      "TypeScript proficiency",
      "Experience with large-scale web applications",
      "Strong CS fundamentals",
    ],
    skills: ["React", "TypeScript", "GraphQL", "Node.js", "CSS-in-JS"],
    postedAt: "2 days ago",
    applyUrl: "https://stripe.com/jobs",
    sourceApi: "seed",
  },
  {
    id: "job-2",
    title: "ML Engineer",
    company: "OpenAI",
    companyLogo: null,
    location: "San Francisco, CA",
    salary: "$250K – $350K",
    type: "full-time",
    remote: false,
    description:
      "Work on cutting-edge AI research and systems at OpenAI. You'll build and optimize ML infrastructure, train large language models, and help deploy AI systems that are reshaping the world.",
    requirements: [
      "PhD or equivalent in ML/CS",
      "3+ years ML experience",
      "Proficiency in Python and PyTorch",
    ],
    skills: ["Python", "PyTorch", "CUDA", "Distributed Systems", "LLMs"],
    postedAt: "1 day ago",
    applyUrl: "https://openai.com/careers",
    sourceApi: "seed",
  },
  {
    id: "job-3",
    title: "Product Designer",
    company: "Figma",
    companyLogo: null,
    location: "New York, NY",
    salary: "$160K – $200K",
    type: "full-time",
    remote: true,
    description:
      "Design the future of collaborative design tools at Figma. Own end-to-end design for core product features, working with engineers and PMs to create experiences loved by millions of designers worldwide.",
    requirements: [
      "4+ years product design experience",
      "Expertise in Figma",
      "Strong portfolio of shipped products",
    ],
    skills: ["Figma", "Prototyping", "User Research", "Design Systems"],
    postedAt: "3 days ago",
    applyUrl: "https://www.figma.com/careers/",
    sourceApi: "seed",
  },
  {
    id: "job-4",
    title: "Backend Engineer",
    company: "Vercel",
    companyLogo: null,
    location: "Remote",
    salary: "$160K – $210K",
    type: "full-time",
    remote: true,
    description:
      "Build the infrastructure powering the modern web at Vercel. Work on serverless compute, edge networking, and developer tooling used by millions of developers to deploy their applications globally.",
    requirements: [
      "4+ years backend experience",
      "Go or Rust proficiency",
      "Cloud infrastructure expertise",
    ],
    skills: ["Go", "TypeScript", "Docker", "Kubernetes", "AWS"],
    postedAt: "5 days ago",
    applyUrl: "https://vercel.com/careers",
    sourceApi: "seed",
  },
  {
    id: "job-5",
    title: "Full Stack Engineer",
    company: "Notion",
    companyLogo: null,
    location: "San Francisco, CA",
    salary: "$155K – $200K",
    type: "full-time",
    remote: true,
    description:
      "Build the connected workspace of the future at Notion. Work across the stack on features used by 35M+ users to write, plan, and collaborate.",
    requirements: [
      "3+ years full stack experience",
      "React and Node.js expertise",
    ],
    skills: ["React", "TypeScript", "Node.js", "PostgreSQL"],
    postedAt: "2 days ago",
    applyUrl: "https://www.notion.com/careers",
    sourceApi: "seed",
  },
];

async function ensureSeedJobs() {
  await db.insert(jobs).values(SEED_JOBS).onConflictDoNothing();
}

// ---------- Route: GET /jobs/saved ----------

router.get("/jobs/saved", async (req, res) => {
  try {
    const saved = await db
      .select()
      .from(savedJobs)
      .where(eq(savedJobs.userId, "default"));
    if (!saved.length) return res.json([]);

    const ids = saved.map((s) => s.jobId);
    const savedList = await db
      .select()
      .from(jobs)
      .where(sql`${jobs.id} = ANY(${ids})`);

    res.json(
      savedList.map((j) => ({
        ...j,
        saved: true,
        matchScore: null,
        easyApply: !j.applyUrl,
      }))
    );
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to get saved jobs" });
  }
});

// ---------- Route: GET /jobs ----------

router.get("/jobs", async (req, res) => {
  try {
    await ensureSeedJobs();

    const page = Number(req.query["page"] ?? 1);
    const limit = Number(req.query["limit"] ?? 20);
    const query = req.query["query"] as string | undefined;
    const location = req.query["location"] as string | undefined;
    const remoteFilter = req.query["remote"] === "true" ? true : undefined;
    const role = req.query["role"] as string | undefined;
    const searchTerm = query || role;

    // Fetch from Remotive API if there's a search term or browsing
    if (searchTerm || !query) {
      try {
        const remotiveJobs = await fetchRemotiveJobs(
          searchTerm,
          Math.min(limit * 2, 40)
        );
        if (remotiveJobs.length > 0) {
          await upsertRemotiveJobs(remotiveJobs);
        }
      } catch (apiErr) {
        req.log.warn({ err: apiErr }, "Remotive API unavailable, using cache");
      }
    }

    const conditions = [];
    if (query) {
      conditions.push(
        or(
          sql`lower(${jobs.title}) like lower(${"%" + query + "%"})`,
          sql`lower(${jobs.company}) like lower(${"%" + query + "%"})`,
          sql`lower(array_to_string(${jobs.skills}, ',')) like lower(${"%" + query + "%"})`
        )!
      );
    }
    if (location)
      conditions.push(sql`lower(${jobs.location}) like lower(${"%" + location + "%"})`);
    if (remoteFilter !== undefined)
      conditions.push(eq(jobs.remote, remoteFilter));
    if (role)
      conditions.push(sql`lower(${jobs.title}) like lower(${"%" + role + "%"})`);

    const whereClause = conditions.length ? and(...conditions) : undefined;
    const offset = (page - 1) * limit;

    const allJobs = await db
      .select()
      .from(jobs)
      .where(whereClause)
      .orderBy(sql`${jobs.createdAt} DESC`)
      .limit(limit)
      .offset(offset);

    const totalResult = await db
      .select({ count: sql<string>`count(*)` })
      .from(jobs)
      .where(whereClause);
    const total = Number(totalResult[0]!.count);

    const saved = await db
      .select()
      .from(savedJobs)
      .where(eq(savedJobs.userId, "default"));
    const savedIds = new Set(saved.map((s) => s.jobId));

    res.json({
      jobs: allJobs.map((j) => ({
        ...j,
        saved: savedIds.has(j.id),
        matchScore: null,
        easyApply: !j.applyUrl,
      })),
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to get jobs" });
  }
});

// ---------- Route: GET /jobs/:id ----------

router.get("/jobs/:id", async (req, res) => {
  try {
    const job = await db
      .select()
      .from(jobs)
      .where(eq(jobs.id, req.params["id"]!))
      .limit(1);
    if (!job[0]) return res.status(404).json({ error: "Job not found" });

    const saved = await db
      .select()
      .from(savedJobs)
      .where(
        and(
          eq(savedJobs.jobId, req.params["id"]!),
          eq(savedJobs.userId, "default")
        )
      );

    res.json({
      ...job[0],
      saved: saved.length > 0,
      matchScore: null,
      easyApply: !job[0].applyUrl,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Failed to get job" });
  }
});

// ---------- Route: POST /jobs/:id/save ----------

router.post("/jobs/:id/save", async (req, res) => {
  try {
    const { saved } = req.body as { saved: boolean };
    const jobId = req.params["id"]!;

    if (saved) {
      const saveId = `save-${Date.now()}-${Math.random()
        .toString(36)
        .substr(2, 9)}`;
      await db
        .insert(savedJobs)
        .values({ id: saveId, jobId, userId: "default" })
        .onConflictDoNothing();
    } else {
      await db
        .delete(savedJobs)
        .where(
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
