import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown, Calendar, CheckSquare, MessageSquare, Terminal } from "lucide-react";
import { toast } from "sonner";
import araMark from "@/assets/ara34-mark.jpg";
import { AraChat } from "@/components/ara/AraChat";
import { ProgressCharts } from "@/components/ara/ProgressCharts";
import { RoutineModules } from "@/components/ara/RoutineModules";
import { SportsCalendar } from "@/components/ara/SportsCalendar";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  createInitialAraState,
  loadAraState,
  saveAraState,
  type AraState,
  type SportEvent,
  type TaskItem,
  type TaskPriority,
} from "@/lib/ara-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ARA 34 — Agente Pessoal para Estudante da 42" },
      {
        name: "description",
        content:
          "Organize tarefas do dia, plano de estudos da 42, hábitos, lembretes, calendário de Fórmula 1 e futebol, com o agente inteligente ARA.",
      },
      { property: "og:title", content: "ARA 34 — Agente Pessoal para Estudante da 42" },
      {
        property: "og:description",
        content:
          "Painel inteligente com tarefas, estudos 42, hábitos, lembretes, F1, futebol e chat com a agente ARA.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Ara34Home,
});

function Ara34Home() {
  const [state, setState] = useState<AraState>(() => createInitialAraState());
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState("painel");

  useEffect(() => {
    setState(loadAraState());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveAraState(state);
  }, [state, hydrated]);

  const update = (fn: (prev: AraState) => AraState) => setState((prev) => fn(prev));

  const contextSummary = useMemo(() => {
    const pendingTasks = state.tasks.filter((t) => !t.done).map((t) => `- [${t.priority}] ${t.title}`).join("\n");
    const studyLines = state.studies.map((s) => `- ${s.project} (${s.hoursDone}/${s.hoursGoal}h): ${s.topic}`).join("\n");
    const habitLines = state.habits.map((h) => `- ${h.name}: ${h.doneToday ? "feito" : "pendente"} (${h.streak}d)`).join("\n");
    const remLines = state.reminders.filter((r) => !r.done).map((r) => `- ${r.title} (${r.when})`).join("\n");
    const sportLines = state.sports.slice(0, 4).map((e) => `- ${e.title} (${e.dateLabel} ${e.time})`).join("\n");
    return `Tarefas pendentes:\n${pendingTasks || "Nenhuma"}\n\nEstudos 42:\n${studyLines}\n\nHábitos:\n${habitLines}\n\nLembretes:\n${remLines || "Nenhum"}\n\nF1 e Futebol:\n${sportLines}`;
  }, [state]);

  const handleExecuteTool = (toolName: string, input: Record<string, unknown>) => {
    if (toolName === "criar_tarefa") {
      const title = String(input["title"] ?? "").trim();
      const category = (input["category"] as TaskItem["category"]) || "42";
      const priority = (input["priority"] as TaskPriority) || "media";
      if (title) {
        update((prev) => ({
          ...prev,
          tasks: [{ id: `t-${Date.now()}`, title, category, priority, done: false }, ...prev.tasks],
        }));
        toast.success(`Tarefa criada pela ARA: ${title}`);
        return { status: "ok", tarefa: title, prioridade: priority };
      }
    }
    if (toolName === "concluir_tarefa") {
      const match = String(input["titleMatch"] ?? "").toLowerCase();
      let matchedTitle = "";
      update((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => {
          if (!matchedTitle && t.title.toLowerCase().includes(match)) {
            matchedTitle = t.title;
            return { ...t, done: true };
          }
          return t;
        }),
      }));
      if (matchedTitle) toast.success(`Tarefa concluída: ${matchedTitle}`);
      return { status: matchedTitle ? "ok" : "nao_encontrada", tarefa: matchedTitle || match };
    }
    if (toolName === "criar_lembrete") {
      const title = String(input["title"] ?? "").trim();
      const when = String(input["when"] ?? "Hoje").trim();
      if (title) {
        update((prev) => ({
          ...prev,
          reminders: [{ id: `r-${Date.now()}`, title, when, done: false }, ...prev.reminders],
        }));
        toast.success(`Lembrete salvo: ${title}`);
        return { status: "ok", lembrete: title, quando: when };
      }
    }
    return { status: "ignorado" };
  };

  const tasksDone = state.tasks.filter((t) => t.done).length;
  const habitsDone = state.habits.filter((h) => h.doneToday).length;
  const nextSport = state.sports[0];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Tela inicial em destaque */}
      <header className="ara-grid-bg border-b border-border">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-card/80 px-3 py-1 font-mono text-xs text-primary">
                <Terminal className="h-3.5 w-3.5" />
                42 • ROTINA & TELEMETRIA PESSOAL
              </div>
              <div className="flex items-center gap-4">
                <img
                  src={araMark}
                  alt="Logo ARA 34"
                  width={68}
                  height={68}
                  className="h-16 w-16 rounded-2xl border border-primary/40 object-cover shadow-lg sm:h-[72px] sm:w-[72px]"
                />
                <div>
                  <h1 className="font-display text-5xl font-bold tracking-tight sm:text-6xl">
                    ARA <span className="text-primary">3</span>
                    <span className="text-orange">4</span>
                  </h1>
                  <p className="mt-1 text-sm text-muted-foreground sm:text-base">
                    Seu agente pessoal para organizar código na 42, hábitos, F1 e futebol.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5 pt-1">
                <Button
                  type="button"
                  onClick={() => {
                    setActiveTab("chat");
                    document.getElementById("workspace")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="gap-2"
                >
                  <MessageSquare className="h-4 w-4" />
                  Falar com a ARA
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setActiveTab("painel");
                    document.getElementById("workspace")?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className="gap-2"
                >
                  Abrir painel do dia
                  <ArrowDown className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="grid w-full grid-cols-3 gap-3 lg:w-auto lg:min-w-[360px]">
              <div className="rounded-xl border border-border bg-card/90 p-3.5">
                <p className="text-xs text-muted-foreground">Tarefas</p>
                <p className="mt-1 font-mono text-2xl font-bold text-primary">
                  {tasksDone}/{state.tasks.length}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-card/90 p-3.5">
                <p className="text-xs text-muted-foreground">Hábitos</p>
                <p className="mt-1 font-mono text-2xl font-bold text-orange">
                  {habitsDone}/{state.habits.length}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-card/90 p-3.5">
                <p className="text-xs text-muted-foreground">Próximo</p>
                <p className="mt-1 truncate font-mono text-xs font-semibold text-foreground">
                  {nextSport ? nextSport.dateLabel : "Livre"}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  {nextSport ? nextSport.competition : "Sem eventos"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Workspace principal */}
      <main id="workspace" className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-card sm:inline-grid sm:w-auto">
            <TabsTrigger value="painel" className="gap-1.5">
              <CheckSquare className="h-4 w-4" />
              Painel
            </TabsTrigger>
            <TabsTrigger value="calendario" className="gap-1.5">
              <Calendar className="h-4 w-4" />
              F1 & Futebol
            </TabsTrigger>
            <TabsTrigger value="chat" className="gap-1.5">
              <MessageSquare className="h-4 w-4" />
              Chat ARA
            </TabsTrigger>
          </TabsList>

          <TabsContent value="painel" className="space-y-6">
            <ProgressCharts tasks={state.tasks} studies={state.studies} habits={state.habits} />
            <RoutineModules
              tasks={state.tasks}
              studies={state.studies}
              habits={state.habits}
              reminders={state.reminders}
              onAddTask={(title, category, priority) =>
                update((p) => ({ ...p, tasks: [{ id: `t-${Date.now()}`, title, category, priority, done: false }, ...p.tasks] }))
              }
              onToggleTask={(id) =>
                update((p) => ({ ...p, tasks: p.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)) }))
              }
              onDeleteTask={(id) => update((p) => ({ ...p, tasks: p.tasks.filter((t) => t.id !== id) }))}
              onAddStudy={(project, topic, hoursGoal) =>
                update((p) => ({
                  ...p,
                  studies: [{ id: `s-${Date.now()}`, project, topic, hoursDone: 0, hoursGoal, status: "em_andamento" }, ...p.studies],
                }))
              }
              onIncrementStudy={(id) =>
                update((p) => ({
                  ...p,
                  studies: p.studies.map((s) => (s.id === id ? { ...s, hoursDone: s.hoursDone + 1 } : s)),
                }))
              }
              onDeleteStudy={(id) => update((p) => ({ ...p, studies: p.studies.filter((s) => s.id !== id) }))}
              onAddHabit={(name) =>
                update((p) => ({ ...p, habits: [{ id: `h-${Date.now()}`, name, streak: 1, doneToday: false }, ...p.habits] }))
              }
              onToggleHabit={(id) =>
                update((p) => ({
                  ...p,
                  habits: p.habits.map((h) =>
                    h.id === id
                      ? { ...h, doneToday: !h.doneToday, streak: h.doneToday ? Math.max(0, h.streak - 1) : h.streak + 1 }
                      : h,
                  ),
                }))
              }
              onDeleteHabit={(id) => update((p) => ({ ...p, habits: p.habits.filter((h) => h.id !== id) }))}
              onAddReminder={(title, when) =>
                update((p) => ({ ...p, reminders: [{ id: `r-${Date.now()}`, title, when, done: false }, ...p.reminders] }))
              }
              onToggleReminder={(id) =>
                update((p) => ({ ...p, reminders: p.reminders.map((r) => (r.id === id ? { ...r, done: !r.done } : r)) }))
              }
              onDeleteReminder={(id) => update((p) => ({ ...p, reminders: p.reminders.filter((r) => r.id !== id) }))}
            />
          </TabsContent>

          <TabsContent value="calendario">
            <SportsCalendar
              events={state.sports}
              onAddEvent={(ev: Omit<SportEvent, "id">) =>
                update((p) => ({ ...p, sports: [{ id: `sp-${Date.now()}`, ...ev }, ...p.sports] }))
              }
              onDeleteEvent={(id) => update((p) => ({ ...p, sports: p.sports.filter((e) => e.id !== id) }))}
            />
          </TabsContent>

          <TabsContent value="chat">
            <AraChat
              messages={state.chat}
              contextSummary={contextSummary}
              onMessagesChange={(updater) => update((p) => ({ ...p, chat: updater(p.chat) }))}
              onResetChat={() => update((p) => ({ ...p, chat: createInitialAraState().chat }))}
              onExecuteTool={handleExecuteTool}
            />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
