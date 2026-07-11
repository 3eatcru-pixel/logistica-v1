import { Injectable, signal, inject } from '@angular/core';
import { LoggerService } from '../core/logger';
import { EventBusService } from '../core/event-bus';

export interface RegistroRecebimento {
  id: string;
  fornecedor: string;
  nfVenda: string;
  nfRemessa: string;
  codProduto: string;
  descricao: string;
  lote: string;
  pedido: string;
  obs: string;
  fab: string;
  liquido: number;
  bruto: number;
  placa: string;
}

@Injectable({
  providedIn: 'root'
})
export class RecebimentoEngine {
  private logger = inject(LoggerService);
  private eventBus = inject(EventBusService);

  private state = signal<RegistroRecebimento[]>([
    {
      id: '1',
      fornecedor: 'Pneus & Cia S.A',
      nfVenda: '9848',
      nfRemessa: '86645808',
      codProduto: '300000067028',
      descricao: 'TAMPA BIINJETADA COM SLEEVE LILAS FLIP PRETO 50mm SNAPON 25056',
      lote: '13467',
      pedido: '86645808',
      obs: 'Nº PALLET 674092',
      fab: '5/30/2024',
      liquido: 107.10,
      bruto: 142.10,
      placa: 'MIG0C94'
    },
    {
      id: '2',
      fornecedor: 'Indústria ABC Ltda',
      nfVenda: '9848',
      nfRemessa: '86645808',
      codProduto: '300000067028',
      descricao: 'TAMPA BIINJETADA COM SLEEVE LILAS FLIP PRETO 50mm SNAPON 25056',
      lote: '13467',
      pedido: '86645808',
      obs: '674095',
      fab: '5/31/2024',
      liquido: 107.10,
      bruto: 142.10,
      placa: 'MIG0C94'
    },
    {
      id: '3',
      fornecedor: 'TransLitoral Log',
      nfVenda: '9849',
      nfRemessa: '86645865',
      codProduto: '300000067040',
      descricao: 'TAMPA BIINJETADA COM SLEEVE VINHO FLIP PRETO 50mm SNAPON 25056',
      lote: '13470',
      pedido: '86645865',
      obs: '674424',
      fab: '6/21/2024',
      liquido: 122.40,
      bruto: 159.18,
      placa: 'MIG0C94'
    }
  ]);

  readonly registros = this.state.asReadonly();

  addRegistro(registro: Omit<RegistroRecebimento, 'id'>) {
    const newRegistro: RegistroRecebimento = {
      ...registro,
      id: Math.random().toString(36).substring(2, 9)
    };
    this.state.update(regs => [newRegistro, ...regs]);
    this.logger.info('RecebimentoEngine', 'Novo registro de recebimento', newRegistro);
    this.eventBus.emit({ type: 'RECEBIMENTO_ADICIONADO', payload: newRegistro });
  }

  updateRegistro(id: string, payload: Partial<RegistroRecebimento>) {
    this.state.update(regs => regs.map(req => req.id === id ? { ...req, ...payload } : req));
    this.logger.info('RecebimentoEngine', `Registro ${id} atualizado`, payload);
  }

  deleteRegistro(id: string) {
    this.state.update(regs => regs.filter(req => req.id !== id));
    this.logger.info('RecebimentoEngine', `Registro ${id} deletado`);
  }
}
