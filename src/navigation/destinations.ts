export type NavigationGroup = "primary" | "secondary" | "quick-action" | "utility";
export type NavigationLocation = "tab" | "menu" | "quick-action" | "stack";
export type ImplementationStatus = "shell" | "ready";

export type JournalDestination = {
  id: string;
  title: string;
  sourceLabel: string;
  sourceSpelling?: string;
  group: NavigationGroup;
  location: NavigationLocation;
  parentId?: string;
  icon: string;
  implementationStatus: ImplementationStatus;
  verifiedInNotion: boolean;
  evidence: "notion-ui" | "user-requirement" | "foundation";
  summary: string;
  externalUrl?: string;
};

export const tabDestinationIds = ["dashboard", "journal", "chart", "menu"] as const;

export const destinations = [
  {
    id: "dashboard",
    title: "Dashboard",
    sourceLabel: "Dashboard",
    group: "primary",
    location: "tab",
    icon: "dashboard",
    implementationStatus: "shell",
    verifiedInNotion: true,
    evidence: "notion-ui",
    summary: "The landing page for the trading journal.",
  },
  {
    id: "journal",
    title: "Journal",
    sourceLabel: "Journal",
    group: "primary",
    location: "tab",
    icon: "journal",
    implementationStatus: "shell",
    verifiedInNotion: true,
    evidence: "notion-ui",
    summary: "Trade records, with Open and Closed kept distinct.",
  },
  {
    id: "system",
    title: "System",
    sourceLabel: "System",
    group: "primary",
    location: "menu",
    icon: "system",
    implementationStatus: "shell",
    verifiedInNotion: true,
    evidence: "notion-ui",
    summary: "The trading system and its verified collections.",
  },
  {
    id: "backtesting",
    title: "Backtesting",
    sourceLabel: "Backtesing",
    sourceSpelling: "Backtesing",
    group: "primary",
    location: "menu",
    icon: "backtesting",
    implementationStatus: "ready",
    verifiedInNotion: true,
    evidence: "notion-ui",
    summary: "The source page is a Trades view filtered by the Backtest? formula. Studies, runs, and skipped opportunities are an application extension.",
  },
  {
    id: "bias-review",
    title: "Bias Review",
    sourceLabel: "Bias Review",
    group: "primary",
    location: "menu",
    icon: "bias-review",
    implementationStatus: "shell",
    verifiedInNotion: true,
    evidence: "notion-ui",
    summary: "Forecast, confidence, observed result, and review status.",
  },
  {
    id: "chart",
    title: "Chart",
    sourceLabel: "Chart",
    group: "primary",
    location: "tab",
    icon: "chart",
    implementationStatus: "ready",
    verifiedInNotion: true,
    evidence: "notion-ui",
    summary: "Source charts and the shared local analytics. Filters that are not verified stay unavailable.",
  },
  {
    id: "news",
    title: "News",
    sourceLabel: "News",
    group: "primary",
    location: "menu",
    icon: "news",
    implementationStatus: "shell",
    verifiedInNotion: true,
    evidence: "notion-ui",
    summary: "A place for a later official news source.",
  },
  {
    id: "research",
    title: "Research",
    sourceLabel: "Research",
    group: "primary",
    location: "menu",
    icon: "research",
    implementationStatus: "shell",
    verifiedInNotion: true,
    evidence: "notion-ui",
    summary: "Research notes without the unresolved priority field.",
  },
  {
    id: "leaderboard",
    title: "Leaderboard",
    sourceLabel: "LeaderBoard",
    sourceSpelling: "LeaderBoard",
    group: "primary",
    location: "menu",
    icon: "leaderboard",
    implementationStatus: "shell",
    verifiedInNotion: true,
    evidence: "notion-ui",
    summary: "A private personal record, not a public ranking.",
  },
  {
    id: "tasks",
    title: "Tasks",
    sourceLabel: "Tasks",
    group: "secondary",
    location: "menu",
    icon: "tasks",
    implementationStatus: "shell",
    verifiedInNotion: true,
    evidence: "notion-ui",
    summary: "Tasks kept separate from trades.",
  },
  {
    id: "goals",
    title: "Goals",
    sourceLabel: "Goals",
    group: "secondary",
    location: "menu",
    icon: "goals",
    implementationStatus: "shell",
    verifiedInNotion: true,
    evidence: "notion-ui",
    summary: "Goals kept separate from account balances.",
  },
  {
    id: "habits",
    title: "Habits",
    sourceLabel: "Habits",
    group: "secondary",
    location: "menu",
    icon: "habits",
    implementationStatus: "shell",
    verifiedInNotion: true,
    evidence: "notion-ui",
    summary: "Habits kept separate from trade streaks.",
  },
  {
    id: "notebook",
    title: "Notebook",
    sourceLabel: "Notebook",
    group: "secondary",
    location: "menu",
    icon: "notebook",
    implementationStatus: "shell",
    verifiedInNotion: true,
    evidence: "notion-ui",
    summary: "Notes that are not trade records.",
  },
  {
    id: "bookshelf",
    title: "Bookshelf",
    sourceLabel: "Bookshelf",
    group: "secondary",
    location: "menu",
    icon: "bookshelf",
    implementationStatus: "shell",
    verifiedInNotion: true,
    evidence: "notion-ui",
    summary: "Verified reference titles, without reading progress.",
  },
  {
    id: "resources",
    title: "Resources",
    sourceLabel: "Resources",
    group: "secondary",
    location: "menu",
    icon: "resources",
    implementationStatus: "ready",
    verifiedInNotion: true,
    evidence: "notion-ui",
    summary: "Official market widgets, public Treasury data, and external research links.",
  },
  {
    id: "finance-tracker",
    title: "Finance Tracker",
    sourceLabel: "Finance Tracker",
    group: "secondary",
    location: "menu",
    icon: "finance-tracker",
    implementationStatus: "shell",
    verifiedInNotion: true,
    evidence: "notion-ui",
    summary: "Personal finance, separate from trading accounts.",
  },
  {
    id: "escape",
    title: "Escape",
    sourceLabel: "Escape",
    group: "secondary",
    location: "menu",
    icon: "escape",
    implementationStatus: "shell",
    verifiedInNotion: true,
    evidence: "notion-ui",
    summary: "An external page that opens only when you choose it.",
    externalUrl: "https://musicforprogramming.net/latest/",
  },
  {
    id: "system-database",
    title: "System Database",
    sourceLabel: "System Database",
    group: "secondary",
    location: "menu",
    parentId: "system",
    icon: "system-database",
    implementationStatus: "shell",
    verifiedInNotion: true,
    evidence: "notion-ui",
    summary: "A structured index of verified collections.",
  },
  {
    id: "accounts",
    title: "Accounts",
    sourceLabel: "Accounts",
    group: "quick-action",
    location: "quick-action",
    icon: "accounts",
    implementationStatus: "shell",
    verifiedInNotion: true,
    evidence: "notion-ui",
    summary: "Trading accounts, without balances.",
  },
  {
    id: "models",
    title: "Models",
    sourceLabel: "Models",
    group: "quick-action",
    location: "quick-action",
    icon: "models",
    implementationStatus: "shell",
    verifiedInNotion: true,
    evidence: "notion-ui",
    summary: "Trading models, without unresolved plan fields.",
  },
  {
    id: "new-trade",
    title: "New Trade",
    sourceLabel: "New Trade",
    group: "quick-action",
    location: "quick-action",
    parentId: "journal",
    icon: "new-trade",
    implementationStatus: "shell",
    verifiedInNotion: true,
    evidence: "notion-ui",
    summary: "The future entry point for a trade. Nothing is saved here.",
  },
  {
    id: "new-task",
    title: "New Task",
    sourceLabel: "New Task",
    group: "quick-action",
    location: "quick-action",
    parentId: "tasks",
    icon: "new-task",
    implementationStatus: "shell",
    verifiedInNotion: true,
    evidence: "notion-ui",
    summary: "The future entry point for a task. Nothing is saved here.",
  },
  {
    id: "new-goal",
    title: "New Goal",
    sourceLabel: "New Goal",
    group: "quick-action",
    location: "quick-action",
    parentId: "goals",
    icon: "new-goal",
    implementationStatus: "shell",
    verifiedInNotion: true,
    evidence: "notion-ui",
    summary: "The future entry point for a goal. Nothing is saved here.",
  },
  {
    id: "new-note",
    title: "New Note",
    sourceLabel: "New Note",
    group: "quick-action",
    location: "quick-action",
    parentId: "notebook",
    icon: "new-note",
    implementationStatus: "shell",
    verifiedInNotion: true,
    evidence: "notion-ui",
    summary: "The future entry point for a note. Nothing is saved here.",
  },
  {
    id: "settings",
    title: "Settings",
    sourceLabel: "Settings",
    group: "utility",
    location: "menu",
    icon: "settings",
    implementationStatus: "shell",
    verifiedInNotion: false,
    evidence: "user-requirement",
    summary: "Application preferences. This was not a verified dashboard button.",
  },
  {
    id: "streaks",
    title: "Streaks",
    sourceLabel: "Streaks",
    group: "utility",
    location: "menu",
    icon: "streaks",
    implementationStatus: "shell",
    verifiedInNotion: false,
    evidence: "user-requirement",
    summary: "A utility destination. Habit streaks, trade streaks, and the old browser widget stay separate.",
  },
] as const satisfies readonly JournalDestination[];

export type DestinationId = (typeof destinations)[number]["id"];

export function destinationById(id: string) {
  return destinations.find((destination) => destination.id === id);
}

export function destinationsInGroup(group: NavigationGroup) {
  return destinations.filter((destination) => destination.group === group);
}

export function quickActions() {
  return destinationsInGroup("quick-action");
}

export function pathForDestination(id: string): string {
  if (id === "dashboard") {
    return "/";
  }
  if (id === "journal" || id === "chart" || id === "menu") {
    return `/${id}`;
  }
  return `/destination/${id}`;
}

export function filterDestinations(query: string, items: readonly JournalDestination[] = destinations) {
  const normalized = query.trim().toLowerCase();
  if (normalized.length === 0) {
    return [...items];
  }
  return items.filter((item) => `${item.title} ${item.sourceLabel} ${item.summary}`.toLowerCase().includes(normalized));
}
