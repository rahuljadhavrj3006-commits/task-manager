# Task Manager (Angular)

A task manager built step by step to relearn Angular from the basics to a professional level. Each session adds one topic to the same app, so the commit history shows how a real Angular application grows: components, signals, services, RxJS, HTTP, routing, forms, state management, security, performance and testing.

![Angular](https://img.shields.io/badge/Angular-22-DD0031?logo=angular)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript)
![Zoneless](https://img.shields.io/badge/change%20detection-zoneless-555)

## Features so far

- Add, complete, reopen, edit and delete tasks, saved through a REST API
- Separate pages for the task list, task details, editing, login, about and not found
- Demo login with a route guard that sends you back where you were after logging in
- Filter by status (all, open, done) kept in the URL, and debounced server-side search
- Add form with validation: required, minimum length, no blank titles, no past dates, and an async duplicate-title check
- Edit page built with Signal Forms, with a warning before leaving unsaved changes
- Live stats: totals, percent done, high-priority count and a progress bar
- Loading state, readable error messages, automatic retry and a Retry button
- Optimistic updates with rollback when the server call fails
- Logging and error interceptors, a dev-server proxy and environment files
- Lazy-loaded pages for task details, editing and about

## Tech stack

| Area | Choice |
| --- | --- |
| Framework | Angular 22, standalone components, zoneless change detection |
| Language | TypeScript |
| State | Signals (`signal`, `computed`, `effect`) in a root service |
| Async | RxJS operators and `toSignal` |
| HTTP | `HttpClient` with functional interceptors |
| Routing | Angular Router with guards, a resolver, lazy loading and component input binding |
| Forms | Typed Reactive Forms and Signal Forms |
| Mock backend | json-server (v1) serving `db.json` |
| Tooling | Angular CLI 22.2.6, Node.js 24.19.0, npm |
| State | NgRx SignalStore for tasks, classic NgRx Store with effects for preferences |

## Getting started

Prerequisites: Node.js and the Angular CLI (`npm install -g @angular/cli`).

```bash
git clone https://github.com/rahuljadhavrj3006-commits/task-manager.git
cd task-manager
npm install
```

The app needs two terminals.

```bash
# Terminal 1: the mock REST API on http://localhost:3000
npx json-server db.json --port 3000

# Terminal 2: the Angular app on http://localhost:4200
ng serve
```

Open `http://localhost:4200` and log in with any name (the login is a demo until Session 12). The app calls `/api/tasks`, and the dev server proxy (`proxy.conf.json`) forwards those calls to json-server, so there are no CORS problems in development.

## Architecture

```text
App shell (Header + router-outlet)
   │
Router                    routes, authGuard, taskResolver, unsavedChangesGuard
   │
Pages                     TaskList, TaskDetail, TaskEdit, Login, About, NotFound
   │
TaskStore (service)       state in signals, loading, errors, optimistic updates
   │
TaskApi (service)         the only class that knows about HTTP
   │
Interceptors              logging (timing, header) → error (retry, messages)
   │
Dev server proxy          /api/** → http://localhost:3000
   │
json-server               reads and writes db.json
```

Components stay thin. `TaskStore` owns the data and the rules, and `TaskApi` makes the HTTP calls. Swapping json-server for a real backend means changing `TaskApi` and the environment URL only.

## Project structure

```text
task-manager/
├── db.json                      mock database for json-server
├── proxy.conf.json              dev proxy: /api → port 3000
├── angular.json
├── package.json
└── src/
    ├── environments/
    │   ├── environment.ts               production settings
    │   └── environment.development.ts   development settings (apiUrl: /api)
    └── app/
        ├── app.ts, app.html             app shell: header and router outlet
        ├── app.config.ts                providers: router, HttpClient, interceptors
        ├── app.routes.ts                route table
        ├── task.ts                      Task, Priority and NewTask types
        ├── api-url.ts                   API_URL injection token
        ├── task-api.ts                  HTTP calls
        ├── task-store.ts                state and business rules
        ├── auth.ts                      demo login state
        ├── auth-guard.ts                protects /tasks
        ├── task-resolver.ts             loads a task before its page
        ├── unsaved-changes-guard.ts     canDeactivate guard
        ├── task-validators.ts           custom and async validators
        ├── logging-interceptor.ts
        ├── error-interceptor.ts
        ├── highlight.ts                 custom attribute directive
        ├── priority-label-pipe.ts       custom pipe
        ├── header/                      navigation, user and open count
        ├── login/                       login page
        ├── task-list/                   list, filter, search (smart component)
        ├── task-card/                   one task (presentational)
        ├── task-form/                   add-task form (Reactive Forms)
        ├── task-stats/                  totals, progress bar, clock
        ├── task-detail/                 task details page (lazy)
        ├── task-edit/                   edit page (Signal Forms, lazy)
        ├── about/                       about page (lazy)
        └── not-found/                   404 page
        ├── preferences/                 NgRx actions, feature (reducer + selectors), effects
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
| 11 | State management | Planned |
| 12 | Authentication and security | Planned |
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

**Key files:** `task-api.ts`, `task-store.ts`, `api-url.ts`, `logging-interceptor.ts`, `error-interceptor.ts`, `app.config.ts`, `proxy.conf.json`, `db.json`, `environments/`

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

**Key files:** `app.routes.ts`, `auth.ts`, `auth-guard.ts`, `task-resolver.ts`, `app.ts`, `app.html`, `header/`, `login/`, `task-list/`, `task-card/`, `task-detail/`, `about/`, `not-found/`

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

## Updating this README after each session

1. In the **Learning log** table, change the session's status from Planned to Done.
2. Add a `### Session N: Topic` section with **Built**, **Learned** and **Key files**, after the previous session and before this section.
3. Update **Features so far**, **Tech stack**, **Project structure** and **Architecture** if the session changed them.
4. Commit it with the session's code:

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
```bash
git add .
git commit -m "Session N: topic"
git push
```

## Author

Rahul Jadhav · [GitHub](https://github.com/rahuljadhavrj3006-commits)
