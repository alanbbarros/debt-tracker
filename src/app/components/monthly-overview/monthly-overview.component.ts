import { Component, Input } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { MonthlySnapshot } from '../../data/dashboard.types';

@Component({
  selector: 'app-monthly-overview',
  standalone: true,
  imports: [CurrencyPipe],
  templateUrl: './monthly-overview.component.html',
  styleUrl: './monthly-overview.component.scss'
})
export class MonthlyOverviewComponent {
  @Input({ required: true }) snapshots: MonthlySnapshot[] = [];
}
