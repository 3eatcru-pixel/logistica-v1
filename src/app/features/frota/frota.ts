import { Component, ChangeDetectionStrategy, inject, computed, signal } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { Vehicle } from '../../engines/fleet.engine';
import { AppState } from '../../core/app-state';
import { DriverEngine, Driver } from '../../engines/driver.engine';
import { NotificationEngine } from '../../engines/notification.engine';
import { FleetStatusComponent } from './fleet-status';
import { FleetMapComponent } from './fleet-map';
import { UploadFleetModalComponent } from './upload-fleet-modal';
import { PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'app-frota',
  standalone: true,
  imports: [MatIconModule, DecimalPipe, CommonModule, ReactiveFormsModule, FleetStatusComponent, FleetMapComponent, UploadFleetModalComponent, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col h-full space-y-6">
      <app-page-header title="Controle de Frota" subtitle="Gestão de veículos, motoristas, abastecimentos e manutenções.">
        <div class="flex flex-wrap gap-2">
          <button (click)="triggerAction('Abastecimento registrado com sucesso')" class="bg-white border border-slate-200 text-slate-700 px-3 py-2 rounded-lg font-medium text-xs hover:bg-slate-50 transition-colors flex items-center gap-1.5 shadow-sm">
            <mat-icon class="text-xs">local_gas_station</mat-icon> Registrar Abastecimento
          </button>
          <button (click)="triggerAction('Aviso de multa registrado para processamento')" class="bg-white border border-slate-200 text-slate-700 px-3 py-2 rounded-lg font-medium text-xs hover:bg-slate-50 transition-colors flex items-center gap-1.5 shadow-sm">
            <mat-icon class="text-xs">receipt_long</mat-icon> Lançar Multa
          </button>
          <button (click)="triggerAction('Registro de ponto da jornada efetuado')" class="bg-white border border-slate-200 text-slate-700 px-3 py-2 rounded-lg font-medium text-xs hover:bg-slate-50 transition-colors flex items-center gap-1.5 shadow-sm">
            <mat-icon class="text-xs">schedule</mat-icon> Jornada (Ponto)
          </button>
          <button (click)="openDriverForm()" class="bg-white border border-indigo-200 text-indigo-700 px-3 py-2 rounded-lg font-medium text-xs hover:bg-indigo-50 transition-colors flex items-center gap-1.5 shadow-sm">
            <mat-icon class="text-xs">person_add</mat-icon> Novo Motorista
          </button>
          <button (click)="isUploadModalOpen.set(true)" class="bg-indigo-50 text-indigo-700 border border-indigo-150 px-3 py-2 rounded-lg font-bold text-xs hover:bg-indigo-100 transition-colors flex items-center gap-1.5 shadow-sm" id="upload-fleet-csv-btn">
            <mat-icon class="text-xs">publish</mat-icon> Importar Frota (CSV)
          </button>
          <button (click)="openVehicleForm()" class="bg-indigo-600 text-white px-3 py-2 rounded-lg font-medium text-xs hover:bg-indigo-700 transition-colors flex items-center gap-1.5 shadow-sm">
            <mat-icon class="text-xs">add</mat-icon> Adicionar Veículo
          </button>
        </div>
      </app-page-header>

      <!-- Add Vehicle Form -->
      @if (isVehicleFormOpen()) {
        <div class="card p-6 bg-white border border-slate-200 rounded-xl shadow-md max-w-2xl animate-fadeIn">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-bold text-slate-800 flex items-center gap-2">
              <mat-icon class="text-indigo-600">directions_car</mat-icon> {{ editingVehicle() ? 'Editar Veículo' : 'Adicionar Novo Veículo à Frota' }}
            </h3>
            <button (click)="isVehicleFormOpen.set(false)" class="text-slate-400 hover:text-slate-600">
              <mat-icon>close</mat-icon>
            </button>
          </div>
          <form [formGroup]="vehicleForm" (ngSubmit)="salvarVeiculo()" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="fleet-plate" class="block text-sm font-medium text-slate-700 mb-1">Placa do Veículo</label>
                <input id="fleet-plate" type="text" formControlName="plate" placeholder="Ex: BRA-2E19" maxLength="8"
                       class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm uppercase font-mono focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500">
                @if (vehicleForm.get('plate')?.touched && vehicleForm.get('plate')?.invalid) {
                  <p class="text-xs text-rose-500 mt-1">Placa é obrigatória (formato livre, máx 8 carac).</p>
                }
              </div>
              <div>
                <label for="fleet-model" class="block text-sm font-medium text-slate-700 mb-1">Modelo / Fabricante</label>
                <input id="fleet-model" type="text" formControlName="model" placeholder="Ex: Scania R450 / Volvo FH" 
                       class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500">
                @if (vehicleForm.get('model')?.touched && vehicleForm.get('model')?.invalid) {
                  <p class="text-xs text-rose-500 mt-1">Modelo é obrigatório.</p>
                }
              </div>
              <div>
                <label for="fleet-mileage" class="block text-sm font-medium text-slate-700 mb-1">Quilometragem (Km)</label>
                <input id="fleet-mileage" type="number" formControlName="mileage" placeholder="Ex: 12000" 
                       class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500">
                @if (vehicleForm.get('mileage')?.touched && vehicleForm.get('mileage')?.invalid) {
                  <p class="text-xs text-rose-500 mt-1">Quilometragem deve ser maior ou igual a 0.</p>
                }
              </div>
              <div>
                <label for="fleet-status" class="block text-sm font-medium text-slate-700 mb-1">Status Inicial</label>
                <select id="fleet-status" formControlName="status" 
                        class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500">
                  <option value="Disponível">Disponível</option>
                  <option value="Manutenção">Manutenção</option>
                  <option value="Em Viagem">Em Viagem</option>
                </select>
              </div>
            </div>
            <div class="flex justify-end gap-2 pt-2">
              <button type="button" (click)="isVehicleFormOpen.set(false)" class="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50">
                Cancelar
              </button>
              <button type="submit" [disabled]="vehicleForm.invalid" class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50">
                {{ editingVehicle() ? 'Salvar Alterações' : 'Salvar Veículo' }}
              </button>
            </div>
          </form>
        </div>
      }

      <!-- Add Driver Form -->
      @if (isDriverFormOpen()) {
        <div class="card p-6 bg-white border border-slate-200 rounded-xl shadow-md max-w-2xl animate-fadeIn">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-bold text-slate-800 flex items-center gap-2">
              <mat-icon class="text-indigo-600">person_add</mat-icon> {{ editingDriver() ? 'Editar Motorista' : 'Cadastrar Novo Motorista' }}
            </h3>
            <button (click)="isDriverFormOpen.set(false)" class="text-slate-400 hover:text-slate-600">
              <mat-icon>close</mat-icon>
            </button>
          </div>
          <form [formGroup]="driverForm" (ngSubmit)="salvarMotorista()" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="driver-name" class="block text-sm font-medium text-slate-700 mb-1">Nome Completo</label>
                <input id="driver-name" type="text" formControlName="name" placeholder="Ex: Roberto Carlos" 
                       class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500">
                @if (driverForm.get('name')?.touched && driverForm.get('name')?.invalid) {
                  <p class="text-xs text-rose-500 mt-1">Nome é obrigatório.</p>
                }
              </div>
              <div>
                <label for="driver-cnh" class="block text-sm font-medium text-slate-700 mb-1">CNH (Número)</label>
                <input id="driver-cnh" type="text" formControlName="cnh" placeholder="Ex: 12345678901" maxLength="11"
                       class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500">
                @if (driverForm.get('cnh')?.touched && driverForm.get('cnh')?.invalid) {
                  <p class="text-xs text-rose-500 mt-1">CNH deve ter 11 dígitos.</p>
                }
              </div>
              <div>
                <label for="driver-category" class="block text-sm font-medium text-slate-700 mb-1">Categoria CNH</label>
                <select id="driver-category" formControlName="category" 
                        class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500">
                  <option value="C">Categoria C</option>
                  <option value="D">Categoria D</option>
                  <option value="E">Categoria E</option>
                </select>
              </div>
              <div>
                <label for="driver-status" class="block text-sm font-medium text-slate-700 mb-1">Status Inicial</label>
                <select id="driver-status" formControlName="status" 
                        class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500">
                  <option value="Disponível">Disponível</option>
                  <option value="Em Viagem">Em Viagem</option>
                  <option value="Férias/Afastado">Férias / Afastado</option>
                </select>
              </div>
            </div>
            <div class="flex justify-end gap-2 pt-2">
              <button type="button" (click)="isDriverFormOpen.set(false)" class="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50">
                Cancelar
              </button>
              <button type="submit" [disabled]="driverForm.invalid" class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50">
                {{ editingDriver() ? 'Salvar Alterações' : 'Salvar Motorista' }}
              </button>
            </div>
          </form>
        </div>
      }

      <div class="geo-grid flex-1 !p-0 !h-auto">
        <!-- Fleet Status Component (KPIs) -->
        <div class="col-span-12">
          <app-fleet-status></app-fleet-status>
        </div>

        <!-- Fleet Map Component -->
        <div class="col-span-12">
          <app-fleet-map></app-fleet-map>
        </div>

        <!-- Veículos Ativos -->
        <div class="card col-span-12 lg:col-span-8 !p-0 overflow-hidden">
          <div class="p-5 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white">
            <h3 class="font-bold text-slate-800">Veículos Ativos</h3>
            <div class="relative w-full md:w-[240px]">
              <span class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                <mat-icon class="text-sm">search</mat-icon>
              </span>
              <input type="text" [value]="searchVehicleQuery()" (input)="searchVehicleQuery.set($any($event.target).value)"
                     placeholder="Buscar por placa ou modelo..." 
                     class="w-full border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500">
            </div>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm bg-white">
              <thead class="text-xs text-slate-400 uppercase font-bold border-b bg-slate-50">
                <tr class="h-10">
                  <th class="px-4">Placa</th>
                  <th>Modelo</th>
                  <th>Status</th>
                  <th>Km Atual</th>
                  <th class="text-right px-4">Ações</th>
                </tr>
              </thead>
              <tbody>
                @for (vehicle of filteredVehicles(); track vehicle.id) {
                  <tr class="border-b h-12 text-slate-600 hover:bg-slate-50">
                    <td class="px-4 font-mono font-medium text-slate-900">{{ vehicle.plate }}</td>
                    <td>{{ vehicle.model }}</td>
                    <td>
                      <span class="px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider"
                            [class.bg-green-100]="vehicle.status === 'Disponível'"
                            [class.text-green-700]="vehicle.status === 'Disponível'"
                            [class.bg-blue-100]="vehicle.status === 'Em Viagem'"
                            [class.text-blue-700]="vehicle.status === 'Em Viagem'"
                            [class.bg-amber-100]="vehicle.status === 'Manutenção'"
                            [class.text-amber-700]="vehicle.status === 'Manutenção'">
                        {{ vehicle.status }}
                      </span>
                    </td>
                    <td>{{ vehicle.mileage | number }} km</td>
                    <td class="text-right px-4">
                      <div class="flex items-center justify-end gap-1">
                        <button (click)="openVehicleForm(vehicle)" class="text-slate-400 hover:text-indigo-600 p-1 rounded hover:bg-slate-100 transition-colors" title="Editar">
                          <mat-icon class="text-sm">edit</mat-icon>
                        </button>
                        @if (vehicle.status !== 'Em Viagem') {
                          <button (click)="toggleVehicleMaintenance(vehicle)" 
                                  class="text-xs font-semibold px-2 py-1 rounded border transition-colors border-slate-200 hover:bg-slate-100"
                                  [class.text-amber-700]="vehicle.status !== 'Manutenção'"
                                  [class.text-green-700]="vehicle.status === 'Manutenção'">
                            {{ vehicle.status === 'Manutenção' ? 'Liberar' : 'Manutenção' }}
                          </button>
                        } @else {
                          <span class="text-xs text-slate-400 italic">Em rota</span>
                        }
                      </div>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="5" class="text-center py-8 text-slate-400">Nenhum veículo encontrado para os critérios de pesquisa.</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>

        <!-- Motoristas -->
        <div class="col-span-12 lg:col-span-4 space-y-4">
          <div class="card !p-5">
            <h3 class="font-bold text-slate-800 mb-4">Motoristas da Empresa</h3>
            <div class="space-y-4 max-h-[300px] overflow-y-auto pr-1">
              @for (driver of driverEngine.drivers(); track driver.id) {
                <div class="flex items-center justify-between pb-3 border-b border-slate-100 last:border-0 last:pb-0">
                  <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded bg-slate-100 flex items-center justify-center font-medium text-slate-700 text-xs shrink-0">
                      {{ driver.name.substring(0, 2).toUpperCase() }}
                    </div>
                    <div class="min-w-0">
                      <p class="text-sm font-medium text-slate-900 truncate">{{ driver.name }}</p>
                      <p class="text-xs text-slate-500">CNH: {{ driver.cnh }} (Cat: {{ driver.category }})</p>
                    </div>
                  </div>
                  <div class="text-right shrink-0 flex items-center gap-2">
                    <select (change)="updateDriverStatus(driver.id, $any($event.target).value)" 
                            [value]="driver.status" 
                            class="text-xs font-bold uppercase rounded border border-slate-200 px-1 py-0.5 focus:outline-none"
                            [class.text-green-600]="driver.status === 'Disponível'"
                            [class.text-blue-600]="driver.status === 'Em Viagem'"
                            [class.text-amber-600]="driver.status === 'Férias/Afastado'">
                      <option value="Disponível">Disponível</option>
                      <option value="Em Viagem">Em Viagem</option>
                      <option value="Férias/Afastado">Afastado</option>
                    </select>
                    <button (click)="openDriverForm(driver)" class="text-slate-400 hover:text-indigo-600 p-1 rounded hover:bg-slate-100 transition-colors" title="Editar">
                      <mat-icon class="text-xs !w-4 !h-4 leading-none">edit</mat-icon>
                    </button>
                  </div>
                </div>
              }
            </div>
          </div>
          
          <div class="card !p-5">
            <h3 class="font-bold text-slate-800 mb-4 flex items-center gap-1.5">
              <mat-icon class="text-slate-500">warning</mat-icon> Alertas de Manutenção
            </h3>
            <div class="flex flex-col gap-3 max-h-[300px] overflow-y-auto pr-1">
              @for (alert of maintenanceAlerts(); track alert.subtitle) {
                <div [class]="alert.type === 'danger' ? 'p-3 border-l-4 border-rose-500 bg-rose-50 rounded-r' : 'p-3 border-l-4 border-amber-500 bg-amber-50 rounded-r'">
                  <p class="text-xs font-bold uppercase" [class]="alert.type === 'danger' ? 'text-rose-800' : 'text-amber-800'">
                    {{ alert.title }}
                  </p>
                  <p class="text-sm font-medium" [class]="alert.type === 'danger' ? 'text-rose-900' : 'text-amber-900'">
                    {{ alert.subtitle }}
                  </p>
                  @if (alert.desc) {
                    <p class="text-xs mt-1" [class]="alert.type === 'danger' ? 'text-rose-700' : 'text-amber-700'">
                      {{ alert.desc }}
                    </p>
                  }
                </div>
              } @empty {
                <div class="flex flex-col items-center justify-center text-center p-4 border border-dashed border-slate-200 rounded-lg bg-slate-50">
                  <mat-icon class="text-slate-300 mb-1">check_circle</mat-icon>
                  <p class="text-xs font-semibold text-slate-600">Nenhum Alerta Pendente</p>
                  <p class="text-[10px] text-slate-400 mt-0.5">Frota operacional em conformidade telemétrica.</p>
                </div>
              }
            </div>
          </div>
        </div>
      </div>

      @if (isUploadModalOpen()) {
        <app-upload-fleet-modal (closeModal)="isUploadModalOpen.set(false)"></app-upload-fleet-modal>
      }
    </div>
  `
})
export class FrotaComponent {
  appState = inject(AppState);
  driverEngine = inject(DriverEngine);
  notifications = inject(NotificationEngine);
  private fb = inject(FormBuilder);

  isVehicleFormOpen = signal(false);
  isDriverFormOpen = signal(false);
  isUploadModalOpen = signal(false);
  searchVehicleQuery = signal('');

  vehicleForm = this.fb.group({
    plate: ['', [Validators.required, Validators.maxLength(8)]],
    model: ['', Validators.required],
    mileage: [0, [Validators.required, Validators.min(0)]],
    status: ['Disponível']
  });

  driverForm = this.fb.group({
    name: ['', Validators.required],
    cnh: ['', [Validators.required, Validators.pattern(/^\d{11}$/)]],
    category: ['E'],
    status: ['Disponível']
  });

  totalVeiculos = computed(() => this.appState.totalVehicles());
  veiculosDisponiveis = computed(() => this.appState.availableVehicles().length);
  veiculosManutencao = computed(() => this.appState.maintenanceVehicles().length);
  veiculosEmViagem = computed(() => this.appState.inTransitVehicles().length);

  totalMotoristas = computed(() => this.driverEngine.drivers().length);
  motoristasDisponiveis = computed(() => this.driverEngine.drivers().filter(d => d.status === 'Disponível').length);
  motoristasEmViagem = computed(() => this.driverEngine.drivers().filter(d => d.status === 'Em Viagem'));

  maintenanceAlerts = computed(() => {
    const alerts: { type: 'warning' | 'danger', title: string, subtitle: string, desc?: string }[] = [];
    
    this.appState.vehicles().forEach(v => {
      if (v.status === 'Manutenção') {
        alerts.push({
          type: 'danger',
          title: 'Manutenção em Andamento',
          subtitle: `Placa: ${v.plate} (${v.model})`,
          desc: 'Veículo recolhido à oficina central para serviços corretivos/preventivos.'
        });
      }
      
      // Calculate if near next 50,000 km milestone
      const nextMaintenanceKm = Math.ceil(v.mileage / 50000) * 50000;
      const kmRemaining = nextMaintenanceKm - v.mileage;
      // If within 5,000 km of the next 50,000 km milestone, flag a warning
      if (kmRemaining <= 5000 && kmRemaining > 0) {
        alerts.push({
          type: 'warning',
          title: 'Revisão Programada Próxima',
          subtitle: `Placa: ${v.plate} (${v.model})`,
          desc: `Vence em breve (aos ${nextMaintenanceKm.toLocaleString('pt-BR')} km - restam ${kmRemaining.toLocaleString('pt-BR')} km)`
        });
      }
    });

    return alerts;
  });

  filteredVehicles = computed(() => {
    const query = this.searchVehicleQuery().toLowerCase().trim();
    const list = this.appState.vehicles();
    if (!query) return list;
    return list.filter(v => 
      v.plate.toLowerCase().includes(query) || 
      v.model.toLowerCase().includes(query)
    );
  });

  editingVehicle = signal<Vehicle | null>(null);
  editingDriver = signal<Driver | null>(null);

  openVehicleForm(vehicle?: Vehicle) {
    if (vehicle) {
      this.editingVehicle.set(vehicle);
      this.vehicleForm.patchValue({
        plate: vehicle.plate,
        model: vehicle.model,
        mileage: vehicle.mileage,
        status: vehicle.status
      });
    } else {
      this.editingVehicle.set(null);
      this.vehicleForm.reset({ mileage: 0, status: 'Disponível' });
    }
    this.isVehicleFormOpen.set(true);
    this.isDriverFormOpen.set(false);
  }

  openDriverForm(driver?: Driver) {
    if (driver) {
      this.editingDriver.set(driver);
      this.driverForm.patchValue({
        name: driver.name,
        cnh: driver.cnh,
        category: driver.category,
        status: driver.status
      });
    } else {
      this.editingDriver.set(null);
      this.driverForm.reset({ category: 'E', status: 'Disponível' });
    }
    this.isDriverFormOpen.set(true);
    this.isVehicleFormOpen.set(false);
  }

  salvarVeiculo() {
    if (this.vehicleForm.valid) {
      const formVal = this.vehicleForm.value;
      const vEdit = this.editingVehicle();
      
      if (vEdit) {
        this.appState.updateVehicle(vEdit.id, {
          plate: (formVal.plate || '').toUpperCase(),
          model: formVal.model || 'Modelo Indefinido',
          mileage: formVal.mileage ?? 0,
          status: (formVal.status as Vehicle['status']) || 'Disponível'
        });
        this.notifications.notify({
          title: 'Veículo Atualizado',
          message: `O veículo com placa ${formVal.plate} foi editado.`,
          type: 'Success'
        });
      } else {
        this.appState.addVehicle({
          plate: (formVal.plate || '').toUpperCase(),
          model: formVal.model || 'Modelo Indefinido',
          mileage: formVal.mileage ?? 0,
          status: (formVal.status as Vehicle['status']) || 'Disponível'
        });
        this.notifications.notify({
          title: 'Veículo Adicionado',
          message: `O veículo com placa ${formVal.plate} foi registrado.`,
          type: 'Success'
        });
      }
      
      this.vehicleForm.reset({ mileage: 0, status: 'Disponível' });
      this.editingVehicle.set(null);
      this.isVehicleFormOpen.set(false);
    }
  }

  salvarMotorista() {
    if (this.driverForm.valid) {
      const formVal = this.driverForm.value;
      const dEdit = this.editingDriver();
      
      if (dEdit) {
        this.driverEngine.updateDriver(dEdit.id, {
          name: formVal.name || 'Sem Nome',
          cnh: formVal.cnh || '00000000000',
          category: formVal.category || 'E',
          status: (formVal.status as Driver['status']) || 'Disponível'
        });
        this.notifications.notify({
          title: 'Motorista Atualizado',
          message: `O motorista ${formVal.name} foi atualizado.`,
          type: 'Success'
        });
      } else {
        this.driverEngine.addDriver({
          name: formVal.name || 'Sem Nome',
          cnh: formVal.cnh || '00000000000',
          category: formVal.category || 'E',
          status: (formVal.status as Driver['status']) || 'Disponível'
        });
        this.notifications.notify({
          title: 'Motorista Cadastrado',
          message: `O motorista ${formVal.name} foi adicionado.`,
          type: 'Success'
        });
      }

      this.driverForm.reset({ category: 'E', status: 'Disponível' });
      this.editingDriver.set(null);
      this.isDriverFormOpen.set(false);
    }
  }

  toggleVehicleMaintenance(vehicle: Vehicle) {
    const targetStatus = vehicle.status === 'Manutenção' ? 'Disponível' : 'Manutenção';
    this.appState.updateVehicleStatus(vehicle.id, targetStatus);
    
    this.notifications.notify({
      title: 'Status do Veículo',
      message: `O veículo ${vehicle.plate} agora está marcado como ${targetStatus}.`,
      type: 'Info'
    });
  }

  updateDriverStatus(driverId: string, status: Driver['status']) {
    this.driverEngine.updateStatus(driverId, status);
    
    this.notifications.notify({
      title: 'Status do Motorista',
      message: 'Status atualizado com sucesso no sistema.',
      type: 'Info'
    });
  }

  triggerAction(msg: string) {
    this.notifications.notify({
      title: 'Ação Operacional',
      message: msg,
      type: 'Success'
    });
  }
}

