import { Component, Input } from '@angular/core';
import { CurrencyPipe, NgClass } from '@angular/common';
import { DebtItem } from '../../data/dashboard.types';

@Component({
  selector: 'app-debt-list',
  standalone: true,
  imports: [CurrencyPipe, NgClass],
  templateUrl: './debt-list.component.html',
  styleUrl: './debt-list.component.scss'
})
export class DebtListComponent {
  @Input({ required: true }) debts: DebtItem[] = [];
}
