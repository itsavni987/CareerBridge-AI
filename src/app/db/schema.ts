import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  pgEnum,
  boolean,
  integer,
  date,
  jsonb,
  decimal,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

// ENUMS
export const userRoleEnum = pgEnum("user_role", ["candidate", "recruiter", "admin"]);
export const jobStatusEnum = pgEnum("job_status", ["draft", "published", "closed"]);
export const applicationStatusEnum = pgEnum("application_status", ["applied", "reviewing", "shortlisted", "interview", "rejected", "hired"]);
export const interviewStatusEnum = pgEnum("interview_status", ["pending", "in_progress", "completed"]);
export const fileStatusEnum = pgEnum("file_status", ["pending", "uploaded", "failed"]);

// 1. USERS
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  role: userRoleEnum("role").notNull().default("candidate"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 2. CANDIDATE PROFILES
export const candidateProfiles = pgTable("candidate_profiles", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  headline: varchar("headline", { length: 180 }),
  phone: varchar("phone", { length: 30 }),
  location: varchar("location", { length: 150 }),
  bio: text("bio"),
  skills: jsonb("skills").$type<string[]>(),
  education: jsonb("education"),
  experience: jsonb("experience"),
  projects: jsonb("projects"),
  portfolioUrl: varchar("portfolio_url", { length: 500 }),  githubUrl: varchar("github_url", { length: 500 }),
  linkedinUrl: varchar("linkedin_url", { length: 500 }),
  isOpenToWork: boolean("is_open_to_work").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 3. COMPANIES
export const companies = pgTable("companies", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 180 }).notNull(),
  slug: varchar("slug", { length: 200 }).notNull().unique(),
  description: text("description"),
  website: varchar("website", { length: 500 }),
  industry: varchar("industry", { length: 120 }),
  size: varchar("size", { length: 60 }),
  location: varchar("location", { length: 180 }),
  logoUrl: varchar("logo_url", { length: 500 }),
  verified: boolean("verified").default(false).notNull(),  companySize: varchar("company_size", { length: 60 }),
  headquarters: varchar("headquarters", { length: 180 }),
  isVerified: boolean("is_verified").default(false).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 4. RECRUITER PROFILES
export const recruiterProfiles = pgTable("recruiter_profiles", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  companyId: uuid("company_id").references(() => companies.id, { onDelete: "set null" }),
  designation: varchar("designation", { length: 120 }),
  phone: varchar("phone", { length: 30 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 5. JOBS
export const jobs = pgTable("jobs", {
  id: uuid("id").defaultRandom().primaryKey(),
  companyId: uuid("company_id").notNull().references(() => companies.id),
  createdBy: uuid("created_by").notNull().references(() => users.id),
  title: varchar("title", { length: 180 }).notNull(),
  description: text("description").notNull(),
  location: varchar("location", { length: 180 }),
  jobType: varchar("job_type", { length: 60 }),
  experienceLevel: varchar("experience_level", { length: 60 }),
  salaryMin: integer("salary_min"),
  salaryMax: integer("salary_max"),
  status: jobStatusEnum("status").default("draft").notNull(),
  applicationDeadline: date("application_deadline"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 6. SKILLS
export const skills = pgTable("skills", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  category: varchar("category", { length: 80 }),
});

// 7. JOB SKILLS
export const jobSkills = pgTable("job_skills", {
  id: uuid("id").defaultRandom().primaryKey(),
  jobId: uuid("job_id").notNull().references(() => jobs.id, { onDelete: "cascade" }),
  skillId: uuid("skill_id").notNull().references(() => skills.id, { onDelete: "cascade" }),
}, (table) => [
  uniqueIndex("job_skill_unique").on(table.jobId, table.skillId),
]);

// 8. SAVED JOBS
export const savedJobs = pgTable("saved_jobs", {
  id: uuid("id").defaultRandom().primaryKey(),
  candidateId: uuid("candidate_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  jobId: uuid("job_id").notNull().references(() => jobs.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("saved_job_unique").on(table.candidateId, table.jobId),
]);

// 9. JOB ALERTS
export const jobAlerts = pgTable("job_alerts", {
  id: uuid("id").defaultRandom().primaryKey(),
  candidateId: uuid("candidate_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  keywords: varchar("keywords", { length: 300 }),
  location: varchar("location", { length: 180 }),
  frequency: varchar("frequency", { length: 30 }).default("daily"),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 10. FILE ASSETS
export const fileAssets = pgTable("file_assets", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: uuid("owner_id").notNull().references(() => users.id),
  fileName: varchar("file_name", { length: 255 }).notNull(),
  fileUrl: text("file_url").notNull(),
  mimeType: varchar("mime_type", { length: 120 }),
  fileSize: integer("file_size"),
  status: fileStatusEnum("status").default("pending").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 11. RESUMES
export const resumes = pgTable("resumes", {
  id: uuid("id").defaultRandom().primaryKey(),
  candidateId: uuid("candidate_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  fileAssetId: uuid("file_asset_id").references(() => fileAssets.id),
  title: varchar("title", { length: 180 }),
  isPrimary: boolean("is_primary").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 12. RESUME VERSIONS
export const resumeVersions = pgTable("resume_versions", {
  id: uuid("id").defaultRandom().primaryKey(),
  resumeId: uuid("resume_id").notNull().references(() => resumes.id, { onDelete: "cascade" }),
  versionNumber: integer("version_number").notNull(),
  extractedText: text("extracted_text"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("resume_version_unique").on(table.resumeId, table.versionNumber),
]);

// 13. RESUME CHUNKS
export const resumeChunks = pgTable("resume_chunks", {
  id: uuid("id").defaultRandom().primaryKey(),
  resumeVersionId: uuid("resume_version_id").notNull().references(() => resumeVersions.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  embedding: jsonb("embedding"),
  chunkIndex: integer("chunk_index").notNull(),
});

// 14. APPLICATIONS
export const applications = pgTable("applications", {
  id: uuid("id").defaultRandom().primaryKey(),
  jobId: uuid("job_id").notNull().references(() => jobs.id),
  candidateId: uuid("candidate_id").notNull().references(() => users.id),
  resumeId: uuid("resume_id").references(() => resumes.id),
  status: applicationStatusEnum("status").default("applied").notNull(),
  coverLetter: text("cover_letter"),
  appliedAt: timestamp("applied_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("application_candidate_job_unique").on(table.jobId, table.candidateId),
]);

// 15. APPLICATION EVENTS
export const applicationEvents = pgTable("application_events", {
  id: uuid("id").defaultRandom().primaryKey(),
  applicationId: uuid("application_id").notNull().references(() => applications.id, { onDelete: "cascade" }),
  changedBy: uuid("changed_by").references(() => users.id),
  oldStatus: varchar("old_status", { length: 40 }),
  newStatus: varchar("new_status", { length: 40 }).notNull(),
  note: text("note"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 16. RECRUITER NOTES
export const recruiterNotes = pgTable("recruiter_notes", {
  id: uuid("id").defaultRandom().primaryKey(),
  applicationId: uuid("application_id").notNull().references(() => applications.id, { onDelete: "cascade" }),
  recruiterId: uuid("recruiter_id").notNull().references(() => users.id),
  note: text("note").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 17. AI ANALYSES
export const aiAnalyses = pgTable("ai_analyses", {
  id: uuid("id").defaultRandom().primaryKey(),
  candidateId: uuid("candidate_id").notNull().references(() => users.id),
  resumeId: uuid("resume_id").references(() => resumes.id),
  analysisType: varchar("analysis_type", { length: 80 }).notNull(),
  result: jsonb("result").notNull(),
  provider: varchar("provider", { length: 80 }),
  model: varchar("model", { length: 120 }),
  promptVersion: varchar("prompt_version", { length: 40 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 18. JOB MATCHES
export const jobMatches = pgTable("job_matches", {
  id: uuid("id").defaultRandom().primaryKey(),
  candidateId: uuid("candidate_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  jobId: uuid("job_id").notNull().references(() => jobs.id, { onDelete: "cascade" }),
  score: decimal("score", { precision: 5, scale: 2 }),
  explanation: jsonb("explanation"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("candidate_job_match_unique").on(table.candidateId, table.jobId),
]);

// 19. SKILL GAP ANALYSES
export const skillGapAnalyses = pgTable("skill_gap_analyses", {
  id: uuid("id").defaultRandom().primaryKey(),
  candidateId: uuid("candidate_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  jobId: uuid("job_id").references(() => jobs.id),
  currentSkills: jsonb("current_skills"),
  missingSkills: jsonb("missing_skills"),
  recommendations: jsonb("recommendations"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 20. INTERVIEW SESSIONS
export const interviewSessions = pgTable("interview_sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  candidateId: uuid("candidate_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  jobId: uuid("job_id").references(() => jobs.id),
  title: varchar("title", { length: 180 }),
  status: interviewStatusEnum("status").default("pending").notNull(),
  feedback: jsonb("feedback"),
  score: decimal("score", { precision: 5, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

// 21. INTERVIEW QUESTIONS
export const interviewQuestions = pgTable("interview_questions", {
  id: uuid("id").defaultRandom().primaryKey(),
  sessionId: uuid("session_id").notNull().references(() => interviewSessions.id, { onDelete: "cascade" }),
  question: text("question").notNull(),
  category: varchar("category", { length: 80 }),
  questionOrder: integer("question_order").notNull(),
});

// 22. INTERVIEW ANSWERS
export const interviewAnswers = pgTable("interview_answers", {
  id: uuid("id").defaultRandom().primaryKey(),
  questionId: uuid("question_id").notNull().references(() => interviewQuestions.id, { onDelete: "cascade" }),
  answer: text("answer"),
  feedback: jsonb("feedback"),
  score: decimal("score", { precision: 5, scale: 2 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 23. CONVERSATIONS
export const conversations = pgTable("conversations", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 180 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 24. MESSAGES
export const messages = pgTable("messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  conversationId: uuid("conversation_id").notNull().references(() => conversations.id, { onDelete: "cascade" }),
  role: varchar("role", { length: 30 }).notNull(),
  content: text("content").notNull(),
  sources: jsonb("sources"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 25. NOTIFICATIONS
export const notifications = pgTable("notifications", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 180 }).notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false).notNull(),
  link: varchar("link", { length: 500 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 26. COMPANY MEMBERS
export const companyMembers = pgTable("company_members", {
  id: uuid("id").defaultRandom().primaryKey(),
  companyId: uuid("company_id").notNull().references(() => companies.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  memberRole: varchar("member_role", { length: 60 }).default("recruiter").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("company_member_unique").on(table.companyId, table.userId),
]);

// 27. AUDIT LOGS
export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id),
  action: varchar("action", { length: 120 }).notNull(),
  entityType: varchar("entity_type", { length: 100 }),
  entityId: varchar("entity_id", { length: 100 }),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 28. AUTH SESSIONS
export const authSessions = pgTable("auth_sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  tokenHash: varchar("token_hash", { length: 255 }).notNull().unique(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 29. AI USAGE LOGS
export const aiUsageLogs = pgTable("ai_usage_logs", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id),
  provider: varchar("provider", { length: 80 }),
  model: varchar("model", { length: 120 }),
  inputTokens: integer("input_tokens").default(0),
  outputTokens: integer("output_tokens").default(0),
  estimatedCost: decimal("estimated_cost", { precision: 12, scale: 6 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
