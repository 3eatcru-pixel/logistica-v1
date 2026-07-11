import { Injectable, signal, computed, inject } from '@angular/core';
import { LoggerService } from '../core/logger';

export interface Transacao {
  id: string;
  tipo: 'Receita' | 'Despesa';
  descricao: string;
  valor: number;
  data: Date;
  status: 'Pendente' | 'Pago' | 'Recebido';
}

@Injectable({ providedIn: 'root' })
export class FinanceiroEngine {
  private logger = inject(LoggerService);
  readonly transacoes = signal<Transacao[]>([
    { id: '1', tipo: 'Receita', descricao: 'Frete Cliente A', valor: 4500, data: new Date(), status: 'Recebido' },
    { id: '2', tipo: 'Despesa', descricao: 'Combustível Frota', valor: 1200, data: new Date(), status: 'Pago' },
  ]);
  
  readonly saldoTotal = computed(() => {
    return this.transacoes().reduce((acc, t) => {
      if (t.status === 'Recebido') return acc + t.valor;
      if (t.status === 'Pago') return acc - t.valor;
      return acc;
    }, 0);
  });

  constructor() {
    this.logger.info('FinanceiroEngine', 'Inicializado');
  }

  adicionarTransacao(transacao: Transacao) {
    this.transacoes.update(t => [transacao, ...t]);
    this.logger.info('FinanceiroEngine', 'Transação adicionada', transacao);
  }
}
