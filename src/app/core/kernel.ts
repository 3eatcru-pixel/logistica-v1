import { Injectable, inject } from '@angular/core';
import { LoggerService } from './logger';
import { EventBusService, AppEvent } from './event-bus';
import { ConfigService } from './config';
import { AuthEngine } from '../engines/auth.engine';

@Injectable({
  providedIn: 'root'
})
export class KernelService {
  private logger = inject(LoggerService);
  private eventBus = inject(EventBusService);
  private config = inject(ConfigService);
  private auth = inject(AuthEngine);

  boot() {
    this.logger.info('Kernel', 'Booting system...');
    
    // Listen to global events
    this.eventBus.events$.subscribe((event: AppEvent) => {
      this.logger.info('Kernel', `System Event Triggered: ${event.type}`, event.payload);
    });

    // Check auth status
    const session = this.auth.session();
    if (session.isAuthenticated) {
      this.logger.info('Kernel', `System initialized for user: ${session.user?.name}`);
    } else {
      this.logger.info('Kernel', 'System initialized in anonymous mode');
    }
    
    this.logger.info('Kernel', 'System booted successfully.');
  }
}
