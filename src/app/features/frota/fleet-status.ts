import { Component, ChangeDetectionStrategy, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { AppState } from '../../core/app-state';
import { StatCardComponent } from '../../shared/components';

@Component({
  selector: 'app-fleet-status',
  standalone: true,
  imports: [CommonModule, MatIconModule, StatCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <app-stat-card
        title="Veículos Ativos"
        [value]="activeVehicles()"
        icon="local_shipping"
        colorClass="bg-indigo-100 text-indigo-600"
        [trend]="availableVehicles() + ' disponíveis • ' + enRouteVehicles() + ' em viagem'"
        trendDirection="up">
      </app-stat-card>

      <app-stat-card
        title="Total de Cargas"
        [value]="totalShipments()"
        icon="assignment"
        colorClass="bg-blue-100 text-blue-600"
        [trend]="shipmentsInRoute() + ' em trânsito • ' + shipmentsPending() + ' aguardando'"
        trendDirection="neutral">
      </app-stat-card>

      <app-stat-card
        title="Em Manutenção"
        [value]="maintenanceVehicles()"
        icon="build"
        colorClass="bg-amber-100 text-amber-600"
        trend="Requer atenção preventiva"
        trendDirection="down">
      </app-stat-card>

      <app-stat-card
        title="Taxa de Ocupação"
        [value]="utilizationRate() + '%'"
        icon="trending_up"
        colorClass="bg-emerald-100 text-emerald-600"
        trend="Frota alocada"
        trendDirection="up">
        <div class="w-full bg-slate-100 h-1.5 rounded-full mt-2">
          <div class="bg-emerald-500 h-1.5 rounded-full transition-all duration-500" [style.width.%]="utilizationRate()"></div>
        </div>
      </app-stat-card>
    </div>
  `
})
export class FleetStatusComponent {
  private appState = inject(AppState);

  activeVehicles = computed(() => {
    return this.appState.availableVehicles().length + this.appState.inTransitVehicles().length;
  });

  availableVehicles = computed(() => {
    return this.appState.availableVehicles().length;
  });

  enRouteVehicles = computed(() => {
    return this.appState.inTransitVehicles().length;
  });

  maintenanceVehicles = computed(() => {
    return this.appState.maintenanceVehicles().length;
  });

  totalShipments = computed(() => {
    return this.appState.totalCargoes();
  });

  shipmentsInRoute = computed(() => {
    return this.appState.inTransitCargoes().length;
  });

  shipmentsPending = computed(() => {
    return this.appState.pendingCargoes().length;
  });

  utilizationRate = computed(() => {
    return this.appState.fleetUtilizationRate();
  });
}
