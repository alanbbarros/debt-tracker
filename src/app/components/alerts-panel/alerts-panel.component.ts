import { Component, Input } from '@angular/core';
import { NgClass } from '@angular/common';
import { RiskAlert } from '../../data/dashboard.types';

@Component({
  selector: 'app-alerts-panel',
  standalone: true,
  imports: [NgClass],
  templateUrl: './alerts-panel.component.html',
  styleUrl: './alerts-panel.component.scss'
})
export class AlertsPanelComponent {
  @Input({ required: true }) alerts: RiskAlert[] = [];
}
