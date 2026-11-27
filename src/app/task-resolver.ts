import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { catchError, of } from 'rxjs';
import { Task } from './task';
import { TaskApi } from './task-api';

export const taskResolver: ResolveFn<Task> = route => {
  const router = inject(Router);
  const id = route.paramMap.get('id') ?? '';

  return inject(TaskApi).getById(id).pipe(
    catchError(() => of(new RedirectCommand(router.parseUrl('/not-found'))))
  );
};