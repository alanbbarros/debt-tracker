import { Component, Input } from '@angular/core';
import { KpiData } from '../../data/dashboard.types';

@Component({
  selector: 'app-kpi-card',
  standalone: true,
  templateUrl: './kpi-card.component.html',
  styleUrl: './kpi-card.component.scss'
})
export class KpiCardComponent {
  @Input({ required: true }) data!: KpiData;
}
