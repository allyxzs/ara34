import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import araMark from "@/assets/ara34-mark.jpg";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  type PromptInputMessage,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Tool, ToolContent, ToolHeader, ToolInput, ToolOutput } from "@/components/ai-elements/tool";
import { Button } from "@/components/ui/button";
import type { AraChatMessage, AraToolPart } from "@/lib/ara-store";

interface AraChatProps {
  messages: AraChatMessage[];
  contextSummary: string;
  onMessagesChange: (updater: (prev: AraChatMessage[]) => AraChatMessage[]) => void;
  onResetChat: () => void;
  onExecuteTool: (toolName: string, input: Record<string, unknown>) => Record<string, unknown>;
}

const QUICK_PROMPTS = [
  "Qual deve ser meu próximo passo agora?",
  "Organize minhas tarefas de hoje por prioridade",
  "Crie uma tarefa de revisar Norminette com prioridade alta",
];

export function AraChat({
  messages,
  contextSummary,
  onMessagesChange,
  onResetChat,
  onExecuteTool,
}: AraChatProps) {
  const [status, setStatus] = useState<"ready" | "submitted" | "streaming" | "error">("ready");
  const [inputText, setInputText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  const sendText = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || status === "submitted" || status === "streaming") return;

    const userMsg: AraChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      parts: [{ type: "text", text }],
    };
    const assistantId = `a-${Date.now() + 1}`;

    const historyPayload = [...messages, userMsg].map((m) => ({
      role: m.role,
      content: m.parts
        .filter((p): p is { type: "text"; text: string } => p.type === "text")
        .map((p) => p.text)
        .join("\n"),
    }));

    onMessagesChange((prev) => [...prev, userMsg]);
    setInputText("");
    setStatus("submitted");
    requestAnimationFrame(() => textareaRef.current?.focus());

    try {
      const res = await fetch("/api/ara-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: historyPayload, contextSummary }),
      });

      if (!res.ok || !res.body) {
        throw new Error("Falha ao conectar com a ARA.");
      }

      setStatus("streaming");
      onMessagesChange((prev) => [...prev, { id: assistantId, role: "assistant", parts: [] }]);

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.trim()) continue;
          const evt = JSON.parse(line) as
            | { type: "text-delta"; delta: string }
            | { type: "tool-call"; toolCallId: string; toolName: string; input: Record<string, unknown> }
            | { type: "error"; message: string }
            | { type: "done" };

          if (evt.type === "text-delta") {
            onMessagesChange((prev) =>
              prev.map((m) => {
                if (m.id !== assistantId) return m;
                const parts = [...m.parts];
                const last = parts[parts.length - 1];
                if (last && last.type === "text") {
                  parts[parts.length - 1] = { type: "text", text: last.text + evt.delta };
                } else {
                  parts.push({ type: "text", text: evt.delta });
                }
                return { ...m, parts };
              }),
            );
          } else if (evt.type === "tool-call") {
            const output = onExecuteTool(evt.toolName, evt.input);
            const toolPart: AraToolPart = {
              type: "tool-invocation",
              toolCallId: evt.toolCallId,
              toolName: evt.toolName,
              input: evt.input,
              output,
              state: "output-available",
            };
            onMessagesChange((prev) =>
              prev.map((m) => (m.id === assistantId ? { ...m, parts: [...m.parts, toolPart] } : m)),
            );
          } else if (evt.type === "error") {
            onMessagesChange((prev) =>
              prev.map((m) =>
                m.id === assistantId
                  ? { ...m, parts: [...m.parts, { type: "text", text: evt.message }] }
                  : m,
              ),
            );
            setStatus("error");
          }
        }
      }

      setStatus("ready");
    } catch {
      onMessagesChange((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          parts: [{ type: "text", text: "Não consegui responder agora. Verifique a conexão e tente de novo." }],
        },
      ]);
      setStatus("error");
    } finally {
      requestAnimationFrame(() => textareaRef.current?.focus());
    }
  };

  const handleSubmit = (message: PromptInputMessage) => {
    void sendText(message.text);
  };

  return (
    <div className="flex h-[560px] flex-col overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-2.5">
          <img
            src={araMark}
            alt="Emblema ARA 34"
            width={32}
            height={32}
            className="h-8 w-8 rounded-lg border border-primary/40 object-cover"
          />
          <div>
            <p className="font-display text-sm font-semibold leading-none text-foreground">Agente ARA</p>
            <p className="mt-1 text-xs text-primary">Online • Conectada à sua rotina 42</p>
          </div>
        </div>
        <Button type="button" size="sm" variant="ghost" onClick={onResetChat} className="h-8 gap-1.5 text-xs text-muted-foreground">
          <RotateCcw className="h-3.5 w-3.5" />
          Nova conversa
        </Button>
      </div>

      <Conversation className="min-h-0 flex-1">
        <ConversationContent className="gap-4 p-4">
          {messages.map((msg) => (
            <Message key={msg.id} from={msg.role}>
              <MessageContent
                className={
                  msg.role === "user"
                    ? "rounded-xl bg-chat-user px-3.5 py-2.5 text-sm font-medium text-chat-user-foreground"
                    : "bg-transparent p-0 text-sm text-foreground"
                }
              >
                {msg.parts.map((part, idx) => {
                  if (part.type === "text") {
                    return msg.role === "assistant" ? (
                      <MessageResponse key={`${msg.id}-t-${idx}`}>{part.text}</MessageResponse>
                    ) : (
                      <p key={`${msg.id}-t-${idx}`} className="whitespace-pre-wrap">
                        {part.text}
                      </p>
                    );
                  }
                  return (
                    <Tool key={part.toolCallId} defaultOpen={false} className="my-2">
                      <ToolHeader
                        title={part.toolName}
                        type="dynamic-tool"
                        toolName={part.toolName}
                        state={part.state}
                      />
                      <ToolContent>
                        <ToolInput input={part.input} />
                        <ToolOutput output={part.output} errorText={part.errorText} />
                      </ToolContent>
                    </Tool>
                  );
                })}
              </MessageContent>
            </Message>
          ))}
          {status === "submitted" && (
            <Message from="assistant">
              <MessageContent className="bg-transparent p-0">
                <Shimmer className="text-xs text-muted-foreground">ARA está organizando seu próximo passo...</Shimmer>
              </MessageContent>
            </Message>
          )}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>

      <div className="border-t border-border bg-background/60 p-3">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => void sendText(q)}
              disabled={status === "submitted" || status === "streaming"}
              className="rounded-full border border-border bg-card px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground disabled:opacity-50"
            >
              {q}
            </button>
          ))}
        </div>
        <PromptInput onSubmit={handleSubmit} className="rounded-lg border border-border bg-card">
          <PromptInputTextarea
            ref={textareaRef}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Peça para a ARA organizar suas tarefas ou sugerir o próximo passo..."
          />
          <PromptInputFooter className="justify-end">
            <PromptInputSubmit
              status={status}
              disabled={!inputText.trim() && status !== "streaming"}
            />
          </PromptInputFooter>
        </PromptInput>
      </div>
    </div>
  );
}