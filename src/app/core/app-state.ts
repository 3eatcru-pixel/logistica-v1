import { Injectable, inject, computed } from '@angular/core';
import { FleetEngine, Vehicle } from '../engines/fleet.engine';
import { InventoryEngine, InventoryItem } from '../engines/inventory.engine';
import { CargoEngine, Cargo } from '../engines/cargo.engine';
import { DriverEngine, Driver } from '../engines/driver.engine';
import { ArmazenagemEngine } from '../engines/armazenagem.engine';
import { NotificationEngine } from '../engines/notification.engine';
import { LoggerService } from './logger';
import { EventBusService } from './event-bus';

export interface UnifiedActiveShipment {
  cargo: Cargo;
  vehicle?: Vehicle;
  driver?: Driver;
}

@Injectable({
  providedIn: 'root'
})
export class AppState {
  private fleetEngine = inject(FleetEngine);
  private inventoryEngine = inject(InventoryEngine);
  private cargoEngine = inject(CargoEngine);
  private driverEngine = inject(DriverEngine);
  private armazenagemEngine = inject(ArmazenagemEngine);
  private notificationEngine = inject(NotificationEngine);
  private logger = inject(LoggerService);
  private eventBus = inject(EventBusService);

  // Exposing base states as readonly signals for direct consumption
  readonly vehicles = this.fleetEngine.vehicles;
  readonly drivers = this.driverEngine.drivers;
  readonly inventoryItems = this.inventoryEngine.items;
  readonly cargas = this.cargoEngine.cargas;

  constructor() {
    this.setupWmsIntegration();
  }

  private setupWmsIntegration() {
    this.eventBus.events$.subscribe(event => {
      if (event.type === 'RECEBIMENTO_ADICIONADO') {
        const payload = event.payload as any;
        this.logger.info('AppState (WMS Integration)', 'Processing RECEBIMENTO_ADICIONADO event to update Inventory and Armazenagem', payload);
        
        // 1. Update Inventory Engine
        const existingItem = this.inventoryItems().find(item => item.sku === payload.codProduto);
        
        if (existingItem) {
          const newQuantity = existingItem.quantity + Number(payload.liquido || 0);
          this.inventoryEngine.updateQuantity(existingItem.id, newQuantity);
        } else {
          this.inventoryEngine.addItem({
            sku: payload.codProduto,
            name: payload.descricao,
            category: 'Geral', 
            location: 'Aguardando Posição',
            quantity: Number(payload.liquido || 0),
            minQuantity: 10
          });
        }

        // 2. Create Put-Away suggestion in ArmazenagemEngine
        this.armazenagemEngine.addRegistro({
          codigo: payload.codProduto,
          descricao: payload.descricao,
          quantidade: Number(payload.liquido || 0),
          unMedida: 'UN',
          valorUnitario: 0,
          valorTotal: 0,
          volumePP: 0,
          quantidadeP: 0,
          posicoesO: 0,
          inicioArmazenagem: new Date().toLocaleDateString('en-US'),
          tempoEstoque: 0,
          familia: 'Nova',
          nomePlanta: 'A Definir',
          processoSrt: 'Aguardando Put-Away',
          nomeFornecedor: payload.fornecedor || 'Desconhecido',
          pedido: payload.pedido,
          numItemPedido: '',
          nfArmazenagem: payload.nfRemessa,
          nfPrimaria: payload.nfVenda
        });
      }

      if (event.type === 'VEICULO_PATIO_ENTRADA') {
        const payload = event.payload as any;
        this.logger.info('AppState (Patio Integration)', 'Processing VEICULO_PATIO_ENTRADA event', payload);

        if (payload.operacao === 'Descarga') {
          this.notificationEngine.notify({
            title: 'Veículo Aguardando Doca',
            message: `Veículo ${payload.placa} (${payload.motorista}) chegou para Descarga (Recebimento).`,
            type: 'Warning' // As an alert for the team
          });
        } else if (payload.operacao === 'Carga') {
          this.notificationEngine.notify({
            title: 'Veículo para Embarque',
            message: `Veículo ${payload.placa} (${payload.motorista}) chegou para Carga (Expedição).`,
            type: 'Info'
          });
        }
      }

      if (event.type === 'ROTA_DESPACHADA') {
        const rota = event.payload as any;
        this.logger.info('AppState (Routing Integration)', 'Processing ROTA_DESPACHADA event', rota);

        // Update driver
        if (rota.motorista) {
          this.driverEngine.updateStatus(rota.motorista, 'Em Viagem');
        }

        // Update vehicle
        if (rota.veiculo) {
          this.fleetEngine.updateVehicleStatus(rota.veiculo, 'Em Viagem');
        }

        // Update all related cargos
        if (rota.cargoIds && Array.isArray(rota.cargoIds)) {
          rota.cargoIds.forEach((cargoId: string) => {
            this.cargoEngine.updateCargoStatus(cargoId, 'Em Rota');
            // Inform Cargo that it belongs to this Rota and Driver/Vehicle
            // To do that, we can dispatch it via existing AppState method:
            this.dispatchCargo(cargoId, rota.veiculo, rota.motorista);
          });
        }
      }
    });
  }

  // --- COMPUTED METRICS ---

  // 1. Fleet Metrics
  readonly totalVehicles = computed(() => this.vehicles().length);
  readonly availableVehicles = computed(() => this.vehicles().filter(v => v.status === 'Disponível'));
  readonly inTransitVehicles = computed(() => this.vehicles().filter(v => v.status === 'Em Viagem'));
  readonly maintenanceVehicles = computed(() => this.vehicles().filter(v => v.status === 'Manutenção'));
  
  readonly fleetUtilizationRate = computed(() => {
    const total = this.totalVehicles();
    if (total === 0) return 0;
    // Utilization as vehicles actively on the road (or active capacity)
    return Math.round((this.inTransitVehicles().length / total) * 100);
  });

  // 2. Inventory Metrics
  readonly totalInventoryItems = computed(() => this.inventoryItems().length);
  readonly totalStockQuantity = computed(() => this.inventoryItems().reduce((acc, item) => acc + item.quantity, 0));
  readonly lowStockItems = computed(() => this.inventoryItems().filter(item => item.status === 'Baixo'));
  readonly outOfStockItems = computed(() => this.inventoryItems().filter(item => item.status === 'Falta'));
  
  // Custom valuation model based on mock prices per product category
  readonly totalInventoryValue = computed(() => {
    return this.inventoryItems().reduce((acc, item) => {
      let pricePerUnit = 250; // Default price
      if (item.category === 'Autopeças') pricePerUnit = 450;
      else if (item.category === 'Fluidos') pricePerUnit = 1200; // drums
      else if (item.category === 'Elétrica') pricePerUnit = 600;
      return acc + (item.quantity * pricePerUnit);
    }, 0);
  });

  // 3. Shipment/Cargo Metrics
  readonly totalCargoes = computed(() => this.cargas().length);
  readonly pendingCargoes = computed(() => this.cargas().filter(c => c.status === 'Aguard. Embarque'));
  readonly inTransitCargoes = computed(() => this.cargas().filter(c => c.status === 'Em Rota'));
  readonly deliveredCargoes = computed(() => this.cargas().filter(c => c.status === 'Entregue'));
  readonly delayedCargoes = computed(() => this.cargas().filter(c => c.status === 'Atrasado'));
  
  readonly totalCargoValue = computed(() => this.cargas().reduce((acc, c) => acc + c.value, 0));
  readonly cargoValueInTransit = computed(() => {
    return this.cargas()
      .filter(c => c.status === 'Em Rota' || c.status === 'Atrasado')
      .reduce((acc, c) => acc + c.value, 0);
  });

  readonly otifRate = computed(() => {
    const delivered = this.deliveredCargoes().length;
    const delayed = this.delayedCargoes().length;
    const totalConcluded = delivered + delayed;
    if (totalConcluded === 0) return 94.2; // Return default baseline if no trips are registered yet
    return Math.round((delivered / totalConcluded) * 1000) / 10;
  });

  // 4. Unified / Cross-Referenced Analytics
  readonly activeShipmentsWithVehicles = computed<UnifiedActiveShipment[]>(() => {
    const allVehicles = this.vehicles();
    return this.cargas()
      .filter(c => c.status === 'Em Rota' || c.status === 'Atrasado')
      .map(cargo => {
        const vehicle = allVehicles.find(v => v.plate === cargo.vehiclePlate);
        return { cargo, vehicle };
      });
  });

  readonly totalLogisticsValuation = computed(() => {
    return this.totalInventoryValue() + this.cargoValueInTransit();
  });

  readonly globalOperationalHealth = computed(() => {
    // Calculated score based on Fleet Availability, Stock Health, and Shipment Punctuality
    const totalVehiclesCount = this.totalVehicles();
    const maintenanceCount = this.maintenanceVehicles().length;
    const fleetScore = totalVehiclesCount > 0 ? ((totalVehiclesCount - maintenanceCount) / totalVehiclesCount) * 100 : 100;

    const totalInventoryCount = this.totalInventoryItems();
    const alertCount = this.lowStockItems().length + this.outOfStockItems().length;
    const inventoryScore = totalInventoryCount > 0 ? ((totalInventoryCount - alertCount) / totalInventoryCount) * 100 : 100;

    const activeCargoesCount = this.inTransitCargoes().length + this.delayedCargoes().length;
    const delayedCount = this.delayedCargoes().length;
    const cargoScore = activeCargoesCount > 0 ? ((activeCargoesCount - delayedCount) / activeCargoesCount) * 100 : 100;

    return Math.round((fleetScore * 0.4) + (inventoryScore * 0.3) + (cargoScore * 0.3));
  });

  // --- CENTRALIZED TRANSITIONS & UPDATES (Orchestrator) ---

  // Fleet delegates
  addVehicle(vehicle: Omit<Vehicle, 'id'>) {
    this.fleetEngine.addVehicle(vehicle);
    this.logger.info('AppStateService', 'Delegated vehicle addition to FleetEngine', vehicle);
  }

  updateVehicle(id: string, payload: Partial<Vehicle>) {
    this.fleetEngine.updateVehicle(id, payload);
    this.logger.info('AppStateService', 'Delegated vehicle update to FleetEngine', { id, payload });
  }

  updateVehicleStatus(vehicleId: string, status: Vehicle['status']) {
    this.fleetEngine.updateVehicleStatus(vehicleId, status);
    this.logger.info('AppStateService', `Delegated status update for vehicle ${vehicleId} to FleetEngine`, { status });
  }

  // Inventory delegates
  addInventoryItem(item: Omit<InventoryItem, 'id' | 'status'>) {
    this.inventoryEngine.addItem(item);
    this.logger.info('AppStateService', 'Delegated inventory item addition to InventoryEngine', item);
  }

  updateInventoryItemQuantity(id: string, quantity: number) {
    this.inventoryEngine.updateQuantity(id, quantity);
    this.logger.info('AppStateService', `Delegated quantity update for item ${id} to InventoryEngine`, { quantity });
  }

  reconcileInventory(updates: { id: string; quantity: number }[]) {
    this.inventoryEngine.reconcileInventory(updates);
    this.logger.info('AppStateService', 'Delegated bulk physical reconciliation to InventoryEngine', updates);
  }

  // Cargo/Shipment delegates
  addCargo(cargo: Omit<Cargo, 'id' | 'orderNumber'>) {
    this.cargoEngine.addCargo(cargo);
    this.logger.info('AppStateService', 'Delegated cargo addition to CargoEngine', cargo);
  }

  updateCargo(cargoId: string, payload: Partial<Cargo>) {
    this.cargoEngine.updateCargo(cargoId, payload);
    this.logger.info('AppStateService', 'Delegated cargo update to CargoEngine', { cargoId, payload });
  }

  updateCargoStatus(id: string, status: Cargo['status']) {
    this.cargoEngine.updateCargoStatus(id, status);
    this.logger.info('AppStateService', `Delegated cargo status update for ${id} to CargoEngine`, { status });
  }

  // Integrated business operations linking Fleet & Cargo safely
  dispatchCargo(cargoId: string, vehiclePlate: string, driverId: string) {
    const cargo = this.cargas().find(c => c.id === cargoId);
    if (!cargo) {
      this.logger.error('AppStateService', `Cargo dispatch failed: Cargo with ID ${cargoId} not found`);
      return;
    }

    const vehicle = this.vehicles().find(v => v.plate === vehiclePlate);
    if (!vehicle) {
      this.logger.error('AppStateService', `Cargo dispatch failed: Vehicle with plate ${vehiclePlate} not found`);
      return;
    }

    const driver = this.drivers().find(d => d.id === driverId);
    if (!driver) {
      this.logger.error('AppStateService', `Cargo dispatch failed: Driver with ID ${driverId} not found`);
      return;
    }

    if (vehicle.status !== 'Disponível') {
      this.logger.warn('AppStateService', `Dispatching cargo using non-available vehicle with plate ${vehiclePlate}. Auto-remediating.`);
    }

    if (driver.status !== 'Disponível') {
      this.logger.warn('AppStateService', `Dispatching cargo using non-available driver with ID ${driverId}. Auto-remediating.`);
    }

    // 1. Dispatch cargo
    this.cargoEngine.dispatch(cargoId, vehiclePlate, driverId);

    // 2. Automatically update vehicle and driver status to "Em Viagem"
    this.fleetEngine.updateVehicleStatus(vehicle.id, 'Em Viagem');
    this.driverEngine.updateStatus(driver.id, 'Em Viagem');

    this.logger.info('AppStateService', `Successfully dispatched cargo ${cargo.orderNumber} in vehicle ${vehiclePlate} with driver ${driver.name}`);
    this.eventBus.emit({
      type: 'CARGO_DISPATCHED_INTEGRATED',
      payload: { cargoId, vehiclePlate, vehicleId: vehicle.id, driverId: driver.id }
    });
  }

  concludeCargo(cargoId: string) {
    const cargo = this.cargas().find(c => c.id === cargoId);
    if (!cargo) {
      this.logger.error('AppStateService', `Cargo delivery conclusion failed: Cargo with ID ${cargoId} not found`);
      return;
    }

    // 1. Update status to 'Entregue'
    this.cargoEngine.updateCargoStatus(cargoId, 'Entregue');

    // 2. Automatically free up the assigned vehicle and driver
    if (cargo.vehiclePlate) {
      const vehicle = this.vehicles().find(v => v.plate === cargo.vehiclePlate);
      if (vehicle) {
        this.fleetEngine.updateVehicleStatus(vehicle.id, 'Disponível');
        this.logger.info('AppStateService', `Automatically returned vehicle ${vehicle.plate} to Disponível status`);
      }
    }

    if (cargo.driverId) {
      const driver = this.drivers().find(d => d.id === cargo.driverId);
      if (driver) {
        this.driverEngine.updateStatus(driver.id, 'Disponível');
        this.logger.info('AppStateService', `Automatically returned driver ${driver.name} to Disponível status`);
      }
    }

    this.logger.info('AppStateService', `Successfully concluded delivery of cargo ${cargo.orderNumber}`);
    this.eventBus.emit({
      type: 'CARGO_DELIVERED_INTEGRATED',
      payload: { cargoId, vehiclePlate: cargo.vehiclePlate, driverId: cargo.driverId }
    });
  }

  registerCargoIncident(cargoId: string) {
    const cargo = this.cargas().find(c => c.id === cargoId);
    if (!cargo) {
      this.logger.error('AppStateService', `Cargo incident registration failed: Cargo with ID ${cargoId} not found`);
      return;
    }

    // Mark as Delayed/Atrasado
    this.cargoEngine.updateCargoStatus(cargoId, 'Atrasado');

    this.logger.warn('AppStateService', `Incident registered: cargo ${cargo.orderNumber} is delayed`);
    this.eventBus.emit({
      type: 'CARGO_DELAYED_INTEGRATED',
      payload: { cargoId }
    });
  }
}
