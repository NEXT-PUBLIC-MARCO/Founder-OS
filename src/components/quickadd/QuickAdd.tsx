import { useEffect, useState } from "react";
import { ListChecks, GitBranch, Users, Receipt } from "lucide-react";
import { Modal, ModalHeader } from "@/components/ui/Modal";
import { Field, Input, Select } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { useStore, type QuickAddKind } from "@/store/useStore";
import type { DealStage, TaskKind, TaskPriority } from "@/data/types";

const kinds = [
  { value: "task" as const, label: "Task", icon: ListChecks },
  { value: "lead" as const, label: "Lead", icon: GitBranch },
  { value: "client" as const, label: "Client", icon: Users },
  { value: "invoice" as const, label: "Invoice", icon: Receipt },
];

export function QuickAdd() {
  const open = useStore((s) => s.quickAddOpen);
  const close = useStore((s) => s.closeQuickAdd);
  const kind = useStore((s) => s.quickAddKind);
  const setKindStore = useStore((s) => s.openQuickAdd);
  const [tab, setTab] = useState<QuickAddKind>(kind);

  useEffect(() => {
    if (open) setTab(kind);
  }, [open, kind]);

  return (
    <Modal open={open} onClose={close} labelledBy="quickadd-title">
      <ModalHeader
        id="quickadd-title"
        title="Quick add"
        description="Capture it now, organize it later."
        onClose={close}
      />
      <div className="px-5 pt-4">
        <SegmentedControl
          segments={kinds.map((k) => ({ value: k.value, label: k.label }))}
          value={tab}
          onChange={(v) => {
            setTab(v);
            setKindStore(v);
          }}
          className="w-full [&>button]:flex-1"
        />
      </div>
      <div className="p-5">
        {tab === "task" && <TaskForm onDone={close} />}
        {tab === "lead" && <LeadForm onDone={close} />}
        {tab === "client" && <ClientForm onDone={close} />}
        {tab === "invoice" && <InvoiceForm onDone={close} />}
      </div>
    </Modal>
  );
}

function Footer({ label }: { label: string }) {
  return (
    <div className="mt-5 flex items-center justify-end gap-2">
      <span className="mr-auto text-2xs text-ink-3">
        Press <kbd className="kbd">↵</kbd> to save
      </span>
      <Button type="submit" variant="primary">
        {label}
      </Button>
    </div>
  );
}

function TaskForm({ onDone }: { onDone: () => void }) {
  const addTask = useStore((s) => s.addTask);
  const clients = useStore((s) => s.ws.clients);
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [kind, setKind] = useState<TaskKind>("build");
  const [due, setDue] = useState("0");
  const [clientId, setClientId] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!title.trim()) return;
        addTask({
          title: title.trim(),
          priority,
          kind,
          dueInDays: due === "none" ? null : Number(due),
          clientId: clientId || undefined,
        });
        onDone();
      }}
    >
      <Field label="What needs doing?" className="mb-4">
        <Input
          autoFocus
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Send revised SOW to Halcyon"
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Priority">
          <Select value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </Select>
        </Field>
        <Field label="Type">
          <Select value={kind} onChange={(e) => setKind(e.target.value as TaskKind)}>
            <option value="build">Build</option>
            <option value="design">Design</option>
            <option value="call">Call</option>
            <option value="follow_up">Follow up</option>
            <option value="finance">Finance</option>
            <option value="admin">Admin</option>
          </Select>
        </Field>
        <Field label="Due">
          <Select value={due} onChange={(e) => setDue(e.target.value)}>
            <option value="0">Today</option>
            <option value="1">Tomorrow</option>
            <option value="3">In 3 days</option>
            <option value="7">In a week</option>
            <option value="none">No date</option>
          </Select>
        </Field>
        <Field label="Client" hint="optional">
          <Select value={clientId} onChange={(e) => setClientId(e.target.value)}>
            <option value="">None</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.company}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Footer label="Add task" />
    </form>
  );
}

function LeadForm({ onDone }: { onDone: () => void }) {
  const addLead = useStore((s) => s.addLead);
  const [company, setCompany] = useState("");
  const [contact, setContact] = useState("");
  const [value, setValue] = useState("");
  const [stage, setStage] = useState<DealStage>("new");
  const [nextStep, setNextStep] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!company.trim()) return;
        addLead({
          company: company.trim(),
          contact: contact.trim() || "—",
          value: Number(value) || 0,
          stage,
          nextStep: nextStep.trim(),
        });
        onDone();
      }}
    >
      <div className="grid grid-cols-2 gap-3">
        <Field label="Company" className="col-span-2">
          <Input
            autoFocus
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Meridian Labs"
          />
        </Field>
        <Field label="Contact">
          <Input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Owen Tran" />
        </Field>
        <Field label="Deal value" hint="USD">
          <Input
            type="number"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="42000"
          />
        </Field>
        <Field label="Stage" className="col-span-2">
          <Select value={stage} onChange={(e) => setStage(e.target.value as DealStage)}>
            <option value="new">New</option>
            <option value="qualified">Qualified</option>
            <option value="proposal">Proposal</option>
            <option value="negotiation">Negotiation</option>
          </Select>
        </Field>
        <Field label="Next step" hint="optional" className="col-span-2">
          <Input
            value={nextStep}
            onChange={(e) => setNextStep(e.target.value)}
            placeholder="Qualify budget and timeline"
          />
        </Field>
      </div>
      <Footer label="Add lead" />
    </form>
  );
}

function ClientForm({ onDone }: { onDone: () => void }) {
  const addClient = useStore((s) => s.addClient);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [industry, setIndustry] = useState("");
  const [tier, setTier] = useState<"key" | "growth" | "prospect">("prospect");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!company.trim()) return;
        addClient({
          name: name.trim() || company.trim(),
          company: company.trim(),
          email: email.trim(),
          industry: industry.trim(),
          tier,
        });
        onDone();
      }}
    >
      <div className="grid grid-cols-2 gap-3">
        <Field label="Company" className="col-span-2">
          <Input autoFocus value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Atelier Marenco" />
        </Field>
        <Field label="Primary contact">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Sofia Marenco" />
        </Field>
        <Field label="Email">
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="hello@studio.com" />
        </Field>
        <Field label="Industry">
          <Input value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="Fashion & retail" />
        </Field>
        <Field label="Relationship">
          <Select value={tier} onChange={(e) => setTier(e.target.value as typeof tier)}>
            <option value="prospect">Prospect</option>
            <option value="growth">Growth</option>
            <option value="key">Key account</option>
          </Select>
        </Field>
      </div>
      <Footer label="Add client" />
    </form>
  );
}

function InvoiceForm({ onDone }: { onDone: () => void }) {
  const addInvoice = useStore((s) => s.addInvoice);
  const clients = useStore((s) => s.ws.clients);
  const [clientId, setClientId] = useState(clients[0]?.id ?? "");
  const [amount, setAmount] = useState("");
  const [due, setDue] = useState("14");
  const [status, setStatus] = useState<"draft" | "sent">("draft");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!amount || !clientId) return;
        addInvoice({
          clientId,
          amount: Number(amount),
          dueInDays: Number(due),
          status,
        });
        onDone();
      }}
    >
      <div className="grid grid-cols-2 gap-3">
        <Field label="Client" className="col-span-2">
          <Select value={clientId} onChange={(e) => setClientId(e.target.value)}>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.company}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Amount" hint="USD">
          <Input
            autoFocus
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="12000"
          />
        </Field>
        <Field label="Due in">
          <Select value={due} onChange={(e) => setDue(e.target.value)}>
            <option value="7">7 days</option>
            <option value="14">14 days</option>
            <option value="30">30 days</option>
          </Select>
        </Field>
        <Field label="Status" className="col-span-2">
          <Select value={status} onChange={(e) => setStatus(e.target.value as typeof status)}>
            <option value="draft">Draft</option>
            <option value="sent">Send now</option>
          </Select>
        </Field>
      </div>
      <Footer label="Create invoice" />
    </form>
  );
}
