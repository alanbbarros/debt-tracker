import { Routes } from '@angular/router';
import { HomeRedirectComponent } from './features/home-redirect/home-redirect.component';
import { OnboardingPage } from './features/onboarding/onboarding.page';
import { DashboardPage } from './features/dashboard/dashboard.page';
import { TransactionsPage } from './features/transactions/transactions.page';
import { CategoriesPage } from './features/categories/categories.page';
import { YearReportPage } from './features/reports/year-report.page';
import { DataSettingsPage } from './features/settings/data-settings.page';

export const routes: Routes = [
  { path: '', component: HomeRedirectComponent },
  { path: 'onboarding', component: OnboardingPage },
  { path: 'dashboard/:month', component: DashboardPage },
  { path: 'transactions', component: TransactionsPage },
  { path: 'categories', component: CategoriesPage },
  { path: 'reports/year/:year', component: YearReportPage },
  { path: 'settings/data', component: DataSettingsPage },
  { path: '**', redirectTo: '' }
];
