import { Injectable, signal, inject } from '@angular/core';
import { LoggerService } from '../core/logger';
import { EventBusService } from '../core/event-bus';

export interface Titulo {
  id: string;
  documento: string;
  cliente: string;
  vencimento: string;
  valor: number;
  status: 'A Vencer' | 'Vencido' | 'Pago';
  tipo: 'Receita' | 'Despesa';
}

@Injectable({
  providedIn: 'root'
})
export class FinanceiroEngine {
  private logger = inject(LoggerService);
  private eventBus = inject(EventBusService);

  private state = signal<Titulo[]>([
    { id: '1', documento: 'FAT-2938', cliente: 'Indústria ABC Ltda', vencimento: '12/10/2026', valor: 15400, status: 'A Vencer', tipo: 'Receita' },
    { id: '2', documento: 'FAT-2930', cliente: 'Comércio XYZ S.A', vencimento: '10/10/2026', valor: 8950.50, status: 'Vencido', tipo: 'Receita' },
    { id: '3', documento: 'DESP-102', cliente: 'Posto Estrela', vencimento: '15/10/2026', valor: 3200, status: 'A Vencer', tipo: 'Despesa' },
    { id: '4', documento: 'FAT-2941', cliente: 'Distribuidora Sul', vencimento: '08/10/2026', valor: 42100, status: 'Pago', tipo: 'Receita' }
  ]);

  readonly titulos = this.state.asReadonly();

  faturar(titulo: Omit<Titulo, 'id' | 'documento'>) {
    const newTitulo: Titulo = {
      ...titulo,
      id: Math.random().toString(36).substring(2, 9),
      documento: `FAT-${Math.floor(Math.random() * 9000) + 1000}`
    };

    this.state.update(t => [newTitulo, ...t]);
    this.logger.info('FinanceiroEngine', 'Novo título gerado', newTitulo);
    this.eventBus.emit({ type: 'TITULO_GERADO', payload: newTitulo });
  }

  registrarPagamento(id: string) {
    this.state.update(t => t.map(item => item.id === id ? { ...item, status: 'Pago' } : item));
    this.logger.info('FinanceiroEngine', `Título ${id} pago`);
    this.eventBus.emit({ type: 'TITULO_PAGO', payload: id });
  }
}
