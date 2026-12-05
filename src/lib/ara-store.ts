export type TaskPriority = "alta" | "media" | "baixa";

export interface TaskItem {
  id: string;
  title: string;
  category: "42" | "pessoal" | "projeto";
  priority: TaskPriority;
  done: boolean;
}

export interface StudyBlock {
  id: string;
  project: string;
  topic: string;
  hoursDone: number;
  hoursGoal: number;
  status: "em_andamento" | "revisao" | "concluido";
}

export interface HabitItem {
  id: string;
  name: string;
  streak: number;
  doneToday: boolean;
}

export interface ReminderItem {
  id: string;
  title: string;
  when: string;
  done: boolean;
}

export interface SportEvent {
  id: string;
  sport: "f1" | "futebol";
  title: string;
  competition: string;
  dateLabel: string;
  time: string;
  highlight?: boolean;
}

export interface AraToolPart {
  type: "tool-invocation";
  toolCallId: string;
  toolName: string;
  input: Record<string, unknown>;
  output?: Record<string, unknown>;
  state: "input-available" | "output-available" | "output-error";
  errorText?: string;
}

export interface AraChatMessage {
  id: string;
  role: "user" | "assistant";
  parts: Array<{ type: "text"; text: string } | AraToolPart>;
}

export interface AraState {
  tasks: TaskItem[];
  studies: StudyBlock[];
  habits: HabitItem[];
  reminders: ReminderItem[];
  sports: SportEvent[];
  chat: AraChatMessage[];
}

export const STORAGE_KEY = "ara34_state_v1";

export function createInitialAraState(): AraState {
  return {
    tasks: [
      { id: "t1", title: "Finalizar parser de pipes no minishell", category: "42", priority: "alta", done: false },
      { id: "t2", title: "Fazer 2 avaliações peer-to-peer no cluster", category: "42", priority: "media", done: true },
      { id: "t3", title: "Revisar ponteiros e vazamento com Valgrind", category: "projeto", priority: "alta", done: false },
      { id: "t4", title: "Separar resumo de redes para amanhã", category: "pessoal", priority: "baixa", done: false },
    ],
    studies: [
      { id: "s1", project: "minishell", topic: "Redirecionamentos e sinais", hoursDone: 6, hoursGoal: 10, status: "em_andamento" },
      { id: "s2", project: "CPP Module 01", topic: "Referências e alocação", hoursDone: 4, hoursGoal: 6, status: "revisao" },
      { id: "s3", project: "NetPractice", topic: "Sub-redes e roteamento", hoursDone: 5, hoursGoal: 5, status: "concluido" },
    ],
    habits: [
      { id: "h1", name: "2h de código focado sem distrações", streak: 6, doneToday: true },
      { id: "h2", name: "Hidratação (2L de água)", streak: 9, doneToday: false },
      { id: "h3", name: "Alongamento após o cluster", streak: 4, doneToday: false },
      { id: "h4", name: "Commit diário com revisão", streak: 11, doneToday: true },
    ],
    reminders: [
      { id: "r1", title: "Avaliação de minishell com colega", when: "Hoje, 16:30", done: false },
      { id: "r2", title: "Classificação F1 — GP de Abu Dhabi", when: "Sáb, 11:00", done: false },
      { id: "r3", title: "Enviar log semanal da 42", when: "Dom, 20:00", done: false },
    ],
    sports: [
      { id: "sp1", sport: "f1", title: "GP de Abu Dhabi — Classificação", competition: "Fórmula 1", dateLabel: "Sáb, 05 Dez", time: "11:00", highlight: true },
      { id: "sp2", sport: "f1", title: "GP de Abu Dhabi — Corrida", competition: "Fórmula 1", dateLabel: "Dom, 06 Dez", time: "10:00", highlight: true },
      { id: "sp3", sport: "futebol", title: "Flamengo x Palmeiras", competition: "Brasileirão", dateLabel: "Dom, 06 Dez", time: "16:00", highlight: true },
      { id: "sp4", sport: "futebol", title: "Barcelona x Atlético de Madrid", competition: "La Liga", dateLabel: "Ter, 08 Dez", time: "17:00" },
    ],
    chat: [
      {
        id: "welcome-ara",
        role: "assistant",
        parts: [
          {
            type: "text",
            text: "Oi! Sou a **ARA**, sua agente pessoal no **ARA 34**. Já li suas tarefas, seu plano de estudos da 42, hábitos e o calendário de F1 e futebol.\n\nPosso organizar seu dia, criar tarefas ou lembretes direto no painel e sugerir seu próximo passo. O que vamos priorizar agora?",
          },
        ],
      },
    ],
  };
}

export function loadAraState(): AraState {
  if (typeof window === "undefined") return createInitialAraState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialAraState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<AraState>;
    const fallback = createInitialAraState();
    return {
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : fallback.tasks,
      studies: Array.isArray(parsed.studies) ? parsed.studies : fallback.studies,
      habits: Array.isArray(parsed.habits) ? parsed.habits : fallback.habits,
      reminders: Array.isArray(parsed.reminders) ? parsed.reminders : fallback.reminders,
      sports: Array.isArray(parsed.sports) ? parsed.sports : fallback.sports,
      chat: Array.isArray(parsed.chat) ? parsed.chat : fallback.chat,
    };
  } catch {
    return createInitialAraState();
  }
}

export function saveAraState(state: AraState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}