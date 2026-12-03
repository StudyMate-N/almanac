/** Platform-first preview contract. No I/O, payment, entitlements or public claims.
 * The caller must supply server-owned, verified registry and resource records.
 * This planner is deliberately separate from legacy live quotes and checkout.
 */
export const FORMATS = ["guide", "audio", "video", "slides", "concept-map", "visual-summary", "recall", "practice"] as const;
export type Format = typeof FORMATS[number];
export type Subject = "pathophysiology" | "pharmacology";
export type Level = "undergraduate" | "graduate";
export type Assessment = "midterm" | "final" | "unit" | "competency" | "benchmark";
export const PREVIEW_PRICEBOOK = Object.freeze({
  version: "2026-12-01-preview-v1", currency: "USD", mode: "preview-only",
  offers: Object.freeze({
    EXAM_FOCUS: Object.freeze({ amountMinor: 2900, accessDays: 30 }),
    EXAM_PLUS: Object.freeze({ amountMinor: 4900, accessDays: 45 }),
    COURSE_PAIR: Object.freeze({ amountMinor: 7900, accessDays: 90 }),
  }),
} as const);
export type PreviewSku = keyof typeof PREVIEW_PRICEBOOK.offers;
export type Institution = Readonly<{ id: string; name: string; availability: "research-only"; affiliationClaimAllowed: false }>;
export type Resource = Readonly<{
  id: string; subject: Subject; level: Level; objectiveId: string; format: Format;
  version: string; digest: string; approvedDigest: string | null;
  rightsCleared: boolean; accessible: boolean; retrievable: boolean;
  status: "draft" | "review" | "approved" | "released" | "blocked";
}>;
export type Scope = Readonly<{
  institutionId: string; courseCode: string; subject: Subject; level: Level;
  assessment: Assessment; catalogVersion: string; objectiveIds: readonly string[];
  mappingApproved: boolean; examScopeVerified: boolean;
}>;
export type PreviewGoal = Readonly<{
  institutionId: string; subject: Subject; level: Level; assessment: Assessment;
  courseCode: string; daysUntilExam: number; minutesPerDay: number;
  formats: readonly Format[]; sku: PreviewSku;
}>;
const isId = (x: unknown): x is string => typeof x === "string" && /^[A-Za-z0-9][A-Za-z0-9._-]{0,119}$/.test(x);
const isDigest = (x: unknown): x is string => typeof x === "string" && /^[a-f0-9]{64}$/.test(x);
const isFormat = (x: unknown): x is Format => typeof x === "string" && (FORMATS as readonly string[]).includes(x);
const CORE: readonly Format[] = ["guide", "recall", "practice"];
const isSubject = (x: unknown): x is Subject => x === "pathophysiology" || x === "pharmacology";
const isLevel = (x: unknown): x is Level => x === "undergraduate" || x === "graduate";
const isAssessment = (x: unknown): x is Assessment => typeof x === "string" && ["midterm", "final", "unit", "competency", "benchmark"].includes(x);
const isSku = (x: unknown): x is PreviewSku => typeof x === "string" && Object.hasOwn(PREVIEW_PRICEBOOK.offers, x);
function validGoal(g: PreviewGoal): boolean {
  return !!g && isId(g.institutionId) && isSubject(g.subject) && isLevel(g.level) && isAssessment(g.assessment) && isId(g.courseCode) &&
    Number.isInteger(g.daysUntilExam) && g.daysUntilExam >= 1 && g.daysUntilExam <= 365 &&
    Number.isInteger(g.minutesPerDay) && g.minutesPerDay >= 5 && g.minutesPerDay <= 480 &&
    Array.isArray(g.formats) && g.formats.length >= 1 && g.formats.every(isFormat) &&
    new Set(g.formats).size === g.formats.length && isSku(g.sku);
}
/** A preview may price a selection, but can never create an order or grant access. */
export function planPreview(goal: PreviewGoal, institutions: readonly Institution[], scopes: readonly Scope[], resources: readonly Resource[]) {
  if (!validGoal(goal)) return { ok: false, reason: "invalid_goal", checkoutEnabled: false } as const;
  const schools = institutions.filter(i => i.id === goal.institutionId);
  if (schools.length !== 1 || schools[0].availability !== "research-only" || schools[0].affiliationClaimAllowed !== false)
    return { ok: false, reason: "institution_unverified", checkoutEnabled: false } as const;
  const matching = scopes.filter(s => s.institutionId === goal.institutionId && s.courseCode === goal.courseCode && s.subject === goal.subject && s.level === goal.level && s.assessment === goal.assessment);
  const scope = matching.length === 1 ? matching[0] : null;
  const scopeVerified = !!scope && scope.mappingApproved === true && scope.examScopeVerified === true && isId(scope.catalogVersion) && scope.objectiveIds.length > 0 && scope.objectiveIds.every(isId) && new Set(scope.objectiveIds).size === scope.objectiveIds.length;
  const objectiveIds = scopeVerified && scope ? scope.objectiveIds : [];
  const counts = new Map<string, number>();
  for (const r of resources) counts.set(r.id, (counts.get(r.id) ?? 0) + 1);
  const safe = scopeVerified ? resources.filter(r => counts.get(r.id) === 1 && isId(r.id) && isId(r.version) && r.subject === goal.subject && r.level === goal.level && objectiveIds.includes(r.objectiveId) && isFormat(r.format) && r.status === "released" && isDigest(r.digest) && r.approvedDigest === r.digest && r.rightsCleared === true && r.accessible === true && r.retrievable === true) : [];
  const formats = FORMATS.map(format => {
    const matchingAssets = safe.filter(r => r.format === format);
    const coveredObjectives = new Set(matchingAssets.map(r => r.objectiveId)).size;
    return { format, selected: goal.formats.includes(format), reviewedResourceCount: matchingAssets.length, coveredObjectives, scopeObjectiveCount: objectiveIds.length,
      status: !scopeVerified ? "scope-unverified" : coveredObjectives === objectiveIds.length ? "reviewed-preview" : matchingAssets.length ? "partial" : "unavailable" } as const;
  });
  const missingCore = CORE.filter(f => !goal.formats.includes(f) || !formats.some(r => r.format === f && r.status === "reviewed-preview"));
  const selectedUnavailable = formats.filter(f => f.selected && f.status !== "reviewed-preview").map(f => f.format);
  const warnings: string[] = [];
  if (!scopeVerified) warnings.push("No verified institution-specific assessment scope; no exam coverage is claimed.");
  if (missingCore.length) warnings.push("A complete preparation pack needs reviewed explanation, recall and practice for every declared objective.");
  if (selectedUnavailable.length) warnings.push("Selected formats are not fully reviewed for this scope.");
  if (goal.sku === "COURSE_PAIR") warnings.push("Midterm and final require separate verified scopes; this single-scope planner cannot qualify a bundle.");
  if (goal.daysUntilExam < 3) warnings.push("Short timeline: prioritize a bounded scope; no readiness guarantee.");
  const price = PREVIEW_PRICEBOOK.offers[goal.sku];
  return { ok: true, institutionId: goal.institutionId, scopeVerified, formats, missingCore, selectedUnavailable,
    availableStudyMinutes: goal.daysUntilExam * goal.minutesPerDay, warnings,
    quote: { mode: "preview-only", version: PREVIEW_PRICEBOOK.version, currency: PREVIEW_PRICEBOOK.currency, sku: goal.sku, amountMinor: price.amountMinor, accessDays: price.accessDays },
    readyForIndependentReview: scopeVerified && missingCore.length === 0 && selectedUnavailable.length === 0 && goal.sku !== "COURSE_PAIR",
    checkoutEnabled: false, orderCreated: false, entitlementGranted: false, publicAvailability: false } as const;
}
