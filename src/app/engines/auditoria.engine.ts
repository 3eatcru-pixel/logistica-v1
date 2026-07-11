import { Injectable, signal, inject } from '@angular/core';
import { LoggerService } from '../core/logger';

export interface FaturaFrete {
  id: string;
  conhecimento: string;
  transportadora: string;
  valorPrevisto: number;
  valorCobrado: number;
  dataEmissao: Date;
  status: 'Em Análise' | 'Aprovada' | 'Glosada';
  motivoGlosa?: string;
}

@Injectable({ providedIn: 'root' })
export class AuditoriaEngine {
  private logger = inject(LoggerService);
  readonly faturas = signal<FaturaFrete[]>([
    { id: '1', conhecimento: 'CTE-100234', transportadora: 'TransLog Express', valorPrevisto: 1200, valorCobrado: 1250, dataEmissao: new Date(), status: 'Em Análise' },
    { id: '2', conhecimento: 'CTE-100235', transportadora: 'Rodoviário Sul', valorPrevisto: 850, valorCobrado: 850, dataEmissao: new Date(), status: 'Aprovada' },
    { id: '3', conhecimento: 'CTE-100236', transportadora: 'Norte Cargas', valorPrevisto: 3400, valorCobrado: 3800, dataEmissao: new Date(), status: 'Glosada', motivoGlosa: 'Cobrança indevida de pedágio (não previsto em contrato)' }
  ]);

  constructor() {
    this.logger.info('AuditoriaEngine', 'Inicializado');
  }

  registrarFatura(fatura: FaturaFrete) {
    this.faturas.update(f => [fatura, ...f]);
    this.logger.info('AuditoriaEngine', 'Fatura registrada para auditoria', fatura);
  }

  aplicarGlosa(id: string, motivo: string) {
    this.faturas.update(faturas => faturas.map(f => 
      f.id === id ? { ...f, status: 'Glosada', motivoGlosa: motivo } : f
    ));
    this.logger.info('AuditoriaEngine', `Glosa aplicada na fatura ${id}`, { motivo });
  }
  
  aprovarFatura(id: string) {
    this.faturas.update(faturas => faturas.map(f => 
      f.id === id ? { ...f, status: 'Aprovada' } : f
    ));
    this.logger.info('AuditoriaEngine', `Fatura ${id} aprovada`);
  }
}
