import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { DataTransferService } from '../../core/services/data-transfer.service';
import { AppStateRepository } from '../../core/data-access/app-state.repository';

@Component({
  selector: 'app-data-settings-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './data-settings.page.html',
  styleUrl: './data-settings.page.scss'
})
export class DataSettingsPage {
  private readonly dataTransferService = inject(DataTransferService);
  private readonly repository = inject(AppStateRepository);

  protected message = '';
  protected messageType: 'info' | 'success' | 'error' = 'info';

  protected exportData(): void {
    this.dataTransferService.exportBackup();
    this.setMessage('Backup exportado com sucesso.', 'success');
  }

  protected async importData(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    try {
      await this.dataTransferService.importBackup(file);
      this.setMessage('Backup importado com sucesso.', 'success');
    } catch (error) {
      this.setMessage((error as Error).message, 'error');
    } finally {
      input.value = '';
    }
  }

  protected clearAll(): void {
    if (!window.confirm('Limpar todos os dados locais? Esta ação não pode ser desfeita.')) {
      return;
    }
    this.repository.reset();
    this.setMessage('Todos os dados locais foram removidos.', 'info');
  }

  private setMessage(message: string, type: 'info' | 'success' | 'error'): void {
    this.message = message;
    this.messageType = type;
  }
}
