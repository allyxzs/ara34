import { createFileRoute } from "@tanstack/react-router";
import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";

interface IncomingMessage {
  role: "user" | "assistant";
  content: string;
}

interface IncomingBody {
  messages: IncomingMessage[];
  contextSummary?: string;
}

const ARA_INSTRUCTIONS = `Você é a ARA, a agente pessoal inteligente do app ARA 34, criada para uma estudante de tecnologia da 42.
Responda sempre em português do Brasil (pt-BR), de forma objetiva, acolhedora e prática.
Você tem acesso ao resumo atual da rotina dela (tarefas do dia, plano de estudos da 42, hábitos, lembretes e calendário de Fórmula 1 e futebol).
Use as ferramentas disponíveis sempre que a usuária pedir para criar uma tarefa, concluir uma tarefa ou criar um lembrete — e também sugira sempre um próximo passo concreto e acionável.
Mantenha as respostas bem estruturadas em markdown curto (listas, negrito) sem textões desnecessários.`;

export const Route = createFileRoute("/api/ara-chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: IncomingBody;
        try {
          body = (await request.json()) as IncomingBody;
        } catch {
          return new Response(JSON.stringify({ error: "Corpo inválido" }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
          });
        }

        const history = Array.isArray(body.messages) ? body.messages : [];
        const instructions = body.contextSummary
          ? `${ARA_INSTRUCTIONS}\n\nResumo atual da rotina:\n${body.contextSummary}`
          : ARA_INSTRUCTIONS;

        const input = history.map((m) => ({
          role: m.role,
          content: m.content,
        }));

        const encoder = new TextEncoder();

        const stream = new ReadableStream<Uint8Array>({
          async start(controller) {
            const send = (payload: Record<string, unknown>) => {
              controller.enqueue(encoder.encode(`${JSON.stringify(payload)}\n`));
            };

            try {
              const responseStream = await streamResponse({
                model: "openai/gpt-6-astra",
                instructions,
                input,
                tools: [
                  {
                    type: "function",
                    name: "criar_tarefa",
                    description: "Adiciona uma nova tarefa do dia no painel do ARA 34.",
                    strict: true,
                    parameters: {
                      type: "object",
                      properties: {
                        title: { type: "string", description: "Título curto da tarefa" },
                        category: {
                          type: "string",
                          enum: ["42", "pessoal", "projeto"],
                          description: "Categoria da tarefa",
                        },
                        priority: {
                          type: "string",
                          enum: ["alta", "media", "baixa"],
                          description: "Prioridade da tarefa",
                        },
                      },
                      required: ["title", "category", "priority"],
                      additionalProperties: false,
                    },
                  },
                  {
                    type: "function",
                    name: "concluir_tarefa",
                    description: "Marca uma tarefa existente como concluída pelo trecho do título.",
                    strict: true,
                    parameters: {
                      type: "object",
                      properties: {
                        titleMatch: {
                          type: "string",
                          description: "Parte do título da tarefa a marcar como concluída",
                        },
                      },
                      required: ["titleMatch"],
                      additionalProperties: false,
                    },
                  },
                  {
                    type: "function",
                    name: "criar_lembrete",
                    description: "Cria um novo lembrete na rotina do ARA 34.",
                    strict: true,
                    parameters: {
                      type: "object",
                      properties: {
                        title: { type: "string", description: "Descrição do lembrete" },
                        when: { type: "string", description: "Data ou horário, ex: Hoje, 19:00" },
                      },
                      required: ["title", "when"],
                      additionalProperties: false,
                    },
                  },
                ],
              });

              for await (const event of responseStream) {
                if (event.type === "response.output_text.delta" && typeof event.delta === "string") {
                  send({ type: "text-delta", delta: event.delta });
                } else if (
                  event.type === "response.output_item.done" &&
                  event.item &&
                  event.item.type === "function_call"
                ) {
                  let parsedInput: Record<string, unknown> = {};
                  try {
                    parsedInput = JSON.parse(event.item.arguments) as Record<string, unknown>;
                  } catch {
                    parsedInput = {};
                  }
                  send({
                    type: "tool-call",
                    toolCallId: event.item.call_id,
                    toolName: event.item.name,
                    input: parsedInput,
                  });
                }
              }

              send({ type: "done" });
            } catch (err) {
              const message =
                err instanceof GatewayError
                  ? `Não foi possível falar com a ARA agora (${err.code}). Tente novamente em instantes.`
                  : "Ocorreu um erro ao responder. Tente novamente.";
              send({ type: "error", message });
            } finally {
              controller.close();
            }
          },
        });

        return new Response(stream, {
          headers: {
            "Content-Type": "application/x-ndjson; charset=utf-8",
            "Cache-Control": "no-cache",
          },
        });
      },
    },
  },
});