import { Injectable, signal, inject } from '@angular/core';
import { LoggerService } from '../core/logger';
import { EventBusService } from '../core/event-bus';

export interface Parceiro {
  id: string;
  nome: string;
  documento: string;
  tipo: 'Cliente' | 'Fornecedor' | 'Transportadora';
  localidade: string;
  status: 'Ativo' | 'Inativo';
}

@Injectable({
  providedIn: 'root'
})
export class CrmEngine {
  private logger = inject(LoggerService);
  private eventBus = inject(EventBusService);

  private state = signal<Parceiro[]>([
    { id: '1', nome: 'Indústria ABC Ltda', documento: '12.345.678/0001-90', tipo: 'Cliente', localidade: 'São Paulo / SP', status: 'Ativo' },
    { id: '2', nome: 'Pneus & Cia S.A', documento: '98.765.432/0001-10', tipo: 'Fornecedor', localidade: 'Campinas / SP', status: 'Ativo' },
    { id: '3', nome: 'TransLitoral Log', documento: '45.678.901/0001-45', tipo: 'Transportadora', localidade: 'Santos / SP', status: 'Inativo' },
    { id: '4', nome: 'Distribuidora Sul', documento: '11.222.333/0001-44', tipo: 'Cliente', localidade: 'Curitiba / PR', status: 'Ativo' }
  ]);

  readonly parceiros = this.state.asReadonly();

  adicionarParceiro(parceiro: Omit<Parceiro, 'id'>) {
    const newParceiro: Parceiro = {
      ...parceiro,
      id: Math.random().toString(36).substring(2, 9)
    };

    this.state.update(p => [newParceiro, ...p]);
    this.logger.info('CrmEngine', 'Novo parceiro adicionado', newParceiro);
    this.eventBus.emit({ type: 'PARCEIRO_ADICIONADO', payload: newParceiro });
  }

  alterarStatus(id: string, status: Parceiro['status']) {
    this.state.update(p => p.map(item => item.id === id ? { ...item, status } : item));
    this.logger.info('CrmEngine', `Status do parceiro ${id} alterado para ${status}`);
    this.eventBus.emit({ type: 'STATUS_PARCEIRO_ALTERADO', payload: { id, status } });
  }

  updateParceiro(id: string, payload: Partial<Parceiro>) {
    this.state.update(p => p.map(item => item.id === id ? { ...item, ...payload } : item));
    this.logger.info('CrmEngine', `Parceiro ${id} atualizado`, payload);
  }
}
