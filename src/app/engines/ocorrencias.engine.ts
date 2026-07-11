import { Injectable, signal, inject } from '@angular/core';
import { LoggerService } from '../core/logger';
import { EventBusService } from '../core/event-bus';

export interface Ocorrencia {
  id: string;
  cargaId: string;
  tipo: 'Atraso' | 'Avaria' | 'Acidente' | 'Multa' | 'Outros';
  descricao: string;
  data: Date;
  status: 'Aberta' | 'Em Tratativa' | 'Resolvida';
  impactoFinanceiro?: number;
}

@Injectable({
  providedIn: 'root'
})
export class OcorrenciasEngine {
  private logger = inject(LoggerService);
  private eventBus = inject(EventBusService);

  private state = signal<Ocorrencia[]>([
    { id: '1', cargaId: 'CG-8402', tipo: 'Atraso', descricao: 'Trânsito intenso na rodovia Dutra.', data: new Date(Date.now() - 86400000), status: 'Aberta' },
    { id: '2', cargaId: 'CG-8399', tipo: 'Avaria', descricao: 'Caixa danificada durante descarregamento.', data: new Date(Date.now() - 172800000), status: 'Em Tratativa', impactoFinanceiro: 350.00 }
  ]);
  
  readonly ocorrencias = this.state.asReadonly();

  constructor() {
    this.logger.info('OcorrenciasEngine', 'Inicializado');
  }

  registrarOcorrencia(oc: Omit<Ocorrencia, 'id' | 'data' | 'status'>) {
    const newOc: Ocorrencia = {
      ...oc,
      id: Math.random().toString(36).substring(2, 9),
      data: new Date(),
      status: 'Aberta'
    };
    this.state.update(list => [newOc, ...list]);
    this.logger.info('OcorrenciasEngine', 'Nova ocorrência registrada', newOc);
    this.eventBus.emit({ type: 'OCORRENCIA_REGISTERED', payload: newOc });
  }

  atualizarStatus(id: string, status: Ocorrencia['status']) {
    this.state.update(list => list.map(item => item.id === id ? { ...item, status } : item));
    this.logger.info('OcorrenciasEngine', `Ocorrência ${id} alterada para ${status}`);
    this.eventBus.emit({ type: 'OCORRENCIA_STATUS_CHANGED', payload: { id, status } });
  }
}
