<div align="center">

<img src="src/assets/ara34-mark.jpg" alt="Logo ARA 34" width="140" />

# ARA 34

### Sua agente pessoal para organizar código na 42, hábitos, F1 e futebol.

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=000000)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-000000?style=for-the-badge&logo=shadcnui&logoColor=white)
![pt-BR](https://img.shields.io/badge/idioma-pt--BR-009739?style=for-the-badge)

[✨ Ver o app no Lovable](https://id-preview--23d62d64-5749-4123-a996-38bbdcf4dc94.lovable.app) &nbsp;•&nbsp; [🛠️ Abrir no editor Lovable](https://lovable.dev/projects/23d62d64-5749-4123-a996-38bbdcf4dc94)

</div>

---

## 🤖 O que é o ARA 34?

O **ARA 34** é um aplicativo web com uma **agente pessoal inteligente** — a **ARA** — criada para organizar a rotina de uma estudante de tecnologia da **42**.

Ela não é só um painel bonitinho: a ARA **lê a sua rotina** — tarefas do dia, plano de estudos, hábitos, lembretes e até o calendário de Fórmula 1 e futebol — e **conversa com você** para organizar tudo e sugerir o próximo passo.

> 💬 *“Oi! Sou a ARA, sua agente pessoal no ARA 34. Já li suas tarefas, seu plano de estudos da 42, hábitos e o calendário de F1 e futebol. O que vamos priorizar agora?”*

Tudo fica salvo **localmente no navegador** — seus dados são seus, sem conta e sem nuvem.

---

## ✨ O que a ARA faz por você

| Recurso | Como funciona |
| --- | --- |
| 📋 **Tarefas do dia** | Crie, conclua e exclua tarefas com prioridade (alta, média, baixa) e categoria (42, pessoal, projeto) |
| 📚 **Plano de estudos 42** | Acompanhe projetos como minishell, CPP Module 01 e NetPractice com horas feitas e meta |
| 🔁 **Hábitos** | Marque o hábito do dia e acompanhe a sequência (streak) de cada um |
| ⏰ **Lembretes** | Avaliações, classificações da F1 e compromissos da semana sempre à vista |
| 📊 **Gráficos de progresso** | Progresso do dia e horas de estudo em gráficos simples e diretos |
| 🏎️⚽ **Calendário F1 & Futebol** | Próximas corridas e jogos com data, hora e competição — e você pode adicionar os seus |
| 💬 **Chat com a ARA** | Peça para ela criar tarefas, concluir itens, salvar lembretes e sugerir o próximo passo |

### 🧠 A ARA age de verdade

No chat, a agente usa **ferramentas** ligadas ao painel:

- `criar_tarefa` — cria uma tarefa nova direto no seu painel
- `concluir_tarefa` — marca uma tarefa como feita
- `criar_lembrete` — salva um lembrete com data e hora

Você fala, ela organiza. Simples assim.

---

## 🎬 Demonstração

![Demonstração do ARA 34](docs/demo.gif)

---

## 🖼️ Prints do app

### Painel do dia

![Painel do ARA 34 com tarefas, estudos e gráficos de progresso](docs/screenshot-home.png)

- **Tela inicial** com o nome ARA 34 em destaque, resumo de tarefas, hábitos e o próximo evento
- **Progresso do Dia** e **Horas de Estudo 42** em gráficos
- **Tarefas do Dia** e **Plano de Estudos 42** lado a lado, prontos para usar

---

## 🎨 Visual

- 🌑 Tema escuro moderno, feito para longas sessões de código
- 🟢 Detalhes em **verde neon** e 🟠 **laranja** — as cores da ARA
- 📱 Responsivo: funciona bem no computador e no celular
- 🧩 Componentes com **shadcn/ui** e ícones **Lucide**

---

## 🧱 Por dentro do app

```
src/
├── assets/
│   └── ara34-mark.jpg        # marca da ARA 34
├── components/
│   ├── ai-elements/          # elementos do chat com IA
│   ├── ara/
│   │   ├── AraChat.tsx       # chat com a agente ARA
│   │   ├── ProgressCharts.tsx# gráficos de progresso
│   │   ├── RoutineModules.tsx# tarefas, estudos, hábitos e lembretes
│   │   └── SportsCalendar.tsx# calendário de F1 e futebol
│   └── ui/                   # componentes shadcn/ui
├── lib/
│   └── ara-store.ts          # estado do app + salvamento local
├── routes/
│   ├── api/
│   │   └── ara-chat.ts       # rota da agente ARA
│   └── index.tsx             # tela principal
└── styles.css                # estilos e tema
```

## 🛠️ Tecnologias

- **React 19** + **TypeScript**
- **TanStack Start** (roteamento e servidor)
- **Tailwind CSS 4** + **shadcn/ui**
- **Recharts** para os gráficos
- **Lovable AI Gateway** para a agente ARA
- **Vite** + **Vitest**

---

<div align="center">

### Feito com 💚🧡 por [allyxzs](https://github.com/allyxzs)

**ARA 34** — organize o dia, estude na 42 e não perca nenhuma corrida. 🏁

</div>
