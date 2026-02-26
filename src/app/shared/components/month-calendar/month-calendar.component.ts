import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges } from '@angular/core';
import { DailyProjection, MonthId } from '../../../core/models/app.models';
import { CalendarEventItem } from '../../../core/stores/projection.store';
import { parseMonthId } from '../../../core/utils/date.utils';

interface CalendarCell {
  date: string;
  dayNumber: number;
  projection?: DailyProjection;
  events: CalendarEventItem[];
}

@Component({
  selector: 'app-month-calendar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './month-calendar.component.html',
  styleUrl: './month-calendar.component.scss'
})
export class MonthCalendarComponent implements OnChanges {
  @Input({ required: true }) monthId!: MonthId;
  @Input({ required: true }) projections: DailyProjection[] = [];
  @Input({ required: true }) events: CalendarEventItem[] = [];

  readonly weekdays = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
  cells: (CalendarCell | null)[] = [];

  ngOnChanges(): void {
    this.cells = this.buildCells();
  }

  private buildCells(): (CalendarCell | null)[] {
    const projectionByDate = new Map(this.projections.map((projection) => [projection.date, projection]));
    const eventsByDate = new Map<string, CalendarEventItem[]>();
    this.events.forEach((event) => {
      const bucket = eventsByDate.get(event.date) ?? [];
      bucket.push(event);
      eventsByDate.set(event.date, bucket);
    });

    const { year, month1Based } = parseMonthId(this.monthId);
    const firstDay = new Date(year, month1Based - 1, 1);
    const totalDays = new Date(year, month1Based, 0).getDate();
    const leadingEmpty = (firstDay.getDay() + 6) % 7;
    const cells: (CalendarCell | null)[] = [];

    for (let i = 0; i < leadingEmpty; i += 1) {
      cells.push(null);
    }

    for (let day = 1; day <= totalDays; day += 1) {
      const date = `${year}-${String(month1Based).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      cells.push({
        date,
        dayNumber: day,
        projection: projectionByDate.get(date),
        events: (eventsByDate.get(date) ?? []).slice(0, 2)
      });
    }

    while (cells.length % 7 !== 0) {
      cells.push(null);
    }

    return cells;
  }
}
