import { FORMATS, planPreview, type PreviewGoal, type Institution, type Format } from "./preview-plan.ts";
export type Query = Record<string, string | string[] | undefined>;
export type PreviewEnv = { ALMANAC_PLATFORM_PREVIEW?: string; CONTEXT?: string; NODE_ENV?: string };
/** Fail closed on production, missing context, and unknown hosting environments. */
export function previewEnabled(env: PreviewEnv): boolean {
  if (env.ALMANAC_PLATFORM_PREVIEW !== "1" || env.CONTEXT === "production") return false;
  return env.CONTEXT === "deploy-preview" || env.CONTEXT === "branch-deploy" ||
    (env.NODE_ENV === "development" && !env.CONTEXT);
}
const scalar = (q: Query, key: string) => typeof q[key] === "string" ? q[key] : undefined;
const integer = (value: string | undefined) => value && /^[0-9]{1,3}$/.test(value) ? Number(value) : NaN;
const keys = new Set(["review","institution","subject","level","assessment","course","days","minutes","format","sku"]);
export type Candidate = Readonly<{ institutionId: string; courseCode: string; subject: string; level: string; mappingStatus: string }>;
export function reviewInput(q: Query, institutions: readonly Institution[], candidates: readonly Candidate[]) {
  if (!Object.hasOwn(q,"review")) return { state:"start" } as const;
  if (scalar(q,"review") !== "1" || Object.keys(q).some(k => !keys.has(k))) return { state:"invalid" } as const;
  const rawFormats = q.format;
  const selected = typeof rawFormats === "string" ? [rawFormats] : Array.isArray(rawFormats) ? rawFormats : [];
  if (!selected.every(x => (FORMATS as readonly string[]).includes(x))) return { state:"invalid" } as const;
  const course = scalar(q,"course");
  const goal = {
    institutionId: scalar(q,"institution"), subject: scalar(q,"subject"), level: scalar(q,"level"),
    assessment: scalar(q,"assessment"), courseCode: course === "" ? "unspecified" : course,
    daysUntilExam: integer(scalar(q,"days")), minutesPerDay: integer(scalar(q,"minutes")),
    formats: selected as Format[], sku: scalar(q,"sku"),
  } as PreviewGoal;
  if (goal.courseCode !== "unspecified" && !candidates.some(c => c.mappingStatus === "candidate" && c.institutionId === goal.institutionId && c.courseCode === goal.courseCode && c.subject === goal.subject && c.level === goal.level)) return {state:"invalid"} as const;
  // Research registry contains NO approved exam scopes or assets. Never accept
  // approval, price, scope or entitlement records from URL/client parameters.
  const result = planPreview(goal, institutions, [], []);
  return result.ok ? {state:"review",goal,result} as const : {state:"invalid"} as const;
}
