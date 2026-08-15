import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_URL: z.string().default("http://localhost:3000"),
  APP_NAME: z.string().default("LAWLAB"),
  AUTH_SECRET: z.string().min(16).optional(),
  AUTH_URL: z.string().optional(),
  AUTH_GOOGLE_ID: z.string().optional(),
  AUTH_GOOGLE_SECRET: z.string().optional(),
  DATABASE_URL: z.string().default("file:./prisma/dev.db"),
  AI_PROVIDER: z.string().default("auto"),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_FAST_MODEL: z.string().default("gpt-4o-mini"),
  OPENAI_REASONING_MODEL: z.string().default("gpt-4o"),
  ANTHROPIC_API_KEY: z.string().optional(),
  EMBEDDING_MODEL: z.string().default("text-embedding-3-small"),
  S3_ENDPOINT: z.string().optional(),
  S3_REGION: z.string().default("auto"),
  S3_BUCKET: z.string().optional(),
  S3_ACCESS_KEY: z.string().optional(),
  S3_SECRET_KEY: z.string().optional(),
  FILE_SIGNING_SECRET: z.string().optional(),
  REDIS_URL: z.string().optional(),
  ANALYTICS_SINK: z.enum(["console", "noop"]).default("console"),
});

export type AppEnv = z.infer<typeof envSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): AppEnv {
  return envSchema.parse(source);
}

export const ROLES = [
  "superadmin",
  "institution_admin",
  "lecturer",
  "student",
  "clinic_staff",
  "supervisor",
  "practitioner",
] as const;

export type RoleKey = (typeof ROLES)[number];

export const PERMISSIONS = [
  "research.read",
  "research.write",
  "case.read",
  "case.attempt",
  "drafting.read",
  "drafting.write",
  "learn.read",
  "learn.manage",
  "clinic.submit",
  "clinic.manage",
  "clinic.supervise",
  "source.manage",
  "user.manage",
  "ai.use",
  "ai.usage.read",
  "admin.access",
  "lecturer.access",
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number];

export const ROLE_PERMISSIONS: Record<RoleKey, PermissionKey[]> = {
  superadmin: [...PERMISSIONS],
  institution_admin: [
    "research.read",
    "research.write",
    "case.read",
    "drafting.read",
    "learn.read",
    "learn.manage",
    "clinic.manage",
    "source.manage",
    "user.manage",
    "ai.use",
    "ai.usage.read",
    "admin.access",
    "lecturer.access",
  ],
  lecturer: [
    "research.read",
    "research.write",
    "case.read",
    "drafting.read",
    "learn.read",
    "learn.manage",
    "clinic.supervise",
    "ai.use",
    "ai.usage.read",
    "lecturer.access",
  ],
  student: [
    "research.read",
    "research.write",
    "case.read",
    "case.attempt",
    "drafting.read",
    "drafting.write",
    "learn.read",
    "clinic.submit",
    "ai.use",
  ],
  clinic_staff: ["clinic.manage", "clinic.submit", "research.read", "ai.use"],
  supervisor: ["clinic.supervise", "clinic.manage", "research.read", "ai.use", "lecturer.access"],
  practitioner: ["clinic.supervise", "research.read", "drafting.read", "ai.use"],
};

export const CASE_CATEGORIES = [
  "Perdata",
  "Pidana",
  "Bisnis",
  "Ketenagakerjaan",
  "Agraria",
  "Tata Negara",
  "Administrasi Negara",
  "Perlindungan Konsumen",
  "Cyber Law",
] as const;

export const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"] as const;

export const CLINIC_STATUSES = [
  "submitted",
  "screening",
  "accepted",
  "assigned",
  "student_analysis",
  "supervisor_review",
  "consultation",
  "recommendation",
  "closed",
] as const;

export const RESEARCH_MODES = [
  "quick",
  "deep",
  "regulation",
  "decision",
  "academic",
] as const;
