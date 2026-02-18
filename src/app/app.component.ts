import { Component } from '@angular/core';
import { HeaderComponent } from './components/header/header.component';
import { KpiCardComponent } from './components/kpi-card/kpi-card.component';
import { TimelineListComponent } from './components/timeline-list/timeline-list.component';
import { MonthlyOverviewComponent } from './components/monthly-overview/monthly-overview.component';
import { DebtListComponent } from './components/debt-list/debt-list.component';
import { AlertsPanelComponent } from './components/alerts-panel/alerts-panel.component';
import { QuickActionsComponent } from './components/quick-actions/quick-actions.component';
import { alerts, debts, events, kpis, monthSnapshots } from './data/dashboard.mock';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    HeaderComponent,
    KpiCardComponent,
    TimelineListComponent,
    MonthlyOverviewComponent,
    DebtListComponent,
    AlertsPanelComponent,
    QuickActionsComponent
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  protected readonly kpis = kpis;
  protected readonly events = events;
  protected readonly monthSnapshots = monthSnapshots;
  protected readonly debts = debts;
  protected readonly alerts = alerts;
}
