import { useState } from "react";
import { Calendar, Flag, Plus, Trash2, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import type { SportEvent } from "@/lib/ara-store";

interface SportsCalendarProps {
  events: SportEvent[];
  onAddEvent: (event: Omit<SportEvent, "id">) => void;
  onDeleteEvent: (id: string) => void;
}

export function SportsCalendar({ events, onAddEvent, onDeleteEvent }: SportsCalendarProps) {
  const [filter, setFilter] = useState<"todos" | "f1" | "futebol">("todos");
  const [sport, setSport] = useState<"f1" | "futebol">("f1");
  const [title, setTitle] = useState("");
  const [competition, setCompetition] = useState("");
  const [dateLabel, setDateLabel] = useState("");
  const [time, setTime] = useState("");

  const filtered = filter === "todos" ? events : events.filter((e) => e.sport === filter);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !dateLabel.trim()) return;
    onAddEvent({
      sport,
      title: title.trim(),
      competition: competition.trim() || (sport === "f1" ? "Fórmula 1" : "Futebol"),
      dateLabel: dateLabel.trim(),
      time: time.trim() || "A definir",
    });
    setTitle("");
    setCompetition("");
    setDateLabel("");
    setTime("");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Calendário de F1 & Futebol</h2>
          <p className="text-sm text-muted-foreground">Acompanhe corridas e jogos sem perder o ritmo dos estudos.</p>
        </div>
        <div className="flex gap-1.5 rounded-lg border border-border bg-card p-1">
          {(["todos", "f1", "futebol"] as const).map((tab) => (
            <Button
              key={tab}
              type="button"
              size="sm"
              variant={filter === tab ? "default" : "ghost"}
              onClick={() => setFilter(tab)}
              className="h-8 px-3 text-xs"
            >
              {tab === "todos" ? "Todos" : tab === "f1" ? "Fórmula 1" : "Futebol"}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {filtered.map((ev) => (
          <Card key={ev.id} className="border-border bg-card">
            <CardContent className="flex items-start justify-between gap-3 p-4">
              <div className="flex items-start gap-3">
                <div
                  className={
                    ev.sport === "f1"
                      ? "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-orange/15 text-orange"
                      : "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary"
                  }
                >
                  {ev.sport === "f1" ? <Flag className="h-4 w-4" /> : <Trophy className="h-4 w-4" />}
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={ev.sport === "f1" ? "secondary" : "outline"} className="text-[11px]">
                      {ev.competition}
                    </Badge>
                    <span className="font-mono text-xs text-muted-foreground">
                      {ev.dateLabel} • {ev.time}
                    </span>
                  </div>
                  <p className="font-medium leading-snug text-foreground">{ev.title}</p>
                </div>
              </div>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label={`Remover ${ev.title}`}
                onClick={() => onDeleteEvent(ev.id)}
                className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-border bg-card">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <Calendar className="h-4 w-4 text-orange" />
            Adicionar corrida ou jogo
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            <select
              aria-label="Esporte"
              value={sport}
              onChange={(e) => setSport(e.target.value as "f1" | "futebol")}
              className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground"
            >
              <option value="f1">Fórmula 1</option>
              <option value="futebol">Futebol</option>
            </select>
            <Input placeholder="Ex: GP do Brasil ou Corinthians x São Paulo" value={title} onChange={(e) => setTitle(e.target.value)} />
            <Input placeholder="Competição (opcional)" value={competition} onChange={(e) => setCompetition(e.target.value)} />
            <Input placeholder="Data (ex: Dom, 13 Dez)" value={dateLabel} onChange={(e) => setDateLabel(e.target.value)} />
            <div className="flex gap-2">
              <Input placeholder="Hora (16:00)" value={time} onChange={(e) => setTime(e.target.value)} />
              <Button type="submit" size="icon" aria-label="Adicionar evento" className="shrink-0">
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}