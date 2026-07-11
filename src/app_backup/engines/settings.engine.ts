import { Injectable, signal, inject } from '@angular/core';
import { LoggerService } from '../core/logger';
import { EventBusService } from '../core/event-bus';

export interface EmpresaConfig {
  razaoSocial: string;
  cnpj: string;
  inscricaoEstadual: string;
  endereco: string;
}

@Injectable({
  providedIn: 'root'
})
export class SettingsEngine {
  private logger = inject(LoggerService);
  private eventBus = inject(EventBusService);

  private state = signal<EmpresaConfig>({
    razaoSocial: 'Logística & Transportes S.A.',
    cnpj: '12.345.678/0001-99',
    inscricaoEstadual: '123.456.789.000',
    endereco: 'Av. das Nações Unidas, 14401 - São Paulo/SP'
  });

  readonly config = this.state.asReadonly();

  updateConfig(newConfig: Partial<EmpresaConfig>) {
    this.state.update(current => ({ ...current, ...newConfig }));
    this.logger.info('SettingsEngine', 'Configurações da empresa atualizadas', newConfig);
    this.eventBus.emit({ type: 'CONFIG_UPDATED', payload: this.state() });
  }
}
