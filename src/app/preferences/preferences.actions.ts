import { createActionGroup, emptyProps, props } from '@ngrx/store';

export interface PreferencesState {
  showStats: boolean;
  confirmDelete: boolean;
}

export const PreferencesActions = createActionGroup({
  source: 'Preferences',
  events: {
    'Toggle Stats': emptyProps(),
    'Toggle Confirm Delete': emptyProps(),
    Loaded: props<{ preferences: Partial<PreferencesState> }>()
  }
});