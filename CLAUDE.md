# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev           # Start dev server
npm run build         # Build for production
npm run preview       # Preview production build
npm run lint          # Run ESLint
npm run generate:api  # Generate API types and hooks from OpenAPI spec (orval)
```

## Architecture

React + Vite + TypeScript project with Ant Design UI, TanStack Query, Tailwind CSS, and Orval for API generation.

### Structure

```
src/
├── app/
│   ├── providers/query-provider.tsx  # TanStack Query setup (uses shared queryClient)
│   └── router.tsx                    # React Router config
├── layouts/
│   ├── auth-layout/                  # Login page wrapper
│   └── main-layout/                  # Dashboard layout (Header, Sidebar, Content)
├── pages/
│   ├── auth/login.tsx                # Login with real API auth
│   └── dashboard/dashboard.tsx
├── components/
│   ├── table/data-table.tsx          # Applications table with API hooks
│   └── modal/                        # Modal components
├── hooks/                            # Custom React hooks (useDebounce, useUrlParams)
├── shared/
│   ├── hooks/                        # Shared hooks (useAuth, useToast, etc.)
│   ├── lib/
│   │   ├── api/
│   │   │   ├── generated/            # Orval-generated API hooks and types
│   │   │   ├── mutator.ts            # Axios instance for gateway API
│   │   │   └── user-mutator.ts       # Axios instance for auth API
│   │   ├── react-query/              # QueryClient with global error handling
│   │   └── services/                 # ApiService, ApiSetupService (interceptors)
│   └── utils/                        # Utilities (eventBus, formatValidationErrors)
└── main.tsx                          # App entry point
```

### Key Patterns

- **API Integration**: Orval generates React Query hooks from OpenAPI specs (`npm run generate:api`)
- **API Hooks**: Use generated hooks like `useApplicationReadAllApplicationAllGet()` for data fetching
- **Auth Mutations**: Use `useAuthorizeAuthorizePost()` for login, tokens stored in cookies + localStorage
- **Layouts**: Use `<Outlet />` from React Router for nested routes
- **UI**: Ant Design components styled with Tailwind utility classes
- **Theming**: Ant Design ConfigProvider wraps the app in main.tsx for global theme config
- **State**: TanStack Query for server state, localStorage/cookies for auth state
- **Type imports**: Use `type` keyword for type-only imports (verbatimModuleSyntax enabled)
- **Path aliases**: Use `@/` prefix to import from src directory
