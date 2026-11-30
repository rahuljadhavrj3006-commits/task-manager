import { createFeature,createReducer,on, State } from "@ngrx/store";
import { PreferencesActions,PreferencesState } from "./preferences.actions";

const initalState: PreferencesState ={
    showStats :true,
    confirmDelete:false
};

export const preferencesFeature =createFeature({
    name:'preferences',
    reducer:createReducer(
        initalState,
        on(PreferencesActions.toggleStats,state=>({...state,showStats:!state.showStats})),
        on(PreferencesActions.toggleConfirmDelete, state => ({ ...state, confirmDelete: !state.confirmDelete })),
        on(PreferencesActions.loaded, (state, { preferences }) => ({ ...state, ...preferences }))
    )
})