import { Injectable, signal, inject } from '@angular/core';
import { LoggerService } from '../core/logger';

export interface ConfiguracaoGeral {
  nomeEmpresa: string;
  cnpj: string;
  emailContato: string;
  telefone: string;
  notificacoesAtivas: boolean;
  limiteAlertaEstoque: number;
}

@Injectable({ providedIn: 'root' })
export class SettingsEngine {
  private logger = inject(LoggerService);
  
  readonly config = signal<ConfiguracaoGeral>({
    nomeEmpresa: 'LogisPro Transportes e Logística LTDA',
    cnpj: '45.123.456/0001-99',
    emailContato: 'contato@logispro.com.br',
    telefone: '(11) 4002-8922',
    notificacoesAtivas: true,
    limiteAlertaEstoque: 15
  });

  constructor() {
    this.logger.info('SettingsEngine', 'Inicializado');
  }

  atualizarConfig(novaConfig: Partial<ConfiguracaoGeral>) {
    this.config.update(c => ({ ...c, ...novaConfig }));
    this.logger.info('SettingsEngine', 'Configurações atualizadas');
  }
}
