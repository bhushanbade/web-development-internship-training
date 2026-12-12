import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { AdminPageComponent } from './pages/admin/admin.page';
import { LoginPageComponent } from './pages/login/login.page';
import { TaskDetailPageComponent } from './pages/task-detail/task-detail.page';
import { TaskListPageComponent } from './pages/task-list/task-list.page';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'tasks' },
  { path: 'tasks', component: TaskListPageComponent, title: 'Tasks | Day 17 Angular' },
  { path: 'tasks/:id', component: TaskDetailPageComponent, title: 'Task Details | Day 17 Angular' },
  { path: 'admin', component: AdminPageComponent, canActivate: [authGuard], title: 'Admin | Day 17 Angular' },
  { path: 'login', component: LoginPageComponent, title: 'Login | Day 17 Angular' },
  { path: '**', redirectTo: 'tasks' }
];
