# Lexical Rich Text Editor

A rich text editor built with [Lexical](https://lexical.dev) and [Next.js](https://nextjs.org). It provides a toolbar for formatting, block types, lists, and alignment, with undo/redo and a JSON state report for debugging or persistence.

## Features

- **Block types** — Normal (paragraph), H1, H2, H3
- **Text formatting** — Bold, italic, underline, strikethrough
- **Lists** — Bullet and numbered lists (toggle on/off)
- **Alignment** — Left, center, right, justify
- **History** — Undo and redo
- **HTML import** — Paste or load HTML; inline styles for font size, background color, and text color are preserved (within allowed ranges)
- **Report** — “Report” button outputs the current editor state as JSON for inspection or saving

## Tech stack

- **Lexical** (v0.41) — extensible text editor framework
- **Next.js** 14 (App Router)
- **React** 18
- **TypeScript**
- **Tailwind CSS**
- **react-icons** — Material Design icons for the toolbar

## Prerequisites

- Node.js 18+
- npm, yarn, pnpm, or bun

## Getting started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

| Command        | Description                |
|----------------|----------------------------|
| `npm run dev`  | Start dev server (Next.js) |
| `npm run build`| Build for production       |
| `npm run start`| Start production server    |
| `npm run lint` | Run ESLint                 |

## Project structure

```
app/
├── components/
│   ├── RichTextEditor.tsx   # Main editor: composer, plugins, config
│   ├── theme.ts             # Lexical theme class names
│   ├── styleConfig.ts       # Allowed font size & color for HTML import
│   ├── editor.css           # Editor and toolbar styles
│   └── plugins/
│       └── ToolbarPlugin.tsx # Toolbar UI and format/block commands
├── layout.tsx
├── page.tsx
└── globals.css
```

### Key pieces

- **`RichTextEditor`** — Wires up `LexicalComposer` with `RichTextPlugin`, `ContentEditable`, `HistoryPlugin`, `ListPlugin`, `AutoFocusPlugin`, `ToolbarPlugin`, and a custom `ReportPlugin`. Registers nodes (paragraph, text, list, heading) and custom HTML import that preserves allowed inline styles.
- **`ToolbarPlugin`** — Toolbar that reflects selection state and dispatches Lexical commands for formatting, block type, and alignment.
- **`styleConfig`** — `parseAllowedFontSize` (8–72px) and `parseAllowedColor` (rgb only) used when importing HTML so pasted content is sanitized.

## Extending

- Add more **nodes** in `editorConfig.nodes` and corresponding theme entries in `theme.ts`.
- Add **toolbar actions** in `ToolbarPlugin` (e.g. links, code, quotes) by dispatching the right Lexical commands or custom commands.
- Use the **Report** JSON for persistence: send it to your API or save to storage, then restore with `editor.setEditorState(editor.parseEditorState(json))` (or equivalent).

## Learn more

- [Lexical docs](https://lexical.dev/docs)
- [Next.js docs](https://nextjs.org/docs)
