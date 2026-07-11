import { Injectable, inject } from '@angular/core';
import { LoggerService } from '../core/logger';

@Injectable({ providedIn: 'root' })
export class ReportsEngine {
  private logger = inject(LoggerService);
  constructor() {
    this.logger.info('ReportsEngine', 'Inicializado');
  }
}
