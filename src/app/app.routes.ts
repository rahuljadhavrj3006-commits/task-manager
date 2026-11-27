import { Routes } from '@angular/router';
import { authGuard } from './auth-guard';
import { Login } from './login/login';
import { NotFound } from './not-found/not-found';
import { TaskList } from './task-list/task-list';
import { taskResolver } from './task-resolver';

export const routes: Routes = [
  { path: '', redirectTo: 'tasks', pathMatch: 'full' },
  { path: 'login', component: Login, title: 'Log in | Task Manager' },
  {
    path: 'tasks',
    canActivate: [authGuard],
    children: [
      { path: '', component: TaskList, title: 'Tasks | Task Manager' },
      {
        path: ':id',
        loadComponent: () => import('./task-detail/task-detail').then(m => m.TaskDetail),
        resolve: { task: taskResolver },
        title: 'Task details | Task Manager'
      }
    ]
  },
  {
    path: 'about',
    loadComponent: () => import('./about/about').then(m => m.About),
    title: 'About | Task Manager'
  },
  { path: 'not-found', component: NotFound, title: 'Not found | Task Manager' },
  { path: '**', component: NotFound, title: 'Not found | Task Manager' }
];