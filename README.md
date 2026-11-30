# Task Manager (Angular)

A task manager built step by step to relearn Angular from the basics to a professional level. Each session adds one topic to the same app, so the commit history shows how a real Angular application grows: components, signals, services, RxJS, HTTP, routing, forms, state management, security, performance and testing.

![Angular](https://img.shields.io/badge/Angular-22-DD0031?logo=angular)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript)
![Zoneless](https://img.shields.io/badge/change%20detection-zoneless-555)
![NgRx](https://img.shields.io/badge/NgRx-SignalStore%20%2B%20Store-BA2BD2)

## Features so far

- Add, complete, reopen, edit and delete tasks, saved through a REST API
- Separate pages for the task list, task details, editing, login, admin, about and not found
- Real login with a signed JWT, automatic logout when the token expires, and a return to the page you were on
- Roles: `admin` can delete tasks and open the Admin page; `user` cannot (enforced on the server, mirrored in the UI)
- Filter by status (all, open, done) kept in the URL, and debounced server-side search
- Add form with validation: required, minimum length, no blank titles, no past dates, and an async duplicate-title check
- Edit page built with Signal Forms, with a warning before leaving unsaved changes
- Live stats: totals, percent done, high-priority count and a progress bar
- Preferences (show stats, ask before deleting) saved in the browser and visible in Redux DevTools
- Loading state, readable error messages, automatic retry and a Retry button
- Optimistic updates with rollback when the server call fails
- Logging, error and auth interceptors, XSRF protection, a dev-server proxy and environment files
- Admin page with a live token inspector and a sanitization (XSS) lab
- Lazy-loaded pages for task details, editing, admin and about

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Angular 22, standalone components, zoneless change detection |
| Language | TypeScript |
| State | NgRx SignalStore for tasks, classic NgRx Store with effects for preferences, signals for auth |
| Async | RxJS operators and `toSignal` |
| HTTP | `HttpClient` with functional interceptors (logging, error, auth) |
| Routing | Angular Router with guards (`canActivate`, `canMatch`, `canDeactivate`), a resolver, lazy loading and component input binding |
| Forms | Typed Reactive Forms and Signal Forms |
| Security | JWT (HS256) issued by a Node API gateway, Bearer auth interceptor, role-based `canMatch`, Angular XSRF, built-in sanitization |
| Mock backend | json-server (v1) serving `db.json`, behind `server/api-gateway.mjs` |
| Tooling | Angular CLI 22.2.6, Node.js 24.19.0, npm, Redux DevTools |

## Getting started

Prerequisites: Node.js and the Angular CLI (`npm install -g @angular/cli`).

```bash
git clone https://github.com/rahuljadhavrj3006-commits/task-manager.git
cd task-manager
npm install
```

The app needs three terminals, all run from the project root.

```bash
# Terminal 1: the mock REST API on http://localhost:3000
npx json-server db.json --port 3000

# Terminal 2: the API gateway on http://localhost:3001 (JWT, CSRF and role checks)
node server/api-gateway.mjs        # add a number to set the token lifetime in seconds, e.g. 30

# Terminal 3: the Angular app on http://localhost:4200
ng serve
```

Open `http://localhost:4200` and log in with a demo user:

| Username | Password | Role |
| --- | --- | --- |
| `rahul` | `angular22` | admin |
| `guest` | `guest123` | user |

The app calls `/api/...`, and the dev server proxy (`proxy.conf.json`) forwards those calls to the gateway, which checks the token and forwards allowed requests to json-server. Because the browser only talks to `localhost:4200`, there are no CORS problems in development.

## Architecture

```text
App shell (Header + router-outlet)
   │
Router                    authGuard, roleGuard (canMatch), taskResolver, unsavedChangesGuard
   │
Pages                     TaskList, TaskDetail, TaskEdit, Login, Admin, About, NotFound
   │
State                     TaskStore (NgRx SignalStore) · preferences (NgRx Store + effects) · Auth (signals)
   │
TaskApi (service)         the only class that knows about task HTTP calls
   │
Interceptors              logging (timing, header) → error (retry, messages) → auth (Bearer, 401 → logout)
   │
Dev server proxy          /api/** → http://localhost:3001
   │
API gateway               login + JWT, token check (401), XSRF check, roles (403)
   │
json-server               reads and writes db.json
```

Components stay thin. `TaskStore` owns the task data and the rules, `TaskApi` makes the HTTP calls, and `Auth` owns the session. `TaskStore` loads when the user logs in and resets on logout. Browser-side checks (guards, hidden links) are for the user experience; the gateway is the security boundary. Swapping the gateway and json-server for a real backend (for example ASP.NET Core with `[Authorize]`) means changing the environment URL only.

## Project structure

```text
task-manager/
├── db.json                      mock database for json-server
├── proxy.conf.json              dev proxy: /api → gateway on port 3001
├── server/
│   └── api-gateway.mjs          issues and verifies JWTs, XSRF and role checks, forwards to json-server
├── angular.json
├── package.json
└── src/
    ├── environments/
    │   ├── environment.ts               production settings
    │   └── environment.development.ts   development settings (apiUrl: /api)
    └── app/
        ├── app.ts, app.html             app shell: header and router outlet
        ├── app.config.ts                providers: router, HttpClient, interceptors, NgRx
        ├── app.routes.ts                route table
        ├── task.ts                      Task, Priority and NewTask types
        ├── api-url.ts                   API_URL injection token
        ├── task-api.ts                  HTTP calls
        ├── task-store.ts                NgRx SignalStore: task state and business rules
        ├── task-resolver.ts             loads a task before its page
        ├── unsaved-changes-guard.ts     canDeactivate guard
        ├── task-validators.ts           custom and async validators
        ├── highlight.ts                 custom attribute directive
        ├── priority-label-pipe.ts       custom pipe
        ├── auth/
        │   ├── auth.ts                  session: login, token, roles, auto-logout
        │   ├── auth-guard.ts            protects /tasks
        │   └── role-guard.ts            canMatch guard factory: roleGuard('admin')
        ├── interceptors/
        │   ├── logging-interceptor.ts
        │   ├── error-interceptor.ts
        │   └── auth-interceptor.ts      adds Bearer token, logs out on 401
        ├── preferences/                 NgRx actions, feature (reducer + selectors), effects
        ├── header/                      navigation, user, role and open count
        ├── login/                       login page
        ├── admin/                       admin page: token inspector, sanitization lab (lazy)
        ├── task-list/                   list, filter, search (smart component)
        ├── task-card/                   one task (presentational)
        ├── task-form/                   add-task form (Reactive Forms)
        ├── task-stats/                  totals, progress bar, clock
        ├── task-detail/                 task details page (lazy)
        ├── task-edit/                   edit page (Signal Forms, lazy)
        ├── about/                       about page (lazy)
        └── not-found/                   404 page
```

## Learning log

| Session | Topic | Status |
| --- | --- | --- |
| 1 | Big picture, setup and folder structure | Done |
| 2 | Components and templates | Done |
| 3 | Control flow, lists, directives and pipes | Done |
| 4 | Component communication and lifecycle | Done |
| 5 | Signals and change detection | Done |
| 6 | Services and dependency injection | Done |
| 7 | Async programming and RxJS | Done |
| 8 | HTTP and API calls | Done |
| 9 | Routing | Done |
| 10 | Forms | Done |
| 11 | State management | Done |
| 12 | Authentication and security | Done |
| 13 | Performance and advanced topics | Planned |
| 14 | Testing and tooling | Planned |
| 15 | Project completion | Planned |
| 16 | Revision and mock interview | Planned |

### Session 1: Big picture, setup and folder structure

**Built:** a new zoneless Angular project created with `ng new task-manager` (CSS, no SSR).

**Learned:**
- The four building blocks: components, services, the router and dependency injection
- Single-page vs multi-page apps: one `index.html`, with the router swapping views
- Startup flow: `index.html` → `main.ts` (`bootstrapApplication`) → `app.config.ts` → root `App` component → router outlet
- What changed since Angular 18: standalone by default, no `AppModule`, shorter file names, zoneless

### Session 2: Components and templates

**Built:** `Header` and a first `TaskCard` with a title, status, toggle and rename.

**Learned:**
- Component anatomy: `selector`, `templateUrl`, `styleUrl`, `imports`, `changeDetection`, `encapsulation`
- Interpolation, property, attribute, class, style, event and two-way binding
- Template reference variables (`#box`) and why a component must be in `imports` to be used

**Key files:** `header/`, `task-card/`, `app.ts`, `app.html`

### Session 3: Control flow, lists, directives and pipes

**Built:** a task list with All / Open / Done filters, a hover-highlight directive and a priority-label pipe.

**Learned:**
- `@if`, `@for` with `track`, `@empty`, `@switch` and `@let`
- Structural vs attribute directives, and a custom directive using `host` bindings with `input()`
- Built-in and custom pipes, pipe precedence, pure vs impure pipes
- `computed` signals for derived lists

**Key files:** `task.ts`, `task-list/`, `highlight.ts`, `priority-label-pipe.ts`

### Session 4: Component communication and lifecycle

**Built:** the list split into a parent `TaskList`, reusable `TaskCard` children and a `TaskForm`.

**Learned:**
- `input()`, `input.required()`, `output()` and `model()`; data down, events up
- `viewChild`, content projection with `<ng-content>`, and `contentChild`
- The lifecycle hook order, watched live in the console, and the four hook phases
- Why `track` keeps a card alive and only `ngOnChanges` runs on an update

**Key files:** `task-card/`, `task-form/`, `task-list/`

### Session 5: Signals and change detection

**Built:** a `TaskStats` panel from a chain of `computed` values, tasks saved with an `effect`, and OnPush on every component.

**Learned:**
- `signal`, `computed` and `effect`, automatic dependencies, and why arrays must be replaced, not mutated
- Change detection with zone.js (Default and OnPush) vs zoneless
- The zoneless experiment: a plain property changed by a timer does not update the screen; a signal does

**Key files:** `task-stats/`, `task-list/`

### Session 6: Services and dependency injection

**Built:** a root `TaskStore` service holding the tasks, shared by `TaskList` and `Header`.

**Learned:**
- `@Injectable({ providedIn: 'root' })`, `inject()` and constructor injection
- Root, route and component providers; `useClass`, `useValue`, `useFactory`, `useExisting`
- `InjectionToken` for non-class values, and how Angular resolves a dependency up the injector tree
- Private writable signal with a public `asReadonly()` view; smart vs presentational components
- The provider experiment: `providers: [TaskStore]` on a component creates a private second instance

**Key files:** `task-store.ts`, `header/`, `task-list/`

### Session 7: Async programming and RxJS

**Built:** a debounced search box against a simulated slow server, and the clock moved to RxJS.

**Learned:**
- Promise vs Observable, cold vs hot, and the four Subject types
- Operators by category, and `switchMap` vs `mergeMap` vs `concatMap` vs `exhaustMap`
- `debounceTime`, `distinctUntilChanged`, `catchError` placement on the inner request
- Unsubscribing safely with `toSignal`, the `async` pipe and `takeUntilDestroyed`
- The experiment: with `mergeMap`, five requests answered out of order; with `switchMap`, older ones were cancelled

**Key files:** `task-list/`, `task-stats/`, `task-store.ts`

### Session 8: HTTP and API calls

**Built:** tasks moved from `localStorage` to a REST API (json-server), with interceptors, retries, loading and error states, a dev proxy and environment files.

**Learned:**
- `HttpClient` methods, typed responses, `HttpParams`, and why HTTP observables are cold
- Functional interceptors, cloning requests, and interceptor order (requests in order, responses in reverse)
- Error statuses (0, 4xx, 5xx), retrying only reads, and turning errors into readable messages
- Optimistic vs pessimistic updates with rollback
- CORS and the dev server proxy; environment files exposed through an `InjectionToken`
- The experiment: with the server stopped, the proxy returned 502, two retries ran and one log line showed the total time

**Key files:** `task-api.ts`, `task-store.ts`, `api-url.ts`, `interceptors/logging-interceptor.ts`, `interceptors/error-interceptor.ts`, `app.config.ts`, `proxy.conf.json`, `db.json`, `environments/`

### Session 9: Routing

**Built:** separate pages for the task list, task details, login, about and not found; the list filter in the URL; a demo login with a route guard; a resolver for task details; two lazily loaded pages.

**Learned:**
- `provideRouter`, the routes table, `router-outlet`, `routerLink`, `routerLinkActive`, redirects and the `**` wildcard
- Route parameters, query parameters and `withComponentInputBinding()` vs `ActivatedRoute` (snapshot vs observable)
- Child routes, `loadComponent` lazy loading and preloading
- Functional guards (`canActivate`, `canActivateChild`, `canDeactivate`, `canMatch`) returning `UrlTree` redirects
- Resolvers with a `RedirectCommand` to `/not-found` for missing data
- Router events and the server fallback to `index.html` needed when deploying an SPA
- Validating `returnUrl` to prevent open redirects
- The experiments: lazy chunks downloading on first visit, the guard returning you to a deep link after login, and a bad task ID redirected to not-found by the resolver

**Key files:** `app.routes.ts`, `auth/auth.ts`, `auth/auth-guard.ts`, `task-resolver.ts`, `app.ts`, `app.html`, `header/`, `login/`, `task-list/`, `task-card/`, `task-detail/`, `about/`, `not-found/`

### Session 10: Forms

**Built:** an Add form with title, priority and due date using typed Reactive Forms, custom and async validators; an Edit page using Signal Forms with server-error handling; a guard that warns before leaving unsaved changes.

**Learned:**
- Template-driven vs Reactive vs Signal Forms, and when each fits
- `FormControl`, `FormGroup`, `FormArray`, `NonNullableFormBuilder`, typed forms, `value` vs `getRawValue()`
- Control state: status, touched, dirty, pristine, errors
- Custom sync validators, async validators with a debounce, and why async runs only after sync passes
- Signal Forms: `form()`, schema validation, `[formField]`, `[formRoot]` submission, `submitting()`, server errors
- Bridging Reactive Forms to signals with `toSignal(statusChanges)` in a zoneless app
- `ControlValueAccessor` for custom controls, and a `canDeactivate` guard for unsaved changes
- The experiments: in-flight duplicate checks cancelled on a slow network, the guard asking only when the form is dirty, and a failed save keeping the user's changes with no retry for writes

**Key files:** `task.ts`, `task-validators.ts`, `task-store.ts`, `task-form/`, `task-edit/`, `unsaved-changes-guard.ts`, `app.routes.ts`, `task-detail/`

### Session 11: State management

**Built:** `TaskStore` rewritten as an NgRx SignalStore with the same public API, so no component changed; a preferences slice (show stats, ask before deleting) with classic NgRx actions, reducer, selectors and effects, saved to localStorage and visible in Redux DevTools.

**Learned:**
- Choosing where state lives: component, URL, service, SignalStore or classic Store
- Redux principles: single source of truth, read-only state, pure reducers
- Classic NgRx: `createActionGroup`, `createReducer`, `createFeature` selectors, functional effects, `dispatch` and `selectSignal`
- SignalStore: `withState`, `withComputed`, `withMethods`, `withHooks`, `patchState`, `rxMethod`, protected state
- Effects run after reducers, side effects never go in reducers, and state is frozen in development to catch mutation
- The experiments: time-travel in Redux DevTools, a compile error when patching SignalStore state from outside, and a runtime error when a reducer mutates state

**Key files:** `task-store.ts`, `preferences/preferences.actions.ts`, `preferences/preferences.feature.ts`, `preferences/preferences.effects.ts`, `app.config.ts`, `task-list/`

### Session 12: Authentication and security

**Built:** a dependency-free Node API gateway in front of json-server that issues and verifies JWTs, checks XSRF and enforces roles; a real login form; an auth interceptor; automatic logout on token expiry; a role-based `canMatch` guard; an Admin page with a token inspector and a sanitization lab.

**Learned:**
- Authentication vs authorization, and 401 (log out) vs 403 (stay logged in, show the message)
- JWT structure: header, payload and signature; the payload is encoded, not encrypted, so the client decodes it for display only
- Token storage trade-offs: memory, `sessionStorage`, `localStorage` and httpOnly cookies
- An auth interceptor that adds the Bearer token only for our own API, registered last so it sees raw HTTP errors before `errorInterceptor` maps them
- Proactive expiry with an `effect` timer, reactive expiry on 401, and `returnUrl` after logging in again
- `canMatch` vs `canActivate`: non-admins fall through to Not Found instead of a cancelled navigation
- How Angular prevents XSS (escaping and context-aware sanitization), why `bypassSecurityTrust*` is dangerous, and XSRF with the `XSRF-TOKEN` cookie and `X-XSRF-TOKEN` header
- Clearing user data on logout: `TaskStore` loads when the user logs in and resets on logout
- The experiments: a 30-second token logging the user out, a forged `role` claim rejected with 401 "Invalid signature", POST blocked with 403 when XSRF protection was switched off, an `onerror` alert after bypassing sanitization, and `canActivate` cancelling navigation where `canMatch` showed Not Found

**Key files:** `server/api-gateway.mjs`, `proxy.conf.json`, `auth/auth.ts`, `auth/role-guard.ts`, `interceptors/auth-interceptor.ts`, `interceptors/error-interceptor.ts`, `task-store.ts`, `app.config.ts`, `app.routes.ts`, `login/`, `header/`, `admin/`

## Updating this README after each session

1. In the **Learning log** table, change the session's status from Planned to Done.
2. Add a `### Session N: Topic` section with **Built**, **Learned** and **Key files**, after the previous session and before this section.
3. Update **Features so far**, **Tech stack**, **Project structure** and **Architecture** if the session changed them.
4. Commit it with the session's code:

```bash
git add .
git commit -m "Session N: topic"
git push
```

## Author

Rahul Jadhav · [GitHub](https://github.com/rahuljadhavrj3006-commits)
