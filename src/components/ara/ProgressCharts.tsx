import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { HabitItem, StudyBlock, TaskItem } from "@/lib/ara-store";

interface ProgressChartsProps {
  tasks: TaskItem[];
  studies: StudyBlock[];
  habits: HabitItem[];
}

export function ProgressCharts({ tasks, studies, habits }: ProgressChartsProps) {
  const tasksDone = tasks.filter((t) => t.done).length;
  const tasksPct = tasks.length > 0 ? Math.round((tasksDone / tasks.length) * 100) : 0;

  const totalHoursDone = studies.reduce((acc, s) => acc + s.hoursDone, 0);
  const totalHoursGoal = studies.reduce((acc, s) => acc + s.hoursGoal, 0);
  const studyPct = totalHoursGoal > 0 ? Math.min(100, Math.round((totalHoursDone / totalHoursGoal) * 100)) : 0;

  const habitsDone = habits.filter((h) => h.doneToday).length;
  const habitsPct = habits.length > 0 ? Math.round((habitsDone / habits.length) * 100) : 0;

  const summaryData = [
    { name: "Tarefas", valor: tasksPct, color: "var(--chart-1)" },
    { name: "Estudos 42", valor: studyPct, color: "var(--chart-2)" },
    { name: "Hábitos", valor: habitsPct, color: "var(--chart-1)" },
  ];

  const studyChartData = studies.map((s) => ({
    name: s.project.length > 11 ? `${s.project.slice(0, 11)}…` : s.project,
    feito: s.hoursDone,
    meta: s.hoursGoal,
  }));

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card className="border-border bg-card">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold">Progresso do Dia</CardTitle>
            <span className="font-mono text-xs text-primary">
              {Math.round((tasksPct + studyPct + habitsPct) / 3)}% geral
            </span>
          </div>
        </CardHeader>
        <CardContent className="h-52 pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={summaryData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ fill: "color-mix(in oklab, var(--muted) 40%, transparent)" }}
                contentStyle={{
                  backgroundColor: "var(--popover)",
                  borderColor: "var(--border)",
                  borderRadius: "8px",
                  color: "var(--foreground)",
                  fontSize: "12px",
                }}
                formatter={(value: number) => [`${value}%`, "Concluído"]}
              />
              <Bar dataKey="valor" radius={[6, 6, 0, 0]} maxBarSize={44}>
                {summaryData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="border-border bg-card">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold">Horas de Estudo 42</CardTitle>
            <span className="font-mono text-xs text-orange">
              {totalHoursDone}h / {totalHoursGoal}h
            </span>
          </div>
        </CardHeader>
        <CardContent className="h-52 pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={studyChartData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ fill: "color-mix(in oklab, var(--muted) 40%, transparent)" }}
                contentStyle={{
                  backgroundColor: "var(--popover)",
                  borderColor: "var(--border)",
                  borderRadius: "8px",
                  color: "var(--foreground)",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="feito" name="Horas feitas" fill="var(--chart-1)" radius={[6, 6, 0, 0]} maxBarSize={32} />
              <Bar dataKey="meta" name="Meta (h)" fill="var(--chart-2)" radius={[6, 6, 0, 0]} maxBarSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}