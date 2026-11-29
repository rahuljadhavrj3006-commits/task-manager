import { Component } from "@angular/core";
import { CanDeactivateFn } from "@angular/router";

export interface HasUnsavedChanges{
    hasUnsavedChanges():boolean;
}

export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges>=Component=>
    !Component.hasUnsavedChanges()||
confirm('You have unsaved changes. Leave this page?');