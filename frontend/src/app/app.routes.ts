import { Routes } from '@angular/router';
import { guestGuard, homeGuard, roleGuard } from './core/guards';
import { JournalComponent } from './features/admin/journal.component';
import { AdminRequestsComponent } from './features/admin/requests.component';
import { AdminScheduleComponent } from './features/admin/schedule.component';
import { UsersComponent } from './features/admin/users.component';
import { AdminWorkloadComponent } from './features/admin/workload.component';
import { LoginComponent } from './features/auth/login.component';
import { RegisterComponent } from './features/auth/register.component';
import { StudentScheduleComponent } from './features/student/schedule.component';
import { MyScheduleComponent } from './features/teacher/my-schedule.component';
import { TeacherRequestsComponent } from './features/teacher/requests.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent, canActivate: [guestGuard] },
  { path: 'register', component: RegisterComponent, canActivate: [guestGuard] },
  {
    path: 'admin',
    canActivate: [roleGuard('admin')],
    children: [
      { path: 'schedule', component: AdminScheduleComponent },
      { path: 'requests', component: AdminRequestsComponent },
      { path: 'workload', component: AdminWorkloadComponent },
      { path: 'users', component: UsersComponent },
      { path: 'journal', component: JournalComponent },
    ],
  },
  {
    path: 'teacher',
    canActivate: [roleGuard('teacher')],
    children: [
      { path: 'schedule', component: MyScheduleComponent },
      { path: 'requests', component: TeacherRequestsComponent },
    ],
  },
  {
    path: 'student',
    canActivate: [roleGuard('student')],
    children: [{ path: 'schedule', component: StudentScheduleComponent }],
  },
  // Любой другой адрес ведёт в кабинет по роли или на страницу входа
  { path: '**', canActivate: [homeGuard], children: [] },
];
