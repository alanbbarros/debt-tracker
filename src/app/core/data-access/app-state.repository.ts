import { Injectable, signal } from '@angular/core';
import {
  APP_STATE_SCHEMA_VERSION,
  AppDataExportV1,
  AppState,
  BudgetMonth,
  CategoryPlan,
  TransactionEntry
} from '../models/app.models';

const STORAGE_KEY = 'personal-financial-organizer.v1.state';

const DEFAULT_STATE: AppState = {
  months: [],
  categories: [],
  transactions: [],
  incomePlans: [],
  recurringRules: []
};

@Injectable({ providedIn: 'root' })
export class AppStateRepository {
  private readonly stateSignal = signal<AppState>(this.hydrateState());
  readonly state = this.stateSignal.asReadonly();

  setState(nextState: AppState): void {
    const normalized = this.normalizeState(nextState);
    this.stateSignal.set(normalized);
    this.persistState(normalized);
  }

  updateState(mutator: (draft: AppState) => void): void {
    const draft = this.cloneState(this.stateSignal());
    mutator(draft);
    const normalized = this.normalizeState(draft);
    this.stateSignal.set(normalized);
    this.persistState(normalized);
  }

  reset(): void {
    this.setState(this.cloneState(DEFAULT_STATE));
  }

  exportData(): AppDataExportV1 {
    const snapshot = this.stateSignal();
    return {
      schemaVersion: APP_STATE_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      months: snapshot.months,
      categories: snapshot.categories,
      transactions: snapshot.transactions
    };
  }

  importData(data: AppDataExportV1): void {
    if (!data || data.schemaVersion !== APP_STATE_SCHEMA_VERSION) {
      throw new Error('Versão de backup incompatível.');
    }

    this.setState({
      months: data.months ?? [],
      categories: data.categories ?? [],
      transactions: data.transactions ?? [],
      incomePlans: [],
      recurringRules: []
    });
  }

  private hydrateState(): AppState {
    if (typeof window === 'undefined' || !window.localStorage) {
      return this.cloneState(DEFAULT_STATE);
    }

    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return this.cloneState(DEFAULT_STATE);
    }

    try {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      return this.normalizeState({
        months: parsed.months ?? [],
        categories: parsed.categories ?? [],
        transactions: parsed.transactions ?? [],
        incomePlans: parsed.incomePlans ?? [],
        recurringRules: parsed.recurringRules ?? []
      });
    } catch {
      return this.cloneState(DEFAULT_STATE);
    }
  }

  private persistState(state: AppState): void {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  private cloneState(state: AppState): AppState {
    return JSON.parse(JSON.stringify(state)) as AppState;
  }

  private normalizeState(state: AppState): AppState {
    const months = [...state.months].sort((a, b) => a.id.localeCompare(b.id));
    const categories = [...state.categories].sort((a, b) => a.name.localeCompare(b.name));
    const transactions = [...state.transactions].sort((a, b) =>
      `${a.date}-${a.id}`.localeCompare(`${b.date}-${b.id}`)
    );

    return {
      months: this.uniqueById(months),
      categories: this.uniqueById(categories),
      transactions: this.uniqueById(transactions),
      incomePlans: this.uniqueById(state.incomePlans),
      recurringRules: this.uniqueById(state.recurringRules)
    };
  }

  private uniqueById<T extends BudgetMonth | CategoryPlan | TransactionEntry | { id: string }>(items: T[]): T[] {
    const seen = new Set<string>();
    return items.filter((item) => {
      if (seen.has(item.id)) {
        return false;
      }
      seen.add(item.id);
      return true;
    });
  }
}
