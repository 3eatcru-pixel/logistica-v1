import { Injectable, inject } from '@angular/core';
import { LoggerService } from '../core/logger';
import { EventBusService } from '../core/event-bus';

@Injectable({
  providedIn: 'root'
})
export class StorageEngine {
  private logger = inject(LoggerService);
  private eventBus = inject(EventBusService);

  constructor() {
    this.logger.info('StorageEngine', 'Inicializado - Armazenamento de arquivos pronto.');
  }

  async uploadFile(file: File, path: string): Promise<string> {
    this.logger.info('StorageEngine', `Simulando upload: ${file.name} -> ${path}`);
    const fakeUrl = `https://storage.nexuslog.com/${path}/${file.name}`;
    this.eventBus.emit({ type: 'FILE_UPLOADED', payload: { url: fakeUrl, name: file.name } });
    return fakeUrl;
  }

  async downloadFile(url: string): Promise<void> {
    this.logger.info('StorageEngine', `Simulando download: ${url}`);
  }
}
