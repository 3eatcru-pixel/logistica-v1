import { Injectable, signal, inject } from '@angular/core';
import { LoggerService } from '../core/logger';
import { EventBusService } from '../core/event-bus';

export interface RegistroArmazenagem {
  id: string;
  codigo: string;
  descricao: string;
  quantidade: number;
  unMedida: string;
  valorUnitario: number;
  valorTotal: number;
  volumePP: number;
  quantidadeP: number;
  posicoesO: number;
  inicioArmazenagem: string;
  tempoEstoque: number;
  familia: string;
  nomePlanta: string;
  processoSrt: string;
  nomeFornecedor: string;
  pedido: string;
  numItemPedido: string;
  nfArmazenagem: string;
  nfPrimaria: string;
}

@Injectable({
  providedIn: 'root'
})
export class ArmazenagemEngine {
  private logger = inject(LoggerService);
  private eventBus = inject(EventBusService);

  private state = signal<RegistroArmazenagem[]>([
    {
      id: '1',
      codigo: '300000067076',
      descricao: 'FILME LAMINADO B. DE BAR. ALUMINIO 250MICRAS <150mm25012 PLB 6000',
      quantidade: 16829.82,
      unMedida: 'KG',
      valorUnitario: 10.57,
      valorTotal: 178044.05,
      volumePP: 0,
      quantidadeP: 832.487,
      posicoesO: 12,
      inicioArmazenagem: '6/27/2024',
      tempoEstoque: 14,
      familia: '',
      nomePlanta: 'NATAL',
      processoSrt: '',
      nomeFornecedor: '',
      pedido: '',
      numItemPedido: '',
      nfArmazenagem: '9337',
      nfPrimaria: ''
    }
  ]);

  readonly registros = this.state.asReadonly();

  addRegistro(registro: Omit<RegistroArmazenagem, 'id'>) {
    const newRegistro: RegistroArmazenagem = {
      ...registro,
      id: Math.random().toString(36).substring(2, 9)
    };
    this.state.update(regs => [newRegistro, ...regs]);
    this.logger.info('ArmazenagemEngine', 'Novo registro de armazenagem', newRegistro);
    this.eventBus.emit({ type: 'ARMAZENAGEM_ADICIONADA', payload: newRegistro });
  }

  updateRegistro(id: string, payload: Partial<RegistroArmazenagem>) {
    this.state.update(regs => regs.map(req => req.id === id ? { ...req, ...payload } : req));
    this.logger.info('ArmazenagemEngine', `Registro ${id} atualizado`, payload);
  }

  deleteRegistro(id: string) {
    this.state.update(regs => regs.filter(req => req.id !== id));
    this.logger.info('ArmazenagemEngine', `Registro ${id} deletado`);
  }
}
