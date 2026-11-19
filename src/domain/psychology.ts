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

export type DecisionDocument = {
  readonly before: { readonly mood: Scale; readonly note: string; readonly tags: readonly string[] };
  readonly during: { readonly discipline: Scale; readonly note: string; readonly tags: readonly string[] };
  readonly after: { readonly process: Scale; readonly note: string; readonly tags: readonly string[] };
  readonly criteria: Readonly<Record<string, CriterionMark>>;
  readonly checklist: readonly { readonly id: string; readonly label: string; readonly checked: boolean; readonly notApplicable: boolean }[];
  readonly planSnapshot: { readonly modelId: string | null; readonly text: string; readonly capturedAt: string } | null;
};

export function emptyDecisionDocument(): DecisionDocument {
  return {
    before: { mood: null, note: "", tags: [] },
    during: { discipline: null, note: "", tags: [] },
    after: { process: null, note: "", tags: [] },
    criteria: Object.fromEntries(decisionCriteria.map((item) => [item.id, { score: null, notApplicable: false }])),
    checklist: [
      { id: "invalidation", label: "Invalidation is written", checked: false, notApplicable: false },
      { id: "risk", label: "Risk is located", checked: false, notApplicable: false },
    ],
    planSnapshot: null,
  };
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
