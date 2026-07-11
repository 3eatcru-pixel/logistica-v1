import { Injectable, signal, inject } from '@angular/core';
import { LoggerService } from '../core/logger';
import { EventBusService } from '../core/event-bus';
import { NotificationEngine } from './notification.engine';

export interface Report {
  id: string;
  name: string;
  module: 'Frota' | 'Financeiro' | 'Estoque' | 'Cargas' | 'CRM' | 'Fiscal';
  generatedAt: string;
  format: 'PDF' | 'XLSX' | 'CSV';
}

@Injectable({
  providedIn: 'root'
})
export class ReportsEngine {
  private logger = inject(LoggerService);
  private eventBus = inject(EventBusService);
  private notifications = inject(NotificationEngine);

  private state = signal<Report[]>([
    { id: '1', name: 'Fechamento Mensal - Frota Própria', module: 'Frota', generatedAt: new Date().toISOString(), format: 'PDF' },
    { id: '2', name: 'Extrato de Contas a Receber', module: 'Financeiro', generatedAt: new Date(Date.now() - 86400000).toISOString(), format: 'XLSX' }
  ]);

  readonly reports = this.state.asReadonly();

  generateReport(module: Report['module'], name: string, format: Report['format']) {
    const newReport: Report = {
      id: Math.random().toString(36).substring(2, 9),
      name,
      module,
      generatedAt: new Date().toISOString(),
      format
    };

    this.state.update(r => [newReport, ...r]);
    this.logger.info('ReportsEngine', 'Novo relatório gerado', newReport);
    this.eventBus.emit({ type: 'REPORT_GENERATED', payload: newReport });
    this.notifications.notify({
      title: 'Relatório Gerado',
      message: `O relatório "${name}" está pronto para download.`,
      type: 'Success'
    });
  }
}
