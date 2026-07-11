import { Injectable, signal, inject } from '@angular/core';
import { LoggerService } from '../core/logger';
import { EventBusService } from '../core/event-bus';

export interface NotaFiscal {
  id: string;
  type: 'NF-e' | 'CT-e';
  number: string;
  date: string;
  recipient: string;
  value: number;
  status: 'Autorizada' | 'Processando' | 'Rejeitada' | 'Cancelada';
}

@Injectable({
  providedIn: 'root'
})
export class FiscalEngine {
  private logger = inject(LoggerService);
  private eventBus = inject(EventBusService);

  private state = signal<NotaFiscal[]>([
    { id: '1', type: 'NF-e', number: '001.234.567', date: 'Hoje, 14:32', recipient: 'Indústria ABC Ltda', value: 15400, status: 'Autorizada' },
    { id: '2', type: 'CT-e', number: '000.842.190', date: 'Hoje, 14:15', recipient: 'Comércio XYZ S.A', value: 1250.50, status: 'Processando' },
    { id: '3', type: 'NF-e', number: '001.234.566', date: 'Hoje, 11:20', recipient: 'Atacadão do Litoral', value: 42100, status: 'Rejeitada' },
    { id: '4', type: 'NF-e', number: '001.234.565', date: 'Ontem, 16:45', recipient: 'Distribuidora Sul', value: 5920, status: 'Cancelada' }
  ]);

  readonly notas = this.state.asReadonly();

  emitirNota(nota: Omit<NotaFiscal, 'id' | 'number' | 'status'>) {
    const newNota: NotaFiscal = {
      ...nota,
      id: Math.random().toString(36).substring(2, 9),
      number: `001.234.${Math.floor(Math.random() * 900) + 100}`,
      status: 'Processando'
    };

    this.state.update(n => [newNota, ...n]);
    this.logger.info('FiscalEngine', 'Nova nota emitida', newNota);
    this.eventBus.emit({ type: 'NOTA_EMITIDA', payload: newNota });

    // Simulate SEFAZ processing
    setTimeout(() => {
      this.state.update(n => n.map(item => item.id === newNota.id ? { ...item, status: 'Autorizada' } : item));
      this.eventBus.emit({ type: 'NOTA_AUTORIZADA', payload: newNota.id });
    }, 3000);
  }
}
