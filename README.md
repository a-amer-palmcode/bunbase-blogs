# BunBase Blogs

Frontend app for the BunBase blog project, built with React + TypeScript + Vite (Bun runtime).

## Requirements

- Bun installed (`bun --version`)
- BunBase backend running (default: `http://localhost:8080`)
- Local BunBase SDK repo available at:
  - `../../sdk/js`
  - `../../sdk/react-sdk`

This project uses local `file:` dependencies:

- `@bunbase/js`: `file:../../sdk/js`
- `@bunbase/react-sdk`: `file:../../sdk/react-sdk`

## Environment

Create `.env` in project root:

```env
VITE_BUNBASE_URL=http://localhost:8080
```

## Install

```bash
bun install
```

## Run in Development

```bash
bun run dev
```

Open the app at the URL printed by Vite (usually `http://localhost:5173`).

## Build for Production

```bash
bun run build
```

## Preview Production Build

```bash
bun run preview
```

## Lint

```bash
bun run lint
```
