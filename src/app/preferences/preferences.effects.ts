import { inject } from '@angular/core';
import { Actions, ROOT_EFFECTS_INIT, createEffect, ofType } from '@ngrx/effects';
import { Store } from '@ngrx/store';
import { map, tap, withLatestFrom } from 'rxjs';
import { PreferencesActions, PreferencesState } from './preferences.actions';
import { preferencesFeature } from './preferences.feature';

const STORAGE_KEY = 'task-manager-preferences';

function readSaved(): Partial<PreferencesState> {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as Partial<PreferencesState>) : {};
  } catch {
    return {};
  }
}

export const loadPreferences = createEffect(
  (actions$ = inject(Actions)) =>
    actions$.pipe(
      ofType(ROOT_EFFECTS_INIT),
      map(() => PreferencesActions.loaded({ preferences: readSaved() }))
    ),
  { functional: true }
);

export const savePreferences = createEffect(
  (actions$ = inject(Actions), store = inject(Store)) =>
    actions$.pipe(
      ofType(PreferencesActions.toggleStats, PreferencesActions.toggleConfirmDelete),
      withLatestFrom(store.select(preferencesFeature.selectPreferencesState)),
      tap(([, preferences]) => localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences)))
    ),
  { functional: true, dispatch: false }
);