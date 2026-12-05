import { useState } from "react";
import { Bell, BookOpen, CheckCircle2, Circle, Flame, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import type { HabitItem, ReminderItem, StudyBlock, TaskItem, TaskPriority } from "@/lib/ara-store";

interface RoutineModulesProps {
  tasks: TaskItem[];
  studies: StudyBlock[];
  habits: HabitItem[];
  reminders: ReminderItem[];
  onAddTask: (title: string, category: TaskItem["category"], priority: TaskPriority) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onAddStudy: (project: string, topic: string, hoursGoal: number) => void;
  onIncrementStudy: (id: string) => void;
  onDeleteStudy: (id: string) => void;
  onAddHabit: (name: string) => void;
  onToggleHabit: (id: string) => void;
  onDeleteHabit: (id: string) => void;
  onAddReminder: (title: string, when: string) => void;
  onToggleReminder: (id: string) => void;
  onDeleteReminder: (id: string) => void;
}

export function RoutineModules({
  tasks,
  studies,
  habits,
  reminders,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onAddStudy,
  onIncrementStudy,
  onDeleteStudy,
  onAddHabit,
  onToggleHabit,
  onDeleteHabit,
  onAddReminder,
  onToggleReminder,
  onDeleteReminder,
}: RoutineModulesProps) {
  const [taskTitle, setTaskTitle] = useState("");
  const [taskPriority, setTaskPriority] = useState<TaskPriority>("media");
  const [studyProject, setStudyProject] = useState("");
  const [studyTopic, setStudyTopic] = useState("");
  const [studyGoal, setStudyGoal] = useState("6");
  const [habitName, setHabitName] = useState("");
  const [remTitle, setRemTitle] = useState("");
  const [remWhen, setRemWhen] = useState("");

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* Tarefas do dia */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold">Tarefas do Dia</CardTitle>
            <span className="font-mono text-xs text-primary">
              {tasks.filter((t) => t.done).length}/{tasks.length} feitas
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!taskTitle.trim()) return;
              onAddTask(taskTitle.trim(), "42", taskPriority);
              setTaskTitle("");
            }}
            className="flex gap-2"
          >
            <Input placeholder="Nova tarefa de hoje..." value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} />
            <select
              aria-label="Prioridade"
              value={taskPriority}
              onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}
              className="h-9 rounded-md border border-input bg-background px-2 text-xs text-foreground"
            >
              <option value="alta">Alta</option>
              <option value="media">Média</option>
              <option value="baixa">Baixa</option>
            </select>
            <Button type="submit" size="icon" aria-label="Adicionar tarefa" className="shrink-0">
              <Plus className="h-4 w-4" />
            </Button>
          </form>
          <div className="space-y-2">
            {tasks.map((task) => (
              <div key={task.id} className="flex items-center justify-between gap-2 rounded-lg border border-border/80 bg-background/50 px-3 py-2">
                <button type="button" onClick={() => onToggleTask(task.id)} className="flex flex-1 items-center gap-2.5 text-left">
                  {task.done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-muted-foreground" />
                  )}
                  <span className={task.done ? "text-sm text-muted-foreground line-through" : "text-sm text-foreground"}>
                    {task.title}
                  </span>
                </button>
                <div className="flex items-center gap-1.5">
                  <Badge variant={task.priority === "alta" ? "destructive" : "secondary"} className="text-[10px]">
                    {task.priority}
                  </Badge>
                  <Button type="button" size="icon" variant="ghost" aria-label="Excluir tarefa" onClick={() => onDeleteTask(task.id)} className="h-7 w-7 text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Plano de estudos 42 */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <BookOpen className="h-4 w-4 text-primary" />
              Plano de Estudos 42
            </CardTitle>
            <span className="font-mono text-xs text-orange">{studies.length} blocos</span>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const parsedGoal = Math.max(1, Number(studyGoal) || 4);
              if (!studyProject.trim()) return;
              onAddStudy(studyProject.trim(), studyTopic.trim() || "Prática no cluster", parsedGoal);
              setStudyProject("");
              setStudyTopic("");
            }}
            className="grid gap-2 sm:grid-cols-[1fr_1fr_72px_auto]"
          >
            <Input placeholder="Projeto (ex: philosophers)" value={studyProject} onChange={(e) => setStudyProject(e.target.value)} />
            <Input placeholder="Foco do estudo" value={studyTopic} onChange={(e) => setStudyTopic(e.target.value)} />
            <Input type="number" min={1} max={100} aria-label="Meta de horas" value={studyGoal} onChange={(e) => setStudyGoal(e.target.value)} />
            <Button type="submit" size="icon" aria-label="Adicionar bloco de estudo" className="shrink-0">
              <Plus className="h-4 w-4" />
            </Button>
          </form>
          <div className="space-y-2.5">
            {studies.map((s) => {
              const pct = Math.min(100, Math.round((s.hoursDone / Math.max(1, s.hoursGoal)) * 100));
              return (
                <div key={s.id} className="space-y-2 rounded-lg border border-border/80 bg-background/50 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-sm font-semibold text-foreground">{s.project}</p>
                      <p className="text-xs text-muted-foreground">{s.topic}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Button type="button" size="sm" variant="secondary" onClick={() => onIncrementStudy(s.id)} className="h-7 px-2 font-mono text-xs">
                        +1h
                      </Button>
                      <Button type="button" size="icon" variant="ghost" aria-label="Excluir estudo" onClick={() => onDeleteStudy(s.id)} className="h-7 w-7 text-muted-foreground hover:text-destructive">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Progress value={pct} className="h-2 flex-1" />
                    <span className="font-mono text-xs text-muted-foreground">
                      {s.hoursDone}/{s.hoursGoal}h
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Hábitos */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <Flame className="h-4 w-4 text-orange" />
              Hábitos Diários
            </CardTitle>
            <span className="font-mono text-xs text-primary">
              {habits.filter((h) => h.doneToday).length}/{habits.length} hoje
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!habitName.trim()) return;
              onAddHabit(habitName.trim());
              setHabitName("");
            }}
            className="flex gap-2"
          >
            <Input placeholder="Novo hábito..." value={habitName} onChange={(e) => setHabitName(e.target.value)} />
            <Button type="submit" size="icon" aria-label="Adicionar hábito" className="shrink-0">
              <Plus className="h-4 w-4" />
            </Button>
          </form>
          <div className="space-y-2">
            {habits.map((h) => (
              <div key={h.id} className="flex items-center justify-between gap-2 rounded-lg border border-border/80 bg-background/50 px-3 py-2">
                <button type="button" onClick={() => onToggleHabit(h.id)} className="flex flex-1 items-center gap-2.5 text-left">
                  {h.doneToday ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-muted-foreground" />
                  )}
                  <span className={h.doneToday ? "text-sm text-primary" : "text-sm text-foreground"}>{h.name}</span>
                </button>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-xs text-orange">{h.streak}d</span>
                  <Button type="button" size="icon" variant="ghost" aria-label="Excluir hábito" onClick={() => onDeleteHabit(h.id)} className="h-7 w-7 text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Lembretes */}
      <Card className="border-border bg-card">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base font-semibold">
              <Bell className="h-4 w-4 text-orange" />
              Lembretes
            </CardTitle>
            <span className="font-mono text-xs text-muted-foreground">
              {reminders.filter((r) => !r.done).length} ativos
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!remTitle.trim()) return;
              onAddReminder(remTitle.trim(), remWhen.trim() || "Hoje");
              setRemTitle("");
              setRemWhen("");
            }}
            className="grid gap-2 sm:grid-cols-[1fr_130px_auto]"
          >
            <Input placeholder="Novo lembrete..." value={remTitle} onChange={(e) => setRemTitle(e.target.value)} />
            <Input placeholder="Quando?" value={remWhen} onChange={(e) => setRemWhen(e.target.value)} />
            <Button type="submit" size="icon" aria-label="Adicionar lembrete" className="shrink-0">
              <Plus className="h-4 w-4" />
            </Button>
          </form>
          <div className="space-y-2">
            {reminders.map((r) => (
              <div key={r.id} className="flex items-center justify-between gap-2 rounded-lg border border-border/80 bg-background/50 px-3 py-2">
                <button type="button" onClick={() => onToggleReminder(r.id)} className="flex flex-1 items-center justify-between gap-2 text-left">
                  <span className={r.done ? "text-sm text-muted-foreground line-through" : "text-sm text-foreground"}>{r.title}</span>
                  <span className="shrink-0 font-mono text-xs text-orange">{r.when}</span>
                </button>
                <Button type="button" size="icon" variant="ghost" aria-label="Excluir lembrete" onClick={() => onDeleteReminder(r.id)} className="h-7 w-7 text-muted-foreground hover:text-destructive">
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}