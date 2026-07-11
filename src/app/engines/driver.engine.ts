import { Injectable, signal, inject } from '@angular/core';
import { LoggerService } from '../core/logger';
import { EventBusService } from '../core/event-bus';

export interface Driver {
  id: string;
  name: string;
  cnh: string;
  category: string;
  status: 'Disponível' | 'Em Viagem' | 'Férias/Afastado';
}

@Injectable({
  providedIn: 'root'
})
export class DriverEngine {
  private logger = inject(LoggerService);
  private eventBus = inject(EventBusService);

  private state = signal<Driver[]>([
    { id: '1', name: 'João Silva', cnh: '12345678901', category: 'E', status: 'Disponível' },
    { id: '2', name: 'Carlos Souza', cnh: '09876543210', category: 'D', status: 'Em Viagem' },
    { id: '3', name: 'Marcos Roberto', cnh: '56789012345', category: 'E', status: 'Em Viagem' }
  ]);

  readonly drivers = this.state.asReadonly();

  addDriver(driver: Omit<Driver, 'id'>) {
    const newDriver: Driver = {
      ...driver,
      id: Math.random().toString(36).substring(2, 9)
    };

    this.state.update(d => [newDriver, ...d]);
    this.logger.info('DriverEngine', 'Novo motorista adicionado', newDriver);
    this.eventBus.emit({ type: 'DRIVER_ADDED', payload: newDriver });
  }

  updateStatus(id: string, status: Driver['status']) {
    this.state.update(d => d.map(item => item.id === id ? { ...item, status } : item));
    this.logger.info('DriverEngine', `Status do motorista ${id} alterado para ${status}`);
    this.eventBus.emit({ type: 'DRIVER_STATUS_CHANGED', payload: { id, status } });
  }

  updateDriver(id: string, payload: Partial<Driver>) {
    this.state.update(d => d.map(item => item.id === id ? { ...item, ...payload } : item));
    this.logger.info('DriverEngine', `Motorista ${id} alterado`, payload);
  }
}
