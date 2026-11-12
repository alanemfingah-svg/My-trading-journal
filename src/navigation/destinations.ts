export type DestinationGroup = "primary" | "secondary" | "quick-action";

export type DestinationEvidence = "audit-evidence" | "user-requirement";

export type Destination = {
  readonly id: string;
  readonly title: string;
  readonly group: DestinationGroup;
  readonly sourceSpelling: string | null;
  readonly evidence: DestinationEvidence;
  readonly emptyMessage: string;
};

const empty =
  "Nothing has been entered. This screen stays empty until you add your own records.";

export const destinations = [
  {
    id: "dashboard",
    title: "Dashboard",
    group: "primary",
    sourceSpelling: null,
    evidence: "user-requirement",
    emptyMessage: "No accounts, trades, or results have been entered.",
  },
  {
    id: "journal",
    title: "Journal",
    group: "primary",
    sourceSpelling: null,
    evidence: "user-requirement",
    emptyMessage: "No trades have been entered.",
  },
  {
    id: "system",
    title: "System",
    group: "primary",
    sourceSpelling: null,
    evidence: "user-requirement",
    emptyMessage: empty,
  },
  {
    id: "backtesting",
    title: "Backtesting",
    group: "primary",
    sourceSpelling: "Backtesing",
    evidence: "audit-evidence",
    emptyMessage:
      "No backtest trades have been entered. A trade is a backtest when its account type is Backtest.",
  },
  {
    id: "bias-review",
    title: "Bias Review",
    group: "primary",
    sourceSpelling: null,
    evidence: "user-requirement",
    emptyMessage: empty,
  },
  {
    id: "chart",
    title: "Chart",
    group: "primary",
    sourceSpelling: null,
    evidence: "user-requirement",
    emptyMessage: "No trades have been entered, so there is no chart and no performance figure.",
  },
  {
    id: "news",
    title: "News",
    group: "primary",
    sourceSpelling: null,
    evidence: "user-requirement",
    emptyMessage: "Market pages are not connected in this foundation.",
  },
  {
    id: "research",
    title: "Research",
    group: "primary",
    sourceSpelling: null,
    evidence: "user-requirement",
    emptyMessage: empty,
  },
  {
    id: "leaderboard",
    title: "Leaderboard",
    group: "primary",
    sourceSpelling: null,
    evidence: "user-requirement",
    emptyMessage: "There are no results to rank.",
  },
  {
    id: "tasks",
    title: "Tasks",
    group: "secondary",
    sourceSpelling: null,
    evidence: "user-requirement",
    emptyMessage: "No tasks have been entered.",
  },
  {
    id: "goals",
    title: "Goals",
    group: "secondary",
    sourceSpelling: null,
    evidence: "user-requirement",
    emptyMessage: "No goals have been entered.",
  },
  {
    id: "habits",
    title: "Habits",
    group: "secondary",
    sourceSpelling: null,
    evidence: "user-requirement",
    emptyMessage: "No habits have been entered.",
  },
  {
    id: "notebook",
    title: "Notebook",
    group: "secondary",
    sourceSpelling: null,
    evidence: "user-requirement",
    emptyMessage: "No notes have been entered.",
  },
  {
    id: "bookshelf",
    title: "Bookshelf",
    group: "secondary",
    sourceSpelling: null,
    evidence: "user-requirement",
    emptyMessage:
      "Reading progress starts at zero. Verified books are not loaded in this foundation.",
  },
  {
    id: "resources",
    title: "Resources",
    group: "secondary",
    sourceSpelling: null,
    evidence: "user-requirement",
    emptyMessage: "Resource links are not loaded in this foundation.",
  },
  {
    id: "finance-tracker",
    title: "Finance Tracker",
    group: "secondary",
    sourceSpelling: null,
    evidence: "audit-evidence",
    emptyMessage:
      "No finance records have been entered. Finance accounts stay separate from trading accounts.",
  },
  {
    id: "escape",
    title: "Escape",
    group: "secondary",
    sourceSpelling: null,
    evidence: "user-requirement",
    emptyMessage: "The external Escape page is not opened in this foundation.",
  },
  {
    id: "system-database",
    title: "System Database",
    group: "secondary",
    sourceSpelling: null,
    evidence: "user-requirement",
    emptyMessage: "The source inventory is documentation. No personal rows were copied.",
  },
  {
    id: "accounts",
    title: "Accounts",
    group: "quick-action",
    sourceSpelling: null,
    evidence: "audit-evidence",
    emptyMessage: "No trading accounts have been entered.",
  },
  {
    id: "settings",
    title: "Settings",
    group: "quick-action",
    sourceSpelling: null,
    evidence: "user-requirement",
    emptyMessage:
      "Settings was not one of the six dashboard buttons. Timezone and display currency stay unset until you choose them.",
  },
  {
    id: "models",
    title: "Models",
    group: "quick-action",
    sourceSpelling: null,
    evidence: "audit-evidence",
    emptyMessage: "No models have been entered.",
  },
  {
    id: "new-trade",
    title: "New Trade",
    group: "quick-action",
    sourceSpelling: null,
    evidence: "audit-evidence",
    emptyMessage: "Creating a trade is not part of this foundation. Nothing was saved.",
  },
  {
    id: "new-task",
    title: "New Task",
    group: "quick-action",
    sourceSpelling: null,
    evidence: "audit-evidence",
    emptyMessage: "Creating a task is not part of this foundation. Nothing was saved.",
  },
  {
    id: "new-goal",
    title: "New Goal",
    group: "quick-action",
    sourceSpelling: null,
    evidence: "audit-evidence",
    emptyMessage: "Creating a goal is not part of this foundation. Nothing was saved.",
  },
  {
    id: "new-note",
    title: "New Note",
    group: "quick-action",
    sourceSpelling: null,
    evidence: "audit-evidence",
    emptyMessage: "Creating a note is not part of this foundation. Nothing was saved.",
  },
  {
    id: "streaks",
    title: "Streaks",
    group: "quick-action",
    sourceSpelling: null,
    evidence: "user-requirement",
    emptyMessage:
      "Streaks was not one of the six dashboard buttons. Habit streaks and trade streaks are separate, and neither has a record yet.",
  },
] as const satisfies readonly Destination[];

export type DestinationId = (typeof destinations)[number]["id"];

export const tabDestinationIds = ["dashboard", "journal", "chart", "menu"] as const;

export function destinationById(id: string): Destination | null {
  return destinations.find((destination) => destination.id === id) ?? null;
}

export function destinationsInGroup(group: DestinationGroup): readonly Destination[] {
  return destinations.filter((destination) => destination.group === group);
}
