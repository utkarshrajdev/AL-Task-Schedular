# AI Task Scheduler

Electron + Vite + React TypeScript app for scheduling tasks.

## Quick start

1. Install dependencies:

```bash
npm install
```

2. Start development (renderer + electron):

```bash
npm run electron:dev
```

3. Build for production:

```bash
npm run build
npm run build:electron
```

4. Run packaged electron (after building):

```bash
npm run dist
```

Notes:
- Uses Vite for the renderer app. See `package.json` scripts for details.
- If you need to add environment variables, copy `.env.example` to `.env`.
