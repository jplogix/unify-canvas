# Unify Canvas Pro

## Overview

Unify Canvas Pro is a specialized Excalidraw-based diagramming application designed for e-commerce workflows and marketplace integrations. It provides a customized drawing canvas with pre-built assets for popular marketplaces (Amazon, eBay, Walmart, Shopify) and includes AI-powered image-to-diagram conversion capabilities using OpenAI's vision API.

The application allows users to create, save, and share diagrams with features like persistent storage, shareable links, and a library of e-commerce-specific assets.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS v4 with CSS variables for theming
- **Core Feature**: Excalidraw integration (`@excalidraw/excalidraw`) as the main canvas
- **Build Tool**: Vite with custom plugins for Replit deployment

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript compiled with tsx
- **API Design**: RESTful endpoints under `/api/*` prefix
- **Build Process**: esbuild for server bundling, Vite for client

### Data Storage
- **Database**: PostgreSQL via Drizzle ORM
- **Schema Location**: `shared/schema.ts` (shared between client and server)
- **Tables**: 
  - `users` - User authentication
  - `designs` - Saved canvas designs with elements, appState, and files as JSONB
  - `sharedLinks` - Shareable diagram links with short codes

### Key Features
- **Design Management**: CRUD operations for saved diagrams
- **Share Links**: Generate short-code URLs for read-only diagram viewing
- **AI Conversion**: OpenAI-powered image-to-Excalidraw conversion with three modes (high fidelity, wireframe, abstracted diagram)
- **Asset Library**: Pre-loaded marketplace icons (Amazon, eBay, Walmart, Excel, Shopify)

### Project Structure
```
client/           # Frontend React application
  src/
    components/   # React components including Excalidraw wrapper
    pages/        # Route pages (Home, ViewPage)
    lib/          # Utilities, assets, query client
    hooks/        # Custom React hooks
server/           # Backend Express application
  index.ts        # Server entry point
  routes.ts       # API route definitions
  storage.ts      # Database operations
  openai.ts       # AI conversion logic
shared/           # Shared code between client/server
  schema.ts       # Drizzle database schema
```

## External Dependencies

### Database
- **PostgreSQL**: Primary database, configured via `DATABASE_URL` environment variable
- **Drizzle ORM**: Type-safe database operations with PostgreSQL dialect

### AI Services
- **OpenAI API**: Used for image-to-diagram conversion, requires `OPENAI_API_KEY` environment variable

### Third-Party Libraries
- **@excalidraw/excalidraw**: Core drawing canvas component
- **nanoid**: Generates unique IDs for designs and share codes
- **zod**: Runtime validation for API requests
- **drizzle-zod**: Schema validation integration

### Development Tools
- **Replit Plugins**: Dev banner, cartographer, runtime error overlay for Replit environment
- **Vite**: Frontend build and dev server with HMR