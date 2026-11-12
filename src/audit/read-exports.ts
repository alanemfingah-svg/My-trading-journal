export type FormulaRecord = {
  readonly database: string;
  readonly property: string;
  readonly expression: string;
  readonly status: string;
};

export type FormulaCorpus = {
  readonly expressionCount: number;
  readonly resolvedCount: number;
  readonly unresolvedCount: number;
  readonly unresolvedReferences: readonly FormulaRecord[];
};

export type AutomationCorpus = {
  readonly automationCount: number;
  readonly actionCount: number;
  readonly sequences: readonly {
    readonly id: string;
    readonly name: string | null;
    readonly actionTypes: readonly string[];
  }[];
};

export type RelationCorpus = {
  readonly relationCount: number;
  readonly rollupCount: number;
  readonly missingTargetIds: readonly string[];
};

export type ViewCorpus = {
  readonly capturedCount: number;
  readonly inventoryStatus: "incomplete";
  readonly reason: string;
};

export type ReferenceCorpus = {
  readonly books: readonly { readonly title: string; readonly pages: string; readonly authors: readonly string[] }[];
  readonly authors: readonly string[];
  readonly bookCategories: readonly string[];
  readonly resources: readonly { readonly title: string; readonly url: string }[];
  readonly resourceCategories: readonly string[];
  readonly resourceTypes: readonly string[];
  readonly quote: string | null;
};

type FormulaExport = {
  formulas?: {
    database?: string;
    property?: string;
    expression?: string;
    status?: string;
  }[];
};

type AutomationExport = {
  automations?: {
    id?: string;
    name?: string | null;
    actions?: { type?: string }[];
  }[];
};

type RelationExport = {
  relations?: { targetId?: string; targetStatus?: string }[];
  rollups?: unknown[];
};

type ViewExport = {
  viewCount?: number;
  capNote?: string;
  views?: unknown[];
};

type ReferenceExport = {
  books?: { title?: string; pages?: string; authors?: string[] }[];
  authors?: string[];
  categories?: string[];
  quotes?: { quote?: string }[];
  resources?: { title?: string; url?: string }[];
  resourceCategories?: string[];
  resourceTypes?: string[];
};

export function readFormulaCorpus(data: FormulaExport): FormulaCorpus {
  const formulas = data.formulas ?? [];
  const records: FormulaRecord[] = formulas.map((formula) => ({
    database: formula.database ?? "",
    property: formula.property ?? "",
    expression: formula.expression ?? "",
    status: formula.status ?? "",
  }));
  const unresolvedReferences = records.filter(
    (formula) => formula.status === "SOURCE_VERIFIED_WITH_UNRESOLVED_REFERENCE",
  );
  return {
    expressionCount: records.length,
    resolvedCount: records.length - unresolvedReferences.length,
    unresolvedCount: unresolvedReferences.length,
    unresolvedReferences,
  };
}

export function readAutomationCorpus(data: AutomationExport): AutomationCorpus {
  const automations = data.automations ?? [];
  const sequences = automations.map((automation) => ({
    id: automation.id ?? "",
    name: automation.name ?? null,
    actionTypes: (automation.actions ?? []).map((action) => action.type ?? ""),
  }));
  return {
    automationCount: sequences.length,
    actionCount: sequences.reduce((total, sequence) => total + sequence.actionTypes.length, 0),
    sequences,
  };
}

export function readRelationCorpus(data: RelationExport): RelationCorpus {
  const relations = data.relations ?? [];
  const missing = new Set<string>();
  for (const relation of relations) {
    if (relation.targetStatus !== "SCHEMA_PRESENT" && relation.targetId) {
      missing.add(relation.targetId);
    }
  }
  return {
    relationCount: relations.length,
    rollupCount: data.rollups?.length ?? 0,
    missingTargetIds: [...missing].sort(),
  };
}

export function readViewCorpus(data: ViewExport): ViewCorpus {
  return {
    capturedCount: data.views?.length ?? data.viewCount ?? 0,
    inventoryStatus: "incomplete",
    reason:
      data.capNote ??
      "The captured view list stopped at a fixed limit and is not the full inventory.",
  };
}

export function readReferenceCorpus(data: ReferenceExport): ReferenceCorpus {
  return {
    books: (data.books ?? []).map((book) => ({
      title: book.title ?? "",
      pages: book.pages ?? "",
      authors: book.authors ?? [],
    })),
    authors: data.authors ?? [],
    bookCategories: data.categories ?? [],
    resources: (data.resources ?? []).map((resource) => ({
      title: resource.title ?? "",
      url: resource.url ?? "",
    })),
    resourceCategories: data.resourceCategories ?? [],
    resourceTypes: data.resourceTypes ?? [],
    quote: data.quotes?.[0]?.quote ?? null,
  };
}
