import { computed, effect, inject, untracked } from '@angular/core';
import { patchState, signalStore, withComputed, withHooks, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { EMPTY, Observable, catchError, map, pipe, switchMap, tap } from 'rxjs';
import { NewTask, Task } from './task';
import { TaskApi } from './task-api';
import { Auth } from './auth'; // NEW

interface TaskState {
  tasks: Task[];
  loading: boolean;
  error: string | null;
}

const initialState: TaskState = {
  tasks: [],
  loading: false,
  error: null
};

export const TaskStore = signalStore(
  { providedIn: 'root' },

  withState(initialState),

  withComputed(({ tasks }) => ({
    total: computed(() => tasks().length),
    doneCount: computed(() => tasks().filter(t => t.done).length),
    openCount: computed(() => tasks().filter(t => !t.done).length)
  })),

  withMethods((store, api = inject(TaskApi)) => ({
    load: rxMethod<void>(
      pipe(
        tap(() => patchState(store, { loading: true, error: null })),
        switchMap(() =>
          api.getAll().pipe(
            tap({
              next: tasks => patchState(store, { tasks, loading: false }),
              error: (err: Error) => patchState(store, { loading: false, error: err.message })
            }),
            catchError(() => EMPTY)
          )
        )
      )
    ),

    add(input: NewTask) {
      api.create({ ...input, done: false }).subscribe({
        next: created => patchState(store, state => ({ tasks: [...state.tasks, created] })),
        error: (err: Error) => patchState(store, { error: err.message })
      });
    },

    update(id: string, changes: Partial<Task>): Observable<Task> {
      return api.update(id, changes).pipe(
        tap(updated =>
          patchState(store, state => ({
            tasks: state.tasks.map(t => (t.id === id ? updated : t))
          }))
        )
      );
    },

    toggle(id: string) {
      const before = store.tasks();
      const task = before.find(t => t.id === id);
      if (!task) {
        return;
      }
      patchState(store, state => ({
        tasks: state.tasks.map(t => (t.id === id ? { ...t, done: !t.done } : t))
      }));
      api.update(id, { done: !task.done }).subscribe({
        error: (err: Error) => patchState(store, { tasks: before, error: err.message })
      });
    },

    remove(id: string) {
      const before = store.tasks();
      patchState(store, state => ({ tasks: state.tasks.filter(t => t.id !== id) }));
      api.delete(id).subscribe({
        error: (err: Error) => patchState(store, { tasks: before, error: err.message })
      });
    },

    search(term: string): Observable<string[]> {
      return api.search(term).pipe(map(tasks => tasks.map(t => t.id)));
    },

    clearError() {
      patchState(store, { error: null });
    },

     reset(): void { // NEW
      patchState(store, initialState);
    }

  })),

  withHooks({
    onInit(store) { // CHANGED: load when logged in, wipe when logged out
      const auth = inject(Auth);
      effect(() => {
        const loggedIn = auth.isLoggedIn();
        untracked(() => (loggedIn ? store.load() : store.reset()));
      });
    },
  })
);