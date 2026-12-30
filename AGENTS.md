# AGENTS.md — `@simplishelf/threadcraft`

Canonical instructions for AI coding agents working in **ThreadCraft**.

## Overview

**ThreadCraft** (`@simplishelf/threadcraft`) is a composable, data-agnostic React conversation component library built on TypeScript, scoped SCSS Modules, CSS Container Queries, and **`@simplishelf/polyform`**.

- **Package:** `@simplishelf/threadcraft` (ESM, Vite library build + `tsc -p tsconfig.build.json`)
- **Showcase app:** `examples/vite` (`threadcraft-vite-example`, runs on port `7002`)
- **Theme palette:** Emerald (`#087d70` primary, `#066a60` hover, `#eef8f3` soft bg, `#c6e2d5` border, `#dce9df` divider, `#173e2c` dark ink)

## Commands

```bash
npm run build                               # vite build && tsc -p tsconfig.build.json
cd examples/vite && npx vite build          # build showcase app
cd examples/vite && npx vite --port 7002    # start showcase app
```

## Architecture

- `src/index.ts` — main library entry point (`SupportIssueThread`, `GitHubIssueThread`, `ReviewThread`, `AIBotChat`, `ChatThread`, `WhatsAppChat`, `GroupChat`, `ThreadedDiscussion`, `CommentThread`, `DiscussionHeader`, `CommentAttachments`, `ChatTypingIndicator`)
- `src/components/` — component implementations and scoped `*.module.scss` stylesheets
- `src/styles/chat.module.scss` — OpsCards-derived emerald discussion theme
- `examples/vite/src/components/` — standalone showcase demos loaded via `?raw`
- `examples/vite/secrets.example.json` — committed template for optional local keys (`groq`, `gemini`, `openai`, `giphy`)
- `examples/vite/secrets.json` — local-only gitignored API keys file (NEVER commit)

## Rules & Conventions

1. **Zero MUI / Zero OpsCards:** ThreadCraft MUST NOT depend on `@mui/*` or `@simplishelf/opscards`. Use only React, inline SVGs, scoped SCSS, and `@simplishelf/polyform` (buttons, `EmojiPicker`, `CommentComposer`, `SelectInput`, `PolyFormNavigation`, `PolyFormComponentCard`).
2. **Data-agnostic & user-prop driven:** Never hardcode sample/domain data inside `src/components/`. Pass everything via props; keep sample data strictly inside `examples/vite/src/components/*.tsx`.
3. **React Code = Preview:** Every showcase demo lives as a standalone file in `examples/vite/src/components/*.tsx` and is imported with `?raw` so the **React Code** tab always matches **Preview**.
4. **Reuse PolyForm in showcase:** Always use `PolyFormNavigation` (logo-only header, sticky sidebar, built-in `X`/menu toggle) and `PolyFormComponentCard` (compact `NavTabButtons` with icons, realistic Phone & Tablet bezels).
5. **Stylesheet order & Vite `optimizeDeps`:** Import `@simplishelf/polyform/style.css` before `@simplishelf/threadcraft/styles.css`. Keep `@simplishelf/polyform` and `@simplishelf/threadcraft` excluded from Vite `optimizeDeps` so dynamic `emojis-*.js` chunks load cleanly.
6. **Container Queries for responsiveness:** Use CSS Container Queries (`container-type: inline-size`) instead of relying solely on `@media`, so components adapt accurately inside `390px` Phone and `768px` Tablet preview frames.
7. **Isolated scrolling:** Scroll inner message containers via `scrollTop = scrollHeight` — never call `scrollIntoView()`, which jumps the outer browser page.
8. **Direct downloads:** Render attachment links with `download={file.name}` and without `target="_blank"`.
9. **Non-clipping popovers:** Position reaction/GIF/emoji pickers inside scrollable containers with `position: fixed; z-index: 10000;` so they never clip.
10. **Secrets protection:** `examples/vite/secrets.json` is gitignored. Never commit API keys.
11. **Verify before done:** Run `npm run build` and `cd examples/vite && npx vite build`.

## AI Workflows

- **Standard layout:** `AGENTS.md` (single source of truth) + `.agents/` (`agents/`, `gsd/`, `skills/`, `workflows/`).
- **GSD methodology:** See `.agents/gsd/PROJECT_RULES.md`, `.agents/gsd/GSD-STYLE.md`, `.agents/gsd/`, `.agents/workflows/`, and `.agents/gsd/adapters/`.
- **Caveman (token-saving mode):** See `.agents/skills/caveman/SKILL.md`.
- **Graphify:** Generated graph output lives in `graphify-out/` (tracked in git for AI traversal).
