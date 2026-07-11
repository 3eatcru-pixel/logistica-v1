import { Injectable, signal, inject } from '@angular/core';
import { LoggerService } from '../core/logger';
import { EventBusService } from '../core/event-bus';

export interface Rota {
  id: string;
  veiculo: string;
  motorista: string;
  cargoIds: string[];
  origem: string;
  destino: string;
  distanciaKm: number;
  dataPartida: Date;
  status: 'Planejada' | 'Em Trânsito' | 'Concluída';
}

@Injectable({ providedIn: 'root' })
export class RoteirizacaoEngine {
  private logger = inject(LoggerService);
  private eventBus = inject(EventBusService);
  
  readonly rotas = signal<Rota[]>([
    { id: '1', veiculo: 'ABC-1234', motorista: '1', cargoIds: [], origem: 'São Paulo - SP', destino: 'Rio de Janeiro - RJ', distanciaKm: 430, dataPartida: new Date(), status: 'Planejada' }
  ]);

  constructor() {
    this.logger.info('RoteirizacaoEngine', 'Inicializado');
  }

  adicionarRota(rota: Omit<Rota, 'id' | 'status' | 'dataPartida'>) {
    const novaRota: Rota = {
      ...rota,
      id: Math.random().toString(36).substring(2, 9),
      dataPartida: new Date(),
      status: 'Planejada'
    };
    this.rotas.update(r => [novaRota, ...r]);
    this.logger.info('RoteirizacaoEngine', 'Rota adicionada', novaRota);
  }

  atualizarStatus(id: string, status: Rota['status']) {
    this.rotas.update(r => r.map(item => item.id === id ? { ...item, status } : item));
    this.logger.info('RoteirizacaoEngine', `Status da rota ${id} atualizado para ${status}`);
    const rota = this.rotas().find(r => r.id === id);
    if (rota && status === 'Em Trânsito') {
      this.eventBus.emit({ type: 'ROTA_DESPACHADA', payload: rota });
    } else if (rota && status === 'Concluída') {
      this.eventBus.emit({ type: 'ROTA_CONCLUIDA', payload: rota });
    }
  }
}
