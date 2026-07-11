import { Injectable, signal, inject } from '@angular/core';
import { LoggerService } from '../core/logger';
import { EventBusService } from '../core/event-bus';

export interface ControlePatio {
  id: string;
  placa: string;
  motorista: string;
  operacao: 'Carga' | 'Descarga';
  entrada: Date;
  saida?: Date;
  status: 'Aguardando' | 'Em Operação' | 'Liberado';
}

@Injectable({ providedIn: 'root' })
export class PatioEngine {
  private logger = inject(LoggerService);
  private eventBus = inject(EventBusService);
  
  readonly controles = signal<ControlePatio[]>([
    { id: '1', placa: 'AAA-1111', motorista: 'João Silva', operacao: 'Descarga', entrada: new Date(), status: 'Aguardando' }
  ]);

  constructor() {
    this.logger.info('PatioEngine', 'Inicializado');
  }

  registrarEntrada(controle: Omit<ControlePatio, 'id' | 'entrada' | 'status'>) {
    const novo: ControlePatio = {
      ...controle,
      id: Math.random().toString(36).substring(2, 9),
      entrada: new Date(),
      status: 'Aguardando'
    };
    this.controles.update(c => [novo, ...c]);
    this.logger.info('PatioEngine', 'Entrada registrada', novo);
    this.eventBus.emit({ type: 'VEICULO_PATIO_ENTRADA', payload: novo });
  }

  atualizarStatus(id: string, status: ControlePatio['status']) {
    this.controles.update(c => c.map(item => item.id === id ? { ...item, status, saida: status === 'Liberado' ? new Date() : item.saida } : item));
    this.eventBus.emit({ type: 'VEICULO_PATIO_STATUS_ALTERADO', payload: { id, status } });
  }
}
