import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { CommandPalette } from "@/components/command/CommandPalette";
import { QuickAdd } from "@/components/quickadd/QuickAdd";
import { EntityDrawer } from "@/components/panels/EntityDrawer";
import { useStore } from "@/store/useStore";

import { Dashboard } from "@/features/dashboard/Dashboard";
import { Pipeline } from "@/features/pipeline/Pipeline";
import { Projects } from "@/features/projects/Projects";
import { Proposals } from "@/features/proposals/Proposals";
import { Invoices } from "@/features/invoices/Invoices";
import { Tasks } from "@/features/tasks/Tasks";
import { Clients } from "@/features/clients/Clients";

/** Global keyboard shortcuts that should work from anywhere in the app. */
function useGlobalHotkeys() {
  const toggleCommand = useStore((s) => s.toggleCommand);
  const openQuickAdd = useStore((s) => s.openQuickAdd);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        toggleCommand();
        return;
      }
      if (!typing && !e.metaKey && !e.ctrlKey && e.key.toLowerCase() === "n") {
        e.preventDefault();
        openQuickAdd();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleCommand, openQuickAdd]);
}

function GlobalLayer() {
  useGlobalHotkeys();
  return (
    <>
      <CommandPalette />
      <QuickAdd />
      <EntityDrawer />
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/pipeline" element={<Pipeline />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/proposals" element={<Proposals />} />
          <Route path="/invoices" element={<Invoices />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/clients" element={<Clients />} />
        </Route>
      </Routes>
      <GlobalLayer />
    </BrowserRouter>
  );
}
