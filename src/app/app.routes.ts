import { Routes } from '@angular/router';
import { authGuard } from './auth-guard';
import { roleGuard } from './auth/role-guard'; // NEW
import { taskResolver } from './task-resolver';
import { unsavedChangesGuard } from './unsaved-changes-guard';
import { Login } from './login/login';
import { TaskList } from './task-list/task-list';
import { NotFound } from './not-found/not-found';

export const routes: Routes = [
  { path: '', redirectTo: 'tasks', pathMatch: 'full' },
  { path: 'login', component: Login, title: 'Log in | Task Manager' },
  {
    path: 'tasks',
    canActivate: [authGuard],
    children: [
      { path: '', component: TaskList, title: 'Tasks | Task Manager' },
      {
        path: ':id/edit',
        loadComponent: () => import('./task-edit/task-edit').then(m => m.TaskEdit),
        resolve: { task: taskResolver },
        canDeactivate: [unsavedChangesGuard],
        title: 'Edit task | Task Manager',
      },
      {
        path: ':id',
        loadComponent: () => import('./task-detail/task-detail').then(m => m.TaskDetail),
        resolve: { task: taskResolver },
        title: 'Task | Task Manager',
      },
    ],
  },
  { // NEW
    path: 'admin',
    canMatch: [roleGuard('admin')],
    loadComponent: () => import('./admin/admin').then(m => m.Admin),
    title: 'Admin | Task Manager',
  },
  { path: 'about', loadComponent: () => import('./about/about').then(m => m.About), title: 'About | Task Manager' },
  { path: 'not-found', component: NotFound, title: 'Not found | Task Manager' },
  { path: '**', component: NotFound, title: 'Not found | Task Manager' },
];