import { Component, Input } from '@angular/core';
import { CurrencyPipe, NgClass } from '@angular/common';
import { CashEvent } from '../../data/dashboard.types';

@Component({
  selector: 'app-timeline-list',
  standalone: true,
  imports: [CurrencyPipe, NgClass],
  templateUrl: './timeline-list.component.html',
  styleUrl: './timeline-list.component.scss'
})
export class TimelineListComponent {
  @Input({ required: true }) events: CashEvent[] = [];
}
