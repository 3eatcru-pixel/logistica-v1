import { Injectable, signal, inject } from '@angular/core';
import { LoggerService } from '../core/logger';

export interface NotaFiscal {
  id: string;
  numero: string;
  tomador?: string;
  valor?: number;
  data?: Date;
}

@Injectable({ providedIn: 'root' })
export class FiscalEngine {
  private logger = inject(LoggerService);
  readonly notas = signal<NotaFiscal[]>([]);
  constructor() {
    this.logger.info('FiscalEngine', 'Inicializado');
  }
  
  adicionarNota(nota: NotaFiscal) {
    this.notas.update(notas => [nota, ...notas]);
    this.logger.info('FiscalEngine', 'Nova nota emitida', nota);
  }
}
