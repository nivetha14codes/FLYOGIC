
import { Routes } from '@angular/router';
import { VerifyTicket } from './verify-ticket/verify-ticket';
import { AdminDashboard } from './admin-dashboard/admin-dashboard';
import { adminAuthGuard } from './admin-auth-guard';

export const routes: Routes = [
  {
    path: 'verify-ticket',
    component: VerifyTicket
  },
  {
    path: 'admin',
    component: AdminDashboard,
    canActivate: [adminAuthGuard]
  }
];
