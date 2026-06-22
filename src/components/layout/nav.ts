import {
  LayoutDashboard,
  GitBranch,
  FolderKanban,
  FileText,
  Receipt,
  ListChecks,
  Users,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  /** Selector for a small live count badge in the rail. */
  badge?: "tasksDue" | "overdue" | "pipeline";
}

export const navItems: NavItem[] = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/pipeline", label: "Pipeline", icon: GitBranch, badge: "pipeline" },
  { to: "/projects", label: "Projects", icon: FolderKanban },
  { to: "/proposals", label: "Proposals", icon: FileText },
  { to: "/invoices", label: "Invoices", icon: Receipt, badge: "overdue" },
  { to: "/tasks", label: "Tasks", icon: ListChecks, badge: "tasksDue" },
  { to: "/clients", label: "Clients", icon: Users },
];
