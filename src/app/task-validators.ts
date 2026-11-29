import { AbstractControl, AsyncValidatorFn, ValidationErrors, ValidatorFn } from '@angular/forms';
import { Observable, catchError, map, of, switchMap, timer } from 'rxjs';
import { TaskApi } from './task-api';

export function localToday(): string {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

export const notBlank: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = control.value as string;
  return value.length > 0 && value.trim().length === 0 ? { blank: true } : null;
};

export const notInPast: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = control.value as string;
  if (!value) {
    return null;
  }
  return value < localToday() ? { pastDate: true } : null;
};

export function uniqueTitle(api: TaskApi): AsyncValidatorFn {
  return (control: AbstractControl): Observable<ValidationErrors | null> => {
    const title = (control.value as string).trim().toLowerCase();
    return timer(400).pipe(
      switchMap(() => api.search(title)),
      map(tasks =>
        tasks.some(t => t.title.trim().toLowerCase() === title) ? { duplicate: true } : null
      ),
      catchError(() => of(null))
    );
  };
}