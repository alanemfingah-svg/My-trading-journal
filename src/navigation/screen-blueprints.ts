import type { DestinationId } from "./destinations";

export type ScreenSection = {
  title: string;
  message: string;
};

export type ScreenBlueprint = {
  id: DestinationId;
  subtitle: string;
  emptyTitle: string;
  emptyMessage: string;
  sections: readonly ScreenSection[];
  notice?: string;
};

const referenceBooks = [
  "The Intelligent Investor — Benjamin Graham",
  "Trade Your Way to Financial Freedom — Van K. Tharp",
  "The Disciplined Trader — Mark Douglas",
  "Trading In The Zone — Mark Douglas",
];

const referenceTools = ["Barchart", "TradingView", "ForexFactory", "Treasury Auctions", "Excalidraw", "Myfxbook"];

export const screenBlueprints: Record<DestinationId, ScreenBlueprint> = {
  dashboard: {
    id: "dashboard",
    subtitle: "A calm place to return to the journal. Figures appear only after real records exist.",
    emptyTitle: "No activity recorded",
    emptyMessage: "Trading summaries, daily activity, goals, and habits will appear here from your own records. Nothing has been entered yet.",
    sections: [
      { title: "Trading summary", message: "Net result, fees, and open trades will be calculated from the journal. No figure is shown before that." },
      { title: "Performance", message: "Charts will be derived from closed records. This screen does not draw a sample curve." },
      { title: "Recent activity", message: "The latest trades, tasks, and notes will be listed after you create them." },
    ],
  },
  journal: {
    id: "journal",
    subtitle: "Each trade stays a record. Open and Closed are the status values recovered from the source.",
    emptyTitle: "No trades in the journal",
    emptyMessage: "The first trade you record will appear in this list. Creating that record is not available in this version, so the journal stays empty.",
    sections: [
      { title: "Search", message: "Search will look through your trade records. It does not search private notes from another module." },
    ],
  },
  system: {
    id: "system",
    subtitle: "The trading system is organized from the collections that were actually recovered.",
    emptyTitle: "System structure",
    emptyMessage: "Models, symbols, and related system collections will be reachable from here. Missing source collections are omitted rather than replaced.",
    sections: [
      { title: "Verified areas", message: "Accounts, Models, and the System Database remain separate destinations." },
    ],
    notice: "Market Direction, Trading Plan, and the missing psychology collection are unresolved. They are not shown as modules.",
  },
  backtesting: {
    id: "backtesting",
    subtitle: "Backtesting stays its own destination. The source label is Backtesing.",
    emptyTitle: "No backtests recorded",
    emptyMessage: "A study, a frozen run, and taken or skipped opportunities live here. No sample test is created.",
    sections: [],
  },
  "bias-review": {
    id: "bias-review",
    subtitle: "A forecast is not the same thing as the result you later observe.",
    emptyTitle: "No bias reviews",
    emptyMessage: "A review will keep Forecast, Confidence, the observed result, and review status apart. No score is calculated in this version.",
    sections: [
      { title: "Forecast", message: "What you expected before the observation." },
      { title: "Confidence", message: "How sure that forecast was. It is not a profit figure." },
      { title: "Observed result", message: "What actually happened, recorded separately from the forecast." },
      { title: "Review status", message: "Whether the review is still open." },
    ],
  },
  chart: {
    id: "chart",
    subtitle: "Five chart families stay distinct. They need real journal records before any line can be drawn.",
    emptyTitle: "Charts need journal records",
    emptyMessage: "Cumulative, Daily, Weekly, Monthly, and R/R views will be calculated from actual trades. No sample series is drawn.",
    sections: [
      { title: "Cumulative", message: "Running Net PnL over days, once trades exist." },
      { title: "Daily", message: "Two daily views stay separate: Net PnL and Actual RR." },
      { title: "Weekly", message: "Two weekly views stay separate: Net PnL and Actual RR." },
      { title: "Monthly", message: "Monthly Net PnL, grouped by month." },
      { title: "R/R", message: "Actual RR over days. This is not merged with Daily." },
    ],
  },
  news: {
    id: "news",
    subtitle: "News will use an official source in a later version.",
    emptyTitle: "No news source connected",
    emptyMessage: "This screen does not scrape headlines and does not invent a market feed.",
    sections: [],
  },
  research: {
    id: "research",
    subtitle: "Research notes stay separate from trades.",
    emptyTitle: "No research entries",
    emptyMessage: "A research entry will start here. The unresolved priority field is not shown as an input.",
    sections: [],
    notice: "The source formula refers to a missing field named ~DIU. That field is omitted.",
  },
  leaderboard: {
    id: "leaderboard",
    subtitle: "This stays a private personal page. The source label is LeaderBoard.",
    emptyTitle: "No personal board yet",
    emptyMessage: "Rankings of other traders are not part of this journal. Nothing is generated to fill the page.",
    sections: [],
  },
  tasks: {
    id: "tasks",
    subtitle: "Tasks are work items, not trades.",
    emptyTitle: "No tasks",
    emptyMessage: "A task you create later will be listed here. This version does not save one.",
    sections: [],
  },
  goals: {
    id: "goals",
    subtitle: "Goals are intentions, not account balances.",
    emptyTitle: "No goals",
    emptyMessage: "A goal you create later will be listed here. This version does not save one.",
    sections: [],
  },
  habits: {
    id: "habits",
    subtitle: "Habits are a practice record, separate from trade streaks.",
    emptyTitle: "No habits",
    emptyMessage: "A habit you create later will be listed here. No streak count is invented.",
    sections: [],
  },
  notebook: {
    id: "notebook",
    subtitle: "Notes stay outside the trade record.",
    emptyTitle: "No notes",
    emptyMessage: "A note you create later will be listed here. This version does not save one.",
    sections: [],
  },
  bookshelf: {
    id: "bookshelf",
    subtitle: "These titles were verified as reference material. Reading progress is not shown.",
    emptyTitle: "Reference titles",
    emptyMessage: "Personal reading progress, ratings, and dates are not stored in this version.",
    sections: referenceBooks.map((title) => ({ title, message: "Reference title only. Progress is not recorded." })),
  },
  resources: {
    id: "resources",
    subtitle: "These names were verified. Links are not opened automatically.",
    emptyTitle: "Reference tools",
    emptyMessage: "Choose a provider card. Widgets need a connection. External sites open only when you ask.",
    sections: referenceTools.map((title) => ({ title, message: "Name preserved. No page is loaded from here." })),
  },
  "finance-tracker": {
    id: "finance-tracker",
    subtitle: "Personal finance stays separate from trading accounts.",
    emptyTitle: "No finance records",
    emptyMessage: "Transfers and balances for the finance tracker will appear only from real entries. Trading account balances are not shown here.",
    sections: [],
  },
  escape: {
    id: "escape",
    subtitle: "This opens an external page only when you tap the button.",
    emptyTitle: "External page",
    emptyMessage: "musicforprogramming.net/latest/ is the verified destination. It is not loaded until you choose Open external page.",
    sections: [],
  },
  "system-database": {
    id: "system-database",
    subtitle: "An index of verified collections. Internal identifiers stay out of this screen.",
    emptyTitle: "Collections",
    emptyMessage: "The index names the areas you can reach. It does not dump schema internals or unresolved targets.",
    sections: [
      { title: "Included", message: "Journal, System, Backtesting, Bias Review, Chart, News, Research, Leaderboard, Tasks, Goals, Habits, Notebook, Bookshelf, Resources, and Finance Tracker." },
      { title: "Omitted", message: "Market Direction, Trading Plan, and the missing psychology collection have no recovered target." },
    ],
  },
  accounts: {
    id: "accounts",
    subtitle: "Trading accounts. No balance is stored or displayed.",
    emptyTitle: "No trading accounts",
    emptyMessage: "An account you add later will appear here. A balance of zero is not shown in its place.",
    sections: [],
  },
  models: {
    id: "models",
    subtitle: "Trading models. Unresolved plan and psychology links are omitted.",
    emptyTitle: "No models",
    emptyMessage: "A model you add later will appear here. Missing source collections are not invented as fields.",
    sections: [],
  },
  "new-trade": {
    id: "new-trade",
    subtitle: "This action does not create a trade.",
    emptyTitle: "Trade entry is inactive",
    emptyMessage: "The journal will accept a new trade in a later version. Closing this screen saves nothing.",
    sections: [],
  },
  "new-task": {
    id: "new-task",
    subtitle: "This action does not create a task.",
    emptyTitle: "Task entry is inactive",
    emptyMessage: "Tasks will be created in a later version. Closing this screen saves nothing.",
    sections: [],
  },
  "new-goal": {
    id: "new-goal",
    subtitle: "This action does not create a goal.",
    emptyTitle: "Goal entry is inactive",
    emptyMessage: "Goals will be created in a later version. Closing this screen saves nothing.",
    sections: [],
  },
  "new-note": {
    id: "new-note",
    subtitle: "This action does not create a note.",
    emptyTitle: "Note entry is inactive",
    emptyMessage: "Notes will be created in a later version. Closing this screen saves nothing.",
    sections: [],
  },
  settings: {
    id: "settings",
    subtitle: "Application preferences. This is not one of the six dashboard actions.",
    emptyTitle: "Appearance follows the device",
    emptyMessage: "Light and dark follow the Android system appearance. A saved preference is not stored in this version.",
    sections: [
      { title: "What is not here", message: "No account balance, backup key, or Google Drive connection is configured on this screen." },
    ],
  },
  streaks: {
    id: "streaks",
    subtitle: "A utility page. It is not one of the six dashboard actions.",
    emptyTitle: "No streak is calculated",
    emptyMessage: "Habit streaks, trade streaks, and the old browser streak widget are different things. None is calculated or displayed here.",
    sections: [],
  },
};
