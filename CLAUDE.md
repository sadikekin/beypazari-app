# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **Turborepo monorepo** containing an AI-powered image editor with chat capabilities. The project consists of:
- **Frontend** (`apps/app`): Next.js 16 application with React 19, using Vercel AI SDK for chat and Konva for canvas-based image editing
- **Backend** (`apps/api`): Express.js API server that handles AI chat streaming and integrates with OpenRouter
- **Shared packages** (`packages/`): Reusable AI tools, design system components, and TypeScript configurations

## Development Commands

### Root-level commands (run from monorepo root)
```bash
pnpm dev              # Start all apps in development mode
pnpm build            # Build all packages and apps
pnpm test             # Run tests across all workspaces
pnpm lint             # Lint code using ultracite (Biome wrapper)
pnpm format           # Format code and fix dependencies with knip
pnpm typecheck        # Type-check all packages (no build)
pnpm clean            # Clean node_modules only
pnpm deep-clean       # Clean all build artifacts and node_modules
```

### App-specific commands

**Frontend** (`apps/app`):
```bash
cd apps/app
pnpm dev              # Start Next.js dev server on port 3000 with Turbopack
pnpm build            # Build Next.js production bundle
pnpm start            # Start production server
pnpm analyze          # Build with bundle analyzer
pnpm typecheck        # Type-check without building
```

**Backend API** (`apps/api`):
```bash
cd apps/api
pnpm dev              # Start Express server with tsx watch (port 3002)
pnpm build            # Build TypeScript to dist/
pnpm start            # Run built server from dist/
pnpm typecheck        # Type-check without building
```

## Architecture

### Frontend (Next.js App)
- **App Router** structure with client-side chat interface
- **Split-pane layout**: Left side has chat interface, right side has canvas workspace
- **Chat integration**: Uses `@ai-sdk/react` with `useChat()` hook connecting to `/chat` API endpoint
- **Image Editor**: Built with `react-konva` for canvas manipulation
  - Layer-based editing system (images, rectangles, circles, text)
  - Drag-and-drop, transformations, z-index management
  - State managed in `apps/app/app/components/editor/`
- **Environment**: Requires `NEXT_PUBLIC_APP_URL` and `NEXT_PUBLIC_API_URL` in `.env.local`

### Backend (Express API)
- **Routes**:
  - `POST /chat` - AI chat streaming using Vercel AI SDK
  - `GET /health` - Health check endpoint
- **AI Integration**: Uses OpenRouter provider with configurable models
- **Streaming**: Implements `streamText()` with `pipeUIMessageStreamToResponse()` for real-time chat
- **Tools**: Imports shared AI tools from `@repo/ai/tools` package
- **Environment**: Requires `OPENROUTER_API_KEY` and `OPENROUTER_MODEL` in `.env.local`
- **CORS**: Configured for localhost:3000/3001 and configurable `FRONTEND_URL`

### Shared Packages

**`@repo/ai` package**:
- Exports `createTools()` function that returns AI tool definitions
- **Tools**:
  - `getDate`: Returns current date/time in ISO or readable format
  - `generateImage`: Mock implementation returning placeholder images
- Located in `packages/ai/tools/index.ts`
- Uses Vercel AI SDK's `tool()` function with Zod schemas

**`@repo/design-system`**:
- Shared UI components including `ResizablePanel`, `ResizablePanelGroup`
- Used for split-pane layout in the main application

### Message Flow
1. User sends message from Next.js frontend via `useChat()` hook
2. Request goes to Express backend `/chat` endpoint
3. Backend converts UI messages to CoreMessage format
4. Streams response using OpenRouter model with available tools
5. Tool calls (like `getDate`) execute and results stream back
6. Frontend displays messages, tool calls, and thinking indicators

## Key Technical Details

- **Package Manager**: pnpm with workspaces
- **Build System**: Turbo for monorepo orchestration
- **TypeScript**: Strict typing across all packages
- **Linting**: Biome via ultracite wrapper, with knip for dependency cleanup
- **AI SDK**: Vercel AI SDK v5 for streaming chat
- **Styling**: Tailwind CSS v4 in frontend
- **Canvas**: Konva for 2D graphics manipulation
- **Environment Validation**: Uses `@t3-oss/env-nextjs` for type-safe env vars with Zod schemas

## Environment Setup

Create `.env.local` files in both `apps/app` and `apps/api`:

**apps/app/.env.local**:
```
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:3002
```

**apps/api/.env.local**:
```
OPENROUTER_API_KEY=your_key_here
OPENROUTER_MODEL=openai/gpt-3.5-turbo
FRONTEND_URL=http://localhost:3000
PORT=3002
NODE_ENV=development
```

## Adding New AI Tools

To add new AI tools that the chat can use:
1. Edit `packages/ai/tools/index.ts`
2. Define input/output Zod schemas
3. Create async function implementation
4. Wrap in `tool()` from AI SDK
5. Add to `createTools()` return object
6. Export TypeScript types for tool UI parts
7. No changes needed in backend - tools are auto-imported
