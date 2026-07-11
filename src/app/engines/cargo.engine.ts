import { Injectable, signal, inject } from '@angular/core';
import { LoggerService } from '../core/logger';
import { EventBusService } from '../core/event-bus';

export interface Cargo {
  id: string;
  orderNumber: string;
  client: string;
  origin: string;
  destination: string;
  vehiclePlate?: string;
  driverId?: string;
  status: 'Aguard. Embarque' | 'Em Rota' | 'Entregue' | 'Atrasado';
  value: number;
}

@Injectable({
  providedIn: 'root'
})
export class CargoEngine {
  private logger = inject(LoggerService);
  private eventBus = inject(EventBusService);

  private state = signal<Cargo[]>([
    { id: '1', orderNumber: '#CG-8402', client: 'Indústria ABC Ltda', origin: 'SP', destination: 'RJ', vehiclePlate: 'ABC-1234', status: 'Em Rota', value: 15400 },
    { id: '2', orderNumber: '#CG-8403', client: 'Comércio XYZ S.A', origin: 'MG', destination: 'BA', vehiclePlate: 'XYZ-9876', status: 'Atrasado', value: 8950 },
    { id: '3', orderNumber: '#CG-8404', client: 'Distribuidora Sul', origin: 'PR', destination: 'SC', status: 'Aguard. Embarque', value: 42100 }
  ]);

  readonly cargas = this.state.asReadonly();

  dispatch(id: string, plate: string, driverId: string) {
    this.state.update(c => c.map(item => item.id === id ? { ...item, vehiclePlate: plate, driverId, status: 'Em Rota' } : item));
    this.logger.info('CargoEngine', `Carga ${id} despachada no veículo ${plate} com motorista ${driverId}`);
    this.eventBus.emit({ type: 'CARGO_DISPATCHED', payload: { id, plate, driverId } });
  }

  addCargo(cargo: Omit<Cargo, 'id' | 'orderNumber'>) {
    const newCargo: Cargo = {
      ...cargo,
      id: Math.random().toString(36).substring(2, 9),
      orderNumber: `#CG-${Math.floor(Math.random() * 9000) + 1000}`
    };
    
    this.state.update(c => [...c, newCargo]);
    this.logger.info('CargoEngine', 'Nova carga adicionada', newCargo);
    this.eventBus.emit({ type: 'CARGO_ADDED', payload: newCargo });
  }

  updateCargoStatus(id: string, status: Cargo['status']) {
    this.state.update(c => c.map(item => item.id === id ? { ...item, status } : item));
  }

  updateCargo(cargoId: string, payload: Partial<Cargo>) {
    this.state.update(c => c.map(item => item.id === cargoId ? { ...item, ...payload } : item));
    this.logger.info('CargoEngine', `Carga ${cargoId} atualizada pelo admin`, payload);
  }
}
