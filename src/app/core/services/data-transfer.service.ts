import { Injectable } from '@angular/core';
import { AppDataExportV1, APP_STATE_SCHEMA_VERSION } from '../models/app.models';
import { AppStateRepository } from '../data-access/app-state.repository';

@Injectable({ providedIn: 'root' })
export class DataTransferService {
  constructor(private readonly repository: AppStateRepository) {}

  exportBackup(): void {
    const payload = this.repository.exportData();
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `financial-organizer-backup-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async importBackup(file: File): Promise<void> {
    const raw = await file.text();
    const parsed = JSON.parse(raw) as AppDataExportV1;
    if (parsed.schemaVersion !== APP_STATE_SCHEMA_VERSION) {
      throw new Error('Arquivo de backup incompatível com a versão atual.');
    }
    this.repository.importData(parsed);
  }
}
