import { Component, ChangeDetectionStrategy, inject, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { Vehicle } from '../../engines/fleet.engine';
import { AppState } from '../../core/app-state';

interface Hub {
  id: string;
  name: string;
  region: string;
  icon: string;
  bgColor: string;
  textColor: string;
}

@Component({
  selector: 'app-fleet-map',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="card !p-6" id="fleet-map-container">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-6">
        <div>
          <h3 class="font-bold text-slate-800 flex items-center gap-2">
            <mat-icon class="text-indigo-600">map</mat-icon>
            Painel de Rastreamento & Distribuição (Mapa em Grade)
          </h3>
          <p class="text-xs text-slate-500 mt-0.5">Visão espacial dos veículos distribuídos pelos Terminais de Carga e Oficina</p>
        </div>

        <!-- Filters -->
        <div class="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs self-start md:self-auto">
          <button (click)="filterStatus.set('ALL')"
                  [class]="getFilterClass(filterStatus() === 'ALL')"
                  id="map-filter-all">
            Todos ({{ totalVehicles() }})
          </button>
          <button (click)="filterStatus.set('Disponível')"
                  [class]="getFilterClass(filterStatus() === 'Disponível')"
                  id="map-filter-disponivel">
            Disponíveis
          </button>
          <button (click)="filterStatus.set('Em Viagem')"
                  [class]="getFilterClass(filterStatus() === 'Em Viagem')"
                  id="map-filter-viagem">
            Em Trânsito
          </button>
          <button (click)="filterStatus.set('Manutenção')"
                  [class]="getFilterClass(filterStatus() === 'Manutenção')"
                  id="map-filter-manutencao">
            Oficina
          </button>
        </div>
      </div>

      <!-- Main Layout -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- Interactive Operational Grid Map -->
        <div class="lg:col-span-8 space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            @for (hub of hubs; track hub.id) {
              @let vehiclesInHub = getVehiclesInHub(hub.id);
              <div class="bg-slate-50 rounded-xl border border-slate-200/60 p-4 transition-all duration-200 hover:shadow-sm flex flex-col min-h-[160px]"
                   [id]="'hub-card-' + hub.id">
                <div class="flex items-center justify-between mb-3">
                  <div class="flex items-center gap-2">
                    <div [class]="'p-1.5 rounded ' + hub.bgColor + ' ' + hub.textColor">
                      <mat-icon class="text-sm shrink-0">{{ hub.icon }}</mat-icon>
                    </div>
                    <div>
                      <h4 class="text-xs font-bold text-slate-800 leading-tight">{{ hub.name }}</h4>
                      <p class="text-[10px] text-slate-400 font-medium tracking-wide uppercase">{{ hub.region }}</p>
                    </div>
                  </div>
                  <span class="text-xs font-bold px-1.5 py-0.5 rounded-full bg-slate-200/80 text-slate-600">
                    {{ vehiclesInHub.length }}
                  </span>
                </div>

                <!-- Vehicles list in this Hub -->
                <div class="flex-1 space-y-2 overflow-y-auto max-h-[180px] pr-1">
                  @for (vehicle of vehiclesInHub; track vehicle.id) {
                    <button type="button" (click)="selectedVehicleId.set(vehicle.id)"
                            [class.ring-2]="selectedVehicleId() === vehicle.id"
                            [class.ring-indigo-500]="selectedVehicleId() === vehicle.id"
                            [class.border-indigo-200]="selectedVehicleId() === vehicle.id"
                            class="w-full text-left p-2.5 bg-white border border-slate-200 rounded-lg shadow-2xs hover:border-slate-300 cursor-pointer transition-all duration-150 flex items-center justify-between"
                            [id]="'vehicle-marker-' + vehicle.id">
                      <div class="flex items-center gap-2 min-w-0">
                        <span class="status-dot shrink-0" 
                              [class.bg-green-500]="vehicle.status === 'Disponível'"
                              [class.bg-blue-500]="vehicle.status === 'Em Viagem'"
                              [class.bg-amber-500]="vehicle.status === 'Manutenção'"></span>
                        <mat-icon class="text-xs text-slate-400 shrink-0">local_shipping</mat-icon>
                        <div class="min-w-0">
                          <p class="text-xs font-mono font-bold text-slate-800 leading-none mb-0.5">{{ vehicle.plate }}</p>
                          <p class="text-[9px] text-slate-400 truncate leading-none">{{ vehicle.model }}</p>
                        </div>
                      </div>
                      <mat-icon class="text-[14px] text-slate-300 shrink-0">chevron_right</mat-icon>
                    </button>
                  } @empty {
                    <div class="flex flex-col items-center justify-center h-full min-h-[80px] text-center border border-dashed border-slate-200 rounded-lg bg-white/40">
                      <mat-icon class="text-sm text-slate-300 mb-1">local_shipping</mat-icon>
                      <p class="text-[10px] text-slate-400">Sem veículos neste hub</p>
                    </div>
                  }
                </div>
              </div>
            }
          </div>
        </div>

        <!-- Sidebar Details / Actions -->
        <div class="lg:col-span-4 bg-slate-50 rounded-xl border border-slate-200 p-4 flex flex-col justify-between min-h-[250px]">
          @if (selectedVehicle(); as vehicle) {
            <div class="space-y-4">
              <div class="flex items-start justify-between">
                <div>
                  <span class="px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-100">
                    Veículo Selecionado
                  </span>
                  <h4 class="text-lg font-mono font-bold text-slate-900 mt-1.5">{{ vehicle.plate }}</h4>
                  <p class="text-xs text-slate-500">{{ vehicle.model }}</p>
                </div>
                <button type="button" (click)="selectedVehicleId.set(null)" class="text-slate-400 hover:text-slate-600 p-1">
                  <mat-icon class="text-sm">close</mat-icon>
                </button>
              </div>

              <!-- Specs -->
              <div class="grid grid-cols-2 gap-3 bg-white p-3 rounded-lg border border-slate-200/60">
                <div>
                  <p class="text-[10px] text-slate-400 uppercase font-semibold">Quilometragem</p>
                  <p class="text-xs font-bold text-slate-800 font-mono mt-0.5">{{ vehicle.mileage | number }} km</p>
                </div>
                <div>
                  <p class="text-[10px] text-slate-400 uppercase font-semibold">Status Operacional</p>
                  <div class="flex items-center gap-1.5 mt-0.5">
                    <span class="status-dot" 
                          [class.bg-green-500]="vehicle.status === 'Disponível'"
                          [class.bg-blue-500]="vehicle.status === 'Em Viagem'"
                          [class.bg-amber-500]="vehicle.status === 'Manutenção'"></span>
                    <span class="text-xs font-bold text-slate-700">{{ vehicle.status }}</span>
                  </div>
                </div>
                <div class="col-span-2 pt-2 border-t border-slate-100">
                  <p class="text-[10px] text-slate-400 uppercase font-semibold">Localização Atual</p>
                  <p class="text-xs font-semibold text-slate-800 mt-0.5 flex items-center gap-1">
                    <mat-icon class="text-xs text-slate-400">place</mat-icon>
                    {{ getVehicleCurrentHubName(vehicle) }}
                  </p>
                </div>
              </div>

              <!-- Quick Status Update -->
              <div class="space-y-2">
                <p class="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Simular Alteração Operacional</p>
                <div class="grid grid-cols-3 gap-2">
                  <button type="button" (click)="changeVehicleStatus(vehicle.id, 'Disponível')"
                          [disabled]="vehicle.status === 'Disponível'"
                          class="text-[10px] font-bold py-1.5 px-1 rounded border border-slate-200 bg-white hover:bg-slate-50 text-green-700 disabled:opacity-50 disabled:bg-slate-100 disabled:text-slate-400 transition-all flex flex-col items-center gap-0.5 shadow-3xs">
                    <span class="status-dot bg-green-500 !m-0"></span>
                    Disponível
                  </button>
                  <button type="button" (click)="changeVehicleStatus(vehicle.id, 'Em Viagem')"
                          [disabled]="vehicle.status === 'Em Viagem'"
                          class="text-[10px] font-bold py-1.5 px-1 rounded border border-slate-200 bg-white hover:bg-slate-50 text-blue-700 disabled:opacity-50 disabled:bg-slate-100 disabled:text-slate-400 transition-all flex flex-col items-center gap-0.5 shadow-3xs">
                    <span class="status-dot bg-blue-500 !m-0"></span>
                    Em Rota
                  </button>
                  <button type="button" (click)="changeVehicleStatus(vehicle.id, 'Manutenção')"
                          [disabled]="vehicle.status === 'Manutenção'"
                          class="text-[10px] font-bold py-1.5 px-1 rounded border border-slate-200 bg-white hover:bg-slate-50 text-amber-700 disabled:opacity-50 disabled:bg-slate-100 disabled:text-slate-400 transition-all flex flex-col items-center gap-0.5 shadow-3xs">
                    <span class="status-dot bg-amber-500 !m-0"></span>
                    Oficina
                  </button>
                </div>
              </div>
            </div>
            <p class="text-[9px] text-slate-400 text-center italic mt-4">
              Alterações simulam atualizações telemétricas em tempo real.
            </p>
          } @else {
            <div class="flex-1 flex flex-col items-center justify-center text-center p-4">
              <div class="w-12 h-12 bg-white rounded-full border border-slate-200 shadow-3xs flex items-center justify-center text-slate-400 mb-3">
                <mat-icon>local_shipping</mat-icon>
              </div>
              <p class="text-xs font-bold text-slate-700">Detalhes do Veículo</p>
              <p class="text-[11px] text-slate-400 max-w-[200px] mt-1">Selecione um veículo na grade operacional para gerenciar seu status ou localização em tempo real.</p>
            </div>
          }
        </div>
      </div>
    </div>
  `
})
export class FleetMapComponent {
  private appState = inject(AppState);

  filterStatus = signal<'ALL' | 'Disponível' | 'Em Viagem' | 'Manutenção'>('ALL');
  selectedVehicleId = signal<string | null>(null);

  selectedVehicle = computed(() => {
    const id = this.selectedVehicleId();
    if (!id) return null;
    return this.appState.vehicles().find(v => v.id === id) || null;
  });

  // Operational Terminals & Hubs List
  hubs: Hub[] = [
    { id: 'sp', name: 'Terminal São Paulo', region: 'Sudeste', icon: 'warehouse', bgColor: 'bg-emerald-50', textColor: 'text-emerald-700' },
    { id: 'rj', name: 'Terminal Rio', region: 'Sudeste', icon: 'business_center', bgColor: 'bg-indigo-50', textColor: 'text-indigo-700' },
    { id: 'mg', name: 'Terminal Belo Horizonte', region: 'Sudeste', icon: 'storefront', bgColor: 'bg-sky-50', textColor: 'text-sky-700' },
    { id: 'pr', name: 'Terminal Curitiba', region: 'Sul', icon: 'domain', bgColor: 'bg-teal-50', textColor: 'text-teal-700' },
    { id: 'df', name: 'Terminal Brasília', region: 'Centro-Oeste', icon: 'account_balance', bgColor: 'bg-purple-50', textColor: 'text-purple-700' },
    { id: 'oficina', name: 'Oficina Central', region: 'Manutenção', icon: 'build', bgColor: 'bg-amber-50', textColor: 'text-amber-700' },
  ];

  totalVehicles = computed(() => this.appState.totalVehicles());

  // Map each vehicle to a hub based on its status, plate, or id
  getVehiclesInHub(hubId: string): Vehicle[] {
    const filter = this.filterStatus();
    const vehicles = this.appState.vehicles().filter(v => {
      if (filter === 'ALL') return true;
      return v.status === filter;
    });

    return vehicles.filter(v => {
      // Rule 1: Maintenance vehicles always go to 'oficina'
      if (v.status === 'Manutenção') {
        return hubId === 'oficina';
      }
      
      // Rule 2: Workshop cannot contain active trucks
      if (hubId === 'oficina') {
        return false;
      }

      // Distribute rest of the vehicles deterministically based on plate/ID
      // ABC-1234 -> we can use the last digit of plate or sum of character codes
      const score = v.plate.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      
      // Select from the non-workshop hubs (first 5 hubs: sp, rj, mg, pr, df)
      const eligibleHubs = this.hubs.slice(0, 5);
      const index = score % eligibleHubs.length;
      return eligibleHubs[index].id === hubId;
    });
  }

  getVehicleCurrentHubName(vehicle: Vehicle): string {
    if (vehicle.status === 'Manutenção') {
      return 'Oficina Central (SP)';
    }
    const score = vehicle.plate.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const eligibleHubs = this.hubs.slice(0, 5);
    const index = score % eligibleHubs.length;
    return eligibleHubs[index].name;
  }

  getFilterClass(isActive: boolean): string {
    return isActive
      ? 'px-3 py-1.5 rounded-md font-bold bg-indigo-600 text-white shadow-2xs'
      : 'px-3 py-1.5 rounded-md font-medium text-slate-600 hover:bg-slate-200 transition-colors';
  }

  changeVehicleStatus(vehicleId: string, status: Vehicle['status']) {
    this.appState.updateVehicleStatus(vehicleId, status);
  }
}
