import { Injectable, signal, inject } from '@angular/core';
import { LoggerService } from '../core/logger';

export interface Manutencao {
  id: string;
  veiculo: string;
  tipo: 'Preventiva' | 'Corretiva';
  descricao: string;
  custo: number;
  data: Date;
  status: 'Agendada' | 'Em Andamento' | 'Concluída';
}

@Injectable({ providedIn: 'root' })
export class ManutencaoEngine {
  private logger = inject(LoggerService);
  
  readonly ordens = signal<Manutencao[]>([
    { id: '1', veiculo: 'Caminhão XYZ-1234', tipo: 'Preventiva', descricao: 'Troca de Óleo', custo: 800, data: new Date(), status: 'Concluída' },
    { id: '2', veiculo: 'Van ABC-9876', tipo: 'Corretiva', descricao: 'Reparo Freios', custo: 2500, data: new Date(), status: 'Em Andamento' }
  ]);

  constructor() {
    this.logger.info('ManutencaoEngine', 'Inicializado');
  }

  adicionarOrdem(ordem: Manutencao) {
    this.ordens.update(o => [ordem, ...o]);
    this.logger.info('ManutencaoEngine', 'Ordem adicionada', ordem);
  }
}
