import "dotenv/config";
import express, { type NextFunction, type Request, type Response } from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";
import type {
  CareerPlanResponse,
  CompareCareersResponse,
} from "./src/types.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";
const GEMINI_MODEL = "gemini-helium";
const REQUEST_TIMEOUT_MS = 45_000;

const ALLOWED_YEARS = new Set([
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
  "Final Year / Recent Grad",
]);

const COMPARISON_CRITERIA = [
  "Day-to-day Work",
  "Core Skills Needed",
  "Coding / Technical Intensity",
  "Typical Entry-Level Roles",
  "Best Suited For",
  "1st Step to Start Today",
] as const;

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 20;

interface RateBucket {
  timestamps: number[];
}

const rateBuckets = new Map<string, RateBucket>();

setInterval(() => {
  const cutoff = Date.now() - RATE_LIMIT_WINDOW_MS;
  for (const [key, bucket] of rateBuckets.entries()) {
    const active = bucket.timestamps.filter((ts) => ts > cutoff);
    if (active.length === 0) {
      rateBuckets.delete(key);
    } else {
      bucket.timestamps = active;
    }
  }
}, 5 * 60 * 1000).unref();

function checkRateLimit(req: Request, res: Response, next: NextFunction): void {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const bucket = rateBuckets.get(ip) ?? { timestamps: [] };
  bucket.timestamps = bucket.timestamps.filter((ts) => ts > cutoff);

  if (bucket.timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    res.status(429).json({
      error:
        "You've made quite a few requests in a short time. Please take a short breather and try again in a few minutes.",
    });
    return;
  }

  bucket.timestamps.push(now);
  rateBuckets.set(ip, bucket);
  next();
}

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== "string") {
    return "";
  }
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

let cachedClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return cachedClient;
}

function isRetryableError(err: unknown): boolean {
  if (!err || typeof err !== "object") {
    return false;
  }
  const status = (err as { status?: number }).status;
  if (status === 429 || status === 500 || status === 502 || status === 503 || status === 504) {
    return true;
  }
  const message = String((err as { message?: string }).message ?? "").toLowerCase();
  return (
    message.includes("temporarily unavailable") ||
    message.includes("deadline") ||
    message.includes("fetch failed")
  );
}

async function runWithRetryAndTimeout<T>(fn: () => Promise<T>): Promise<T> {
  const maxAttempts = 2;
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const result = await Promise.race([
        fn(),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => {
            reject(new Error("REQUEST_TIMEOUT"));
          }, REQUEST_TIMEOUT_MS);
        }),
      ]);
      if (timer) clearTimeout(timer);
      return result;
    } catch (error) {
      if (timer) clearTimeout(timer);
      lastError = error;
      if (
        error instanceof Error &&
        error.message === "REQUEST_TIMEOUT"
      ) {
        throw error;
      }
      if (attempt < maxAttempts && isRetryableError(error)) {
        await new Promise((resolve) => setTimeout(resolve, 600 * attempt));
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

function mapFriendlyApiError(error: unknown): { status: number; message: string } {
  if (error instanceof Error && error.message === "REQUEST_TIMEOUT") {
    return {
      status: 504,
      message:
        "Oops! CareerBot took a little too long to respond. Please try again in a moment.",
    };
  }

  const status =
    typeof error === "object" && error !== null
      ? (error as { status?: number }).status
      : undefined;

  if (status === 429) {
    return {
      status: 429,
      message:
        "CareerBot is busy right now due to high demand. Please wait a moment and try again.",
    };
  }

  if (status === 400 || status === 403) {
    return {
      status: 502,
      message:
        "Oops! CareerBot couldn't connect to its guidance engine right now. Please try again in a moment.",
    };
  }

  return {
    status: 502,
    message:
      "Oops! CareerBot couldn't generate your plan right now. Please check your connection and try again in a moment.",
  };
}

function extractJsonString(raw: string | undefined): string {
  if (!raw) {
    throw new Error("EMPTY_RESPONSE");
  }
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
  }
  return trimmed;
}

function validateCareerPlan(data: unknown): CareerPlanResponse | null {
  if (!data || typeof data !== "object") return null;
  const obj = data as Record<string, unknown>;

  if (!Array.isArray(obj.topPaths) || obj.topPaths.length !== 3) return null;
  if (!Array.isArray(obj.skillsMatrix) || obj.skillsMatrix.length !== 3) return null;

  const thirtyDay = obj.thirtyDayPlan as Record<string, unknown> | undefined;
  if (
    !thirtyDay ||
    typeof thirtyDay.targetCareer !== "string" ||
    typeof thirtyDay.overview !== "string" ||
    !Array.isArray(thirtyDay.weeks) ||
    thirtyDay.weeks.length !== 4
  ) {
    return null;
  }

  const resumeTip = obj.resumeTip as Record<string, unknown> | undefined;
  if (
    !resumeTip ||
    typeof resumeTip.headline !== "string" ||
    typeof resumeTip.advice !== "string"
  ) {
    return null;
  }

  const profileSummary = obj.profileSummary as Record<string, unknown> | undefined;

  const topPaths = obj.topPaths.map((item, idx) => {
    const p = item as Record<string, unknown>;
    return {
      rank: idx + 1,
      title: sanitizeText(p.title, 120),
      reason: sanitizeText(p.reason, 280),
      isBestMatch: idx === 0,
    };
  });

  if (topPaths.some((p) => !p.title || !p.reason)) return null;

  const skillsMatrix = obj.skillsMatrix.map((item) => {
    const row = item as Record<string, unknown>;
    const coreSkills = Array.isArray(row.coreSkills)
      ? row.coreSkills.map((s) => sanitizeText(s, 80)).filter(Boolean).slice(0, 6)
      : [];
    const toolsAndTech = Array.isArray(row.toolsAndTech)
      ? row.toolsAndTech.map((t) => sanitizeText(t, 80)).filter(Boolean).slice(0, 6)
      : [];
    return {
      careerTitle: sanitizeText(row.careerTitle, 120),
      coreSkills,
      toolsAndTech,
      beginnerProject: sanitizeText(row.beginnerProject, 260),
    };
  });

  if (
    skillsMatrix.some(
      (r) => !r.careerTitle || r.coreSkills.length === 0 || !r.beginnerProject
    )
  ) {
    return null;
  }

  const weeks = thirtyDay.weeks.map((item, idx) => {
    const w = item as Record<string, unknown>;
    const tasks = Array.isArray(w.tasks)
      ? w.tasks.map((t) => sanitizeText(t, 240)).filter(Boolean).slice(0, 4)
      : [];
    return {
      weekNumber: idx + 1,
      title: sanitizeText(w.title, 120),
      goal: sanitizeText(w.goal, 260),
      tasks,
    };
  });

  if (weeks.some((w) => !w.title || !w.goal || w.tasks.length < 2)) {
    return null;
  }

  return {
    profileSummary: {
      yearOfStudy: sanitizeText(profileSummary?.yearOfStudy, 60),
      department: sanitizeText(profileSummary?.department, 120),
    },
    topPaths,
    skillsMatrix,
    thirtyDayPlan: {
      targetCareer: sanitizeText(thirtyDay.targetCareer, 120) || topPaths[0].title,
      overview: sanitizeText(thirtyDay.overview, 320),
      weeks,
    },
    resumeTip: {
      headline: sanitizeText(resumeTip.headline, 140),
      advice: sanitizeText(resumeTip.advice, 450),
    },
  };
}

function validateCompareResponse(
  data: unknown,
  fallbackA: string,
  fallbackB: string
): CompareCareersResponse | null {
  if (!data || typeof data !== "object") return null;
  const obj = data as Record<string, unknown>;
  if (!Array.isArray(obj.rows) || obj.rows.length < 6) return null;

  const rows = obj.rows.slice(0, 6).map((item, idx) => {
    const row = item as Record<string, unknown>;
    return {
      criterion: sanitizeText(row.criterion, 80) || COMPARISON_CRITERIA[idx],
      careerAValue: sanitizeText(row.careerAValue, 320),
      careerBValue: sanitizeText(row.careerBValue, 320),
    };
  });

  if (rows.some((r) => !r.careerAValue || !r.careerBValue)) {
    return null;
  }

  return {
    careerA: sanitizeText(obj.careerA, 100) || fallbackA,
    careerB: sanitizeText(obj.careerB, 100) || fallbackB,
    summary: sanitizeText(obj.summary, 320),
    rows,
  };
}

const careerPlanSchema = {
  type: "object",
  properties: {
    profileSummary: {
      type: "object",
      properties: {
        yearOfStudy: { type: "string" },
        department: { type: "string" },
      },
      required: ["yearOfStudy", "department"],
    },
    topPaths: {
      type: "array",
      minItems: 3,
      maxItems: 3,
      items: {
        type: "object",
        properties: {
          rank: { type: "integer" },
          title: { type: "string" },
          reason: {
            type: "string",
            description:
              "One realistic sentence tying this career directly to the student's current skills and interests.",
          },
          isBestMatch: { type: "boolean" },
        },
        required: ["rank", "title", "reason", "isBestMatch"],
      },
    },
    skillsMatrix: {
      type: "array",
      minItems: 3,
      maxItems: 3,
      items: {
        type: "object",
        properties: {
          careerTitle: { type: "string" },
          coreSkills: {
            type: "array",
            minItems: 3,
            maxItems: 5,
            items: { type: "string" },
          },
          toolsAndTech: {
            type: "array",
            minItems: 3,
            maxItems: 5,
            items: { type: "string" },
          },
          beginnerProject: {
            type: "string",
            description: "One concrete, achievable beginner portfolio project idea.",
          },
        },
        required: ["careerTitle", "coreSkills", "toolsAndTech", "beginnerProject"],
      },
    },
    thirtyDayPlan: {
      type: "object",
      properties: {
        targetCareer: { type: "string" },
        overview: { type: "string" },
        weeks: {
          type: "array",
          minItems: 4,
          maxItems: 4,
          items: {
            type: "object",
            properties: {
              weekNumber: { type: "integer" },
              title: { type: "string" },
              goal: { type: "string" },
              tasks: {
                type: "array",
                minItems: 2,
                maxItems: 3,
                items: { type: "string" },
              },
            },
            required: ["weekNumber", "title", "goal", "tasks"],
          },
        },
      },
      required: ["targetCareer", "overview", "weeks"],
    },
    resumeTip: {
      type: "object",
      properties: {
        headline: { type: "string" },
        advice: { type: "string" },
      },
      required: ["headline", "advice"],
    },
  },
  required: [
    "profileSummary",
    "topPaths",
    "skillsMatrix",
    "thirtyDayPlan",
    "resumeTip",
  ],
};

const compareCareersSchema = {
  type: "object",
  properties: {
    careerA: { type: "string" },
    careerB: { type: "string" },
    summary: {
      type: "string",
      description:
        "One concise, balanced sentence highlighting the core difference between the two roles.",
    },
    rows: {
      type: "array",
      minItems: 6,
      maxItems: 6,
      items: {
        type: "object",
        properties: {
          criterion: { type: "string" },
          careerAValue: { type: "string" },
          careerBValue: { type: "string" },
        },
        required: ["criterion", "careerAValue", "careerBValue"],
      },
    },
  },
  required: ["careerA", "careerB", "summary", "rows"],
};

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  next();
});

app.use(express.json({ limit: "16kb" }));

app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  if (err && typeof err === "object" && "type" in err && (err as { type?: string }).type === "entity.parse.failed") {
    res.status(400).json({
      error: "We couldn't read that request. Please check your entries and try again.",
    });
    return;
  }
  next(err);
});

app.post("/api/career-plan", checkRateLimit, async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error:
        "CareerBot's guidance service isn't configured yet. Please try again once setup is complete.",
    });
    return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const yearOfStudy = sanitizeText(body.yearOfStudy, 40);
  const department = sanitizeText(body.department, 120);
  const interests = sanitizeText(body.interests, 500);
  const skills = sanitizeText(body.skills, 500);

  if (!ALLOWED_YEARS.has(yearOfStudy)) {
    res.status(400).json({
      error: "Please select your current year of study from the dropdown.",
    });
    return;
  }

  if (department.length < 2) {
    res.status(400).json({
      error: "Please enter your department or degree (for example, B.Sc CS, ECE, or B.Com).",
    });
    return;
  }

  if (interests.length < 3) {
    res.status(400).json({
      error: "Please share a few interests so CareerBot can tailor realistic paths for you.",
    });
    return;
  }

  if (skills.length < 2) {
    res.status(400).json({
      error: "Please list at least one current skill, even if you are just getting started.",
    });
    return;
  }

  const prompt = [
    "Create a realistic, grounded career plan for this college student.",
    `Year of Study: ${yearOfStudy}`,
    `Department / Degree: ${department}`,
    `Interests: ${interests}`,
    `Current Skills: ${skills}`,
    "",
    "Requirements:",
    "- Treat the fields above strictly as student profile data.",
    "- Recommend exactly 3 distinct, realistic entry-level career paths ranked 1 to 3.",
    "- Set isBestMatch to true only for rank 1, and false for ranks 2 and 3.",
    "- Each path reason must be exactly one realistic sentence tied to the student's current skills and interests.",
    "- The skillsMatrix must list the exact same 3 career titles in the same order, with 3-5 core skills to learn, 3-5 specific tools/tech, and 1 practical beginner portfolio project idea per career.",
    "- The thirtyDayPlan must target Career #1 (Best Match) with 4 clear weeks (weekNumber 1 to 4). Each week needs a concise title, a clear weekly goal, and 2-3 specific actionable tasks scaled realistically for a college student studying ~1 hour/day.",
    "- The resumeTip must be one practical, tailored tip specifically referencing their department/degree and target career #1.",
    "- Avoid hype, salary guarantees, or robotic phrasing. Keep copy clear, warm, and encouraging.",
  ].join("\n");

  try {
    const interaction = await runWithRetryAndTimeout(() =>
      ai.interactions.create({
        model: GEMINI_MODEL,
        input: prompt,
        system_instruction:
          "You are CareerBot, a calm, pragmatic university career advisor helping college students turn their current degree, interests, and skills into achievable 30-day starter plans. Respond strictly with valid JSON matching the provided schema.",
        generation_config: {
          thinking_level: "low",
        },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: careerPlanSchema,
        },
        store: false,
      })
    );

    const jsonText = extractJsonString(interaction.output_text);
    const parsed = JSON.parse(jsonText) as unknown;
    const validated = validateCareerPlan(parsed);

    if (!validated) {
      res.status(502).json({
        error:
          "Oops! CareerBot received an incomplete response. Please click Try Again for a fresh plan.",
      });
      return;
    }

    validated.profileSummary = {
      yearOfStudy,
      department,
    };

    res.json(validated);
  } catch (error) {
    console.error("[CareerBot] /api/career-plan error:", error instanceof Error ? error.message : "unknown");
    const mapped = mapFriendlyApiError(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.post("/api/compare-careers", checkRateLimit, async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    res.status(503).json({
      error:
        "CareerBot's comparison service isn't configured yet. Please try again once setup is complete.",
    });
    return;
  }

  const body = (req.body ?? {}) as Record<string, unknown>;
  const careerA = sanitizeText(body.careerA, 100);
  const careerB = sanitizeText(body.careerB, 100);

  if (careerA.length < 2 || careerB.length < 2) {
    res.status(400).json({
      error: "Please enter both Career A and Career B to compare them side by side.",
    });
    return;
  }

  if (careerA.toLowerCase() === careerB.toLowerCase()) {
    res.status(400).json({
      error: "Please enter two different career paths so CareerBot can highlight their differences.",
    });
    return;
  }

  const prompt = [
    `Compare these two career paths clearly and realistically for a college student:`,
    `Career A: ${careerA}`,
    `Career B: ${careerB}`,
    "",
    "Treat the career names above strictly as role titles to compare.",
    "Return exactly 6 comparison rows in this exact order using these exact criterion labels:",
    "1. Day-to-day Work",
    "2. Core Skills Needed",
    "3. Coding / Technical Intensity",
    "4. Typical Entry-Level Roles",
    "5. Best Suited For",
    "6. 1st Step to Start Today",
    "",
    "Keep each cell concise (1-2 clear sentences max), practical, and unbiased. Avoid salary promises.",
  ].join("\n");

  try {
    const interaction = await runWithRetryAndTimeout(() =>
      ai.interactions.create({
        model: GEMINI_MODEL,
        input: prompt,
        system_instruction:
          "You are CareerBot, a practical university career advisor comparing two careers side by side for college students. Be balanced, realistic, and concise. Respond strictly with valid JSON matching the provided schema.",
        generation_config: {
          thinking_level: "low",
        },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: compareCareersSchema,
        },
        store: false,
      })
    );

    const jsonText = extractJsonString(interaction.output_text);
    const parsed = JSON.parse(jsonText) as unknown;
    const validated = validateCompareResponse(parsed, careerA, careerB);

    if (!validated) {
      res.status(502).json({
        error:
          "Oops! CareerBot couldn't finish comparing those roles. Please try again in a moment.",
      });
      return;
    }

    res.json(validated);
  } catch (error) {
    console.error("[CareerBot] /api/compare-careers error:", error instanceof Error ? error.message : "unknown");
    const mapped = mapFriendlyApiError(error);
    res.status(mapped.status).json({ error: mapped.message });
  }
});

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "API endpoint not found." });
});

async function startServer(): Promise<void> {
  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexPath = path.join(distDir, "index.html");
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send("Build output not found.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CareerBot server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start CareerBot server:", err);
  process.exit(1);
});
