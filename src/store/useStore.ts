import { create } from "zustand";
import { seed } from "@/data/seed";
import type {
  Client,
  DealStage,
  Hue,
  Invoice,
  InvoiceStatus,
  Lead,
  Task,
  TaskKind,
  TaskPriority,
  Workspace,
} from "@/data/types";

export type Theme = "light" | "dark" | "system";

/** What kind of entity a drill-down drawer is showing. */
export type DrawerTarget =
  | { type: "client"; id: string }
  | { type: "project"; id: string }
  | { type: "lead"; id: string }
  | null;

let counter = 100;
const nextId = (prefix: string) => `${prefix}${++counter}-${Date.now().toString(36)}`;

const HUES: Hue[] = ["iris", "blue", "teal", "green", "amber", "rose", "violet"];
const pickHue = () => HUES[counter % HUES.length];

interface State {
  ws: Workspace;
  theme: Theme;

  // Ephemeral UI
  commandOpen: boolean;
  quickAddOpen: boolean;
  quickAddKind: QuickAddKind;
  drawer: DrawerTarget;
  search: string;

  // Theme
  setTheme: (t: Theme) => void;
  cycleTheme: () => void;

  // UI actions
  openCommand: () => void;
  closeCommand: () => void;
  toggleCommand: () => void;
  openQuickAdd: (kind?: QuickAddKind) => void;
  closeQuickAdd: () => void;
  openDrawer: (target: NonNullable<DrawerTarget>) => void;
  closeDrawer: () => void;
  setSearch: (q: string) => void;

  // Data mutations
  toggleTask: (id: string) => void;
  addTask: (input: NewTaskInput) => void;
  addLead: (input: NewLeadInput) => void;
  addClient: (input: NewClientInput) => void;
  moveLead: (id: string, stage: DealStage) => void;
  setInvoiceStatus: (id: string, status: InvoiceStatus) => void;
  addInvoice: (input: NewInvoiceInput) => void;
}

export type QuickAddKind = "task" | "lead" | "client" | "invoice";

export interface NewTaskInput {
  title: string;
  priority: TaskPriority;
  kind: TaskKind;
  dueInDays: number | null;
  effort?: number;
  clientId?: string;
}
export interface NewLeadInput {
  company: string;
  contact: string;
  value: number;
  stage: DealStage;
  nextStep: string;
}
export interface NewClientInput {
  name: string;
  company: string;
  email: string;
  tier: Client["tier"];
  industry: string;
}
export interface NewInvoiceInput {
  clientId: string;
  amount: number;
  dueInDays: number;
  status: InvoiceStatus;
}

const THEME_KEY = "founder-os-theme";

function applyTheme(theme: Theme) {
  const system = window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
  const resolved = theme === "system" ? system : theme;
  document.documentElement.classList.toggle("dark", resolved === "dark");
  document.documentElement.style.colorScheme = resolved;
}

const initialTheme: Theme =
  (typeof localStorage !== "undefined" &&
    (localStorage.getItem(THEME_KEY) as Theme)) ||
  "system";

export const useStore = create<State>((set, get) => ({
  ws: seed,
  theme: initialTheme,

  commandOpen: false,
  quickAddOpen: false,
  quickAddKind: "task",
  drawer: null,
  search: "",

  setTheme: (theme) => {
    localStorage.setItem(THEME_KEY, theme);
    applyTheme(theme);
    set({ theme });
  },
  cycleTheme: () => {
    const order: Theme[] = ["light", "dark", "system"];
    const next = order[(order.indexOf(get().theme) + 1) % order.length];
    get().setTheme(next);
  },

  openCommand: () => set({ commandOpen: true }),
  closeCommand: () => set({ commandOpen: false }),
  toggleCommand: () => set((s) => ({ commandOpen: !s.commandOpen })),
  openQuickAdd: (kind = "task") =>
    set({ quickAddOpen: true, quickAddKind: kind, commandOpen: false }),
  closeQuickAdd: () => set({ quickAddOpen: false }),
  openDrawer: (target) => set({ drawer: target, commandOpen: false }),
  closeDrawer: () => set({ drawer: null }),
  setSearch: (q) => set({ search: q }),

  toggleTask: (id) =>
    set((s) => ({
      ws: {
        ...s.ws,
        tasks: s.ws.tasks.map((t) =>
          t.id === id
            ? { ...t, status: t.status === "done" ? "todo" : "done" }
            : t
        ),
      },
    })),

  addTask: (input) =>
    set((s) => {
      const task: Task = {
        id: nextId("t"),
        title: input.title,
        priority: input.priority,
        status: "todo",
        kind: input.kind,
        dueInDays: input.dueInDays,
        effort: input.effort ?? 30,
        clientId: input.clientId,
      };
      return { ws: { ...s.ws, tasks: [task, ...s.ws.tasks] }, quickAddOpen: false };
    }),

  addLead: (input) =>
    set((s) => {
      const lead: Lead = {
        id: nextId("l"),
        company: input.company,
        contact: input.contact,
        hue: pickHue(),
        value: input.value,
        stage: input.stage,
        source: "inbound",
        probability:
          input.stage === "won"
            ? 100
            : input.stage === "negotiation"
              ? 65
              : input.stage === "proposal"
                ? 50
                : input.stage === "qualified"
                  ? 35
                  : 15,
        nextStep: input.nextStep || "Define the next step",
        lastActivity: "just now",
        ageDays: 0,
      };
      return { ws: { ...s.ws, leads: [lead, ...s.ws.leads] }, quickAddOpen: false };
    }),

  addClient: (input) =>
    set((s) => {
      const client: Client = {
        id: nextId("c"),
        name: input.name,
        company: input.company,
        email: input.email,
        hue: pickHue(),
        tier: input.tier,
        industry: input.industry || "—",
        location: "—",
        mrr: 0,
        since: new Date().toISOString().slice(0, 10),
        tags: ["new"],
        lastContactDays: 0,
      };
      return {
        ws: { ...s.ws, clients: [client, ...s.ws.clients] },
        quickAddOpen: false,
      };
    }),

  moveLead: (id, stage) =>
    set((s) => ({
      ws: {
        ...s.ws,
        leads: s.ws.leads.map((l) =>
          l.id === id
            ? {
                ...l,
                stage,
                probability: stage === "won" ? 100 : stage === "lost" ? 0 : l.probability,
                lastActivity: "just now",
              }
            : l
        ),
      },
    })),

  setInvoiceStatus: (id, status) =>
    set((s) => ({
      ws: {
        ...s.ws,
        invoices: s.ws.invoices.map((i: Invoice) =>
          i.id === id
            ? { ...i, status, paidDaysAgo: status === "paid" ? 0 : i.paidDaysAgo }
            : i
        ),
      },
    })),

  addInvoice: (input) =>
    set((s) => {
      const seq = 51 + s.ws.invoices.length;
      const invoice: Invoice = {
        id: nextId("in"),
        number: `NL-${String(seq).padStart(4, "0")}`,
        clientId: input.clientId,
        amount: input.amount,
        status: input.status,
        issuedDaysAgo: 0,
        dueInDays: input.dueInDays,
        paidDaysAgo: input.status === "paid" ? 0 : null,
      };
      return {
        ws: { ...s.ws, invoices: [invoice, ...s.ws.invoices] },
        quickAddOpen: false,
      };
    }),
}));

/** Apply the persisted theme as early as the module loads. */
if (typeof window !== "undefined") {
  applyTheme(initialTheme);
  window
    .matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", () => {
      if (useStore.getState().theme === "system") applyTheme("system");
    });
}
