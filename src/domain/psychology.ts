export const selfReportTags = ["Calm", "Focused", "Confident", "Neutral", "Anxious", "Fearful", "Greedy", "Frustrated", "Impatient", "Overconfident", "Distracted", "Tired"] as const;

export const decisionCriteria = [
  { id: "setup-quality", label: "Setup quality", weight: "1" },
  { id: "model-compliance", label: "Model compliance", weight: "1" },
  { id: "context-compliance", label: "Context compliance", weight: "1" },
  { id: "initial-risk", label: "Initial risk compliance", weight: "1" },
  { id: "entry-discipline", label: "Entry discipline", weight: "1" },
  { id: "management-discipline", label: "Management discipline", weight: "1" },
  { id: "exit-discipline", label: "Exit discipline", weight: "1" },
  { id: "plan-compliance", label: "Plan compliance", weight: "1" },
] as const;

export type Scale = 1 | 2 | 3 | 4 | 5 | null;
export type CriterionMark = { readonly score: Scale; readonly notApplicable: boolean };
export type ChecklistItem = {
  readonly id: string;
  readonly label: string;
  readonly checked: boolean;
  readonly notApplicable: boolean;
  readonly comment: string;
  readonly critical: boolean;
};
export type PlanSnapshot = { readonly modelId: string | null; readonly text: string; readonly capturedAt: string };

export type DecisionDocument = {
  readonly before: { readonly mood: Scale; readonly concentration: Scale; readonly confidence: Scale; readonly note: string; readonly tags: readonly string[] };
  readonly during: { readonly discipline: Scale; readonly emotionalControl: Scale; readonly note: string; readonly tags: readonly string[] };
  readonly after: { readonly process: Scale; readonly executionQuality: Scale; readonly planCompliance: Scale; readonly note: string; readonly tags: readonly string[] };
  readonly criteria: Readonly<Record<string, CriterionMark>>;
  readonly checklist: readonly ChecklistItem[];
  readonly planSnapshot: PlanSnapshot | null;
};

export function emptyDecisionDocument(): DecisionDocument {
  return {
    before: { mood: null, concentration: null, confidence: null, note: "", tags: [] },
    during: { discipline: null, emotionalControl: null, note: "", tags: [] },
    after: { process: null, executionQuality: null, planCompliance: null, note: "", tags: [] },
    criteria: Object.fromEntries(decisionCriteria.map((item) => [item.id, { score: null, notApplicable: false }])),
    checklist: [
      { id: "invalidation", label: "Invalidation is written", checked: false, notApplicable: false, comment: "", critical: false },
      { id: "risk", label: "Risk is located", checked: false, notApplicable: false, comment: "", critical: true },
    ],
    planSnapshot: null,
  };
}

function asScale(value: unknown): Scale {
  return value === 1 || value === 2 || value === 3 || value === 4 || value === 5 ? value : null;
}

function asTags(value: unknown): readonly string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
}

export function normalizeDecisionDocument(value: unknown): DecisionDocument {
  const empty = emptyDecisionDocument();
  if (!value || typeof value !== "object") return empty;
  const raw = value as Partial<DecisionDocument>;
  const before = raw.before ?? empty.before;
  const during = raw.during ?? empty.during;
  const after = raw.after ?? empty.after;
  const storedChecklist = Array.isArray(raw.checklist) ? raw.checklist : empty.checklist;
  return {
    before: {
      mood: asScale(before.mood),
      concentration: asScale(before.concentration),
      confidence: asScale(before.confidence),
      note: typeof before.note === "string" ? before.note : "",
      tags: asTags(before.tags),
    },
    during: {
      discipline: asScale(during.discipline),
      emotionalControl: asScale(during.emotionalControl),
      note: typeof during.note === "string" ? during.note : "",
      tags: asTags(during.tags),
    },
    after: {
      process: asScale(after.process),
      executionQuality: asScale(after.executionQuality),
      planCompliance: asScale(after.planCompliance),
      note: typeof after.note === "string" ? after.note : "",
      tags: asTags(after.tags),
    },
    criteria: Object.fromEntries(decisionCriteria.map((item) => {
      const mark = raw.criteria?.[item.id];
      return [item.id, { score: asScale(mark?.score), notApplicable: mark?.notApplicable === true }];
    })),
    checklist: empty.checklist.map((item) => {
      const stored = storedChecklist.find((candidate) => candidate.id === item.id);
      return {
        ...item,
        checked: stored?.checked === true,
        notApplicable: stored?.notApplicable === true,
        comment: typeof stored?.comment === "string" ? stored.comment : "",
      };
    }),
    planSnapshot: raw.planSnapshot && typeof raw.planSnapshot.text === "string"
      ? { modelId: raw.planSnapshot.modelId ?? null, text: raw.planSnapshot.text, capturedAt: raw.planSnapshot.capturedAt ?? "" }
      : null,
  };
}

export function toggleSelfReportTag(tags: readonly string[], name: string): readonly string[] {
  return tags.includes(name) ? tags.filter((item) => item !== name) : [...tags, name];
}

export function capturePlanSnapshot(current: PlanSnapshot | null, source: { readonly modelId: string | null; readonly text: string; readonly capturedAt: string }): PlanSnapshot {
  if (current) return current;
  return { modelId: source.modelId, text: source.text, capturedAt: source.capturedAt };
}

export function editPlanSnapshot(current: PlanSnapshot | null, text: string, capturedAt: string): PlanSnapshot | null {
  if (current) return { modelId: current.modelId, text, capturedAt: current.capturedAt };
  if (!text.trim()) return null;
  return { modelId: null, text, capturedAt };
}

export function decisionScore(document: DecisionDocument): { readonly score: string | null; readonly included: number; readonly excluded: number; readonly weight: string } {
  let included = 0;
  let total = 0;
  let excluded = 0;
  for (const criterion of decisionCriteria) {
    const mark = document.criteria[criterion.id];
    if (!mark || mark.notApplicable || mark.score === null) {
      excluded += 1;
      continue;
    }
    included += 1;
    total += mark.score;
  }
  if (included < 4) return { score: null, included, excluded, weight: "1" };
  return { score: (total / included).toFixed(2), included, excluded, weight: "1" };
}

export function checklistBlocksTradeSave(): false {
  return false;
}

export function reviewHasContent(document: DecisionDocument, lesson: string): boolean {
  if (lesson.trim().length > 0) return true;
  if (document.before.note.trim() || document.during.note.trim() || document.after.note.trim()) return true;
  if (document.before.tags.length > 0 || document.during.tags.length > 0 || document.after.tags.length > 0) return true;
  if (document.before.mood !== null || document.before.concentration !== null || document.before.confidence !== null) return true;
  if (document.during.discipline !== null || document.during.emotionalControl !== null) return true;
  if (document.after.process !== null || document.after.executionQuality !== null || document.after.planCompliance !== null) return true;
  if (document.checklist.some((item) => item.checked || item.notApplicable || item.comment.trim().length > 0)) return true;
  if (document.planSnapshot) return true;
  return decisionCriteria.some((criterion) => {
    const mark = document.criteria[criterion.id];
    return Boolean(mark && (mark.notApplicable || mark.score !== null));
  });
}
