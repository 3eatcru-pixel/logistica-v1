import { Injectable, signal, inject } from '@angular/core';
import { LoggerService } from '../core/logger';
import { EventBusService } from '../core/event-bus';

export interface Vehicle {
  id: string;
  plate: string;
  model: string;
  status: 'Disponível' | 'Em Viagem' | 'Manutenção';
  mileage: number;
}

@Injectable({
  providedIn: 'root'
})
export class FleetEngine {
  private logger = inject(LoggerService);
  private eventBus = inject(EventBusService);

  private state = signal<Vehicle[]>([
    { id: '1', plate: 'ABC-1234', model: 'Volvo FH 540', status: 'Disponível', mileage: 124500 },
    { id: '2', plate: 'XYZ-9876', model: 'Scania R450', status: 'Em Viagem', mileage: 89200 },
    { id: '3', plate: 'DEF-5678', model: 'Mercedes Actros', status: 'Manutenção', mileage: 210150 }
  ]);

  get vehicles() {
    return this.state.asReadonly();
  }

  addVehicle(vehicle: Omit<Vehicle, 'id'>) {
    const newVehicle: Vehicle = {
      ...vehicle,
      id: Math.random().toString(36).substring(2, 9)
    };
    
    this.state.update(vehicles => [...vehicles, newVehicle]);
    
    this.logger.info('FleetEngine', 'Veículo adicionado', newVehicle);
    this.eventBus.emit({ type: 'FLEET_VEHICLE_ADDED', payload: newVehicle });
  }

  updateVehicleStatus(id: string, status: Vehicle['status']) {
    this.state.update(vehicles => 
      vehicles.map(v => v.id === id ? { ...v, status } : v)
    );
    this.logger.debug('FleetEngine', `Status do veículo ${id} atualizado para ${status}`);
  }

  updateVehicle(id: string, payload: Partial<Vehicle>) {
    this.state.update(vehicles => 
      vehicles.map(v => v.id === id ? { ...v, ...payload } : v)
    );
    this.logger.debug('FleetEngine', `Veículo ${id} atualizado`, payload);
  }
}
