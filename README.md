# Notes-App

A self-contained, offline-first notes application built with vanilla HTML, CSS, and JavaScript.

## Features

- **Rich Markdown & Checklists:** Headings (`#`, `##`, `###`), blockquotes (`>`), horizontal rules (`---`), inline formatting (`**bold**`, `*italic*`, `` `code` ``), auto-linked URLs, and interactive `- [ ]` checklists.
- **Organization:** Pinning, favorites, custom color-coded tags, note colors, archiving, and trash with restore/permanent delete.
- **Search & Bulk Actions:** Instant full-text search with match highlighting, plus multi-select bulk tagging, coloring, archiving, and deletion.
- **Local-First Persistence:** Uses IndexedDB as the primary durable store with `localStorage` fallback and JSON backup export/import.
- **Keyboard Shortcuts:** `Ctrl/Cmd + B` (bold), `Ctrl/Cmd + I` (italic), and smart list continuation on `Enter`.

## Running Locally

Open `index.html` directly in any modern browser, or serve it with any static file server:

```bash
npx serve .
```

## Running Tests

Requires Node.js 22+:

```bash
npm test
```

## License

MIT
