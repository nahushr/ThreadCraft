<p align="center">
  <img src="assets/threadcraft-logo.png" alt="ThreadCraft" width="420" />
</p>

<p align="center">
  Composable, data-agnostic React conversation components built with TypeScript, CSS Container Queries, and <strong>@simplishelf/polyform</strong>.
</p>

<p align="center">
  <a href="https://stackblitz.com/github/nahushr/ThreadCraft?file=examples/vite/src/App.tsx"><img alt="Open in StackBlitz" src="https://img.shields.io/badge/StackBlitz-try%20online-1389FD?style=flat-square" /></a>
  <img alt="React 18+" src="https://img.shields.io/badge/React-18%2B-61DAFB?style=flat-square&logo=react&logoColor=111827" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-types%20included-3178C6?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-087d70?style=flat-square" />
</p>

## Why ThreadCraft?

Every modern app ends up rebuilding the same conversation mechanics—nested reply trees, pinned composers, emoji pickers, attachments, search, pagination, and mobile drawers. **ThreadCraft** ships all of them in one clean, data-agnostic React package powered by `@simplishelf/polyform` with zero Material UI dependency inside ThreadCraft itself.

## Components

| Component | Highlights |
| --- | --- |
| **`SupportIssueThread`** | Nested issue/ticket threads, emerald cards, reactions, downloadable attachments, pinned composer, and paginated loading. |
| **`ReviewThread`** | Product reviews with star ratings, verified badges, photo previews, store replies, most-recent-first sorting, and Load more pagination. |
| **`AIBotChat`** | Multi-session AI workspace with chat history, inline rename/delete, PolyForm provider & model dropdowns (Groq, Gemini, OpenAI), context meter, and usage modal. |
| **`ChatThread`** | Support chat thread with custom tinted backgrounds, attachments, emoji picker, and typing indicators. |
| **`WhatsAppChat`** | Two-pane messenger built for scale (100 contacts × 1,000 messages), `All`/`Unread` tabs, full-history message search, reply quoting, emoji reactions, Giphy GIFs, attachments, and mobile back navigation. |
| **`GroupChat`** | Team room with toggleable members drawer, role badges, `@mention` member tagging with pill highlights, reply quoting, emoji reactions, and paginated Load more history. |

## Install

```bash
npm install @simplishelf/threadcraft @simplishelf/polyform
```

## Quick Start

```tsx
import "@simplishelf/polyform/style.css";
import "@simplishelf/threadcraft/styles.css";
import { SupportIssueThread } from "@simplishelf/threadcraft";

export function Example({ data }) {
  return (
    <SupportIssueThread
      data={data}
      currentUser="Alex Morgan"
      showHeader={false}
      showStreamHeading={false}
      onSubmitComment={async (payload) => {
        console.info("Submitted:", payload);
      }}
    />
  );
}
```

## Local API Keys (`secrets.json`)

The **AIBotChat** and **WhatsAppChat** (GIFs) examples read optional keys from `examples/vite/secrets.json` (gitignored so keys are never committed):

1. Copy or rename `examples/vite/secrets.example.json` to `examples/vite/secrets.json`:
   ```bash
   cp examples/vite/secrets.example.json examples/vite/secrets.json
   ```
2. Add keys for any providers you want to enable:
   ```json
   {
     "groq": "gsk_...",
     "gemini": "AIza...",
     "openai": "sk-...",
     "giphy": "..."
   }
   ```
3. Restart or refresh the example app (`http://localhost:7002/`). Empty keys fall back gracefully to preview mode.

## License

[MIT](./LICENSE)
