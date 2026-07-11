import { Component, ChangeDetectionStrategy, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { AppState } from '../../core/app-state';
import { FiscalEngine } from '../../engines/fiscal.engine';
import { PageHeaderComponent, StatCardComponent } from '../../shared/components';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [MatIconModule, CommonModule, PageHeaderComponent, StatCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col h-full space-y-6">
      <!-- Header -->
      <app-page-header title="Dashboard Logístico" subtitle="Visão geral e performance operacional integrada.">
        <!-- Global Health Score Badge -->
        <div class="flex items-center gap-3 bg-white border border-slate-100 rounded-2xl px-4 py-2 shadow-sm">
          <div class="relative flex items-center justify-center w-10 h-10">
            <svg class="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path class="text-slate-100" stroke-width="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              <path [class.text-emerald-500]="appState.globalOperationalHealth() >= 80"
                    [class.text-amber-500]="appState.globalOperationalHealth() < 80 && appState.globalOperationalHealth() >= 50"
                    [class.text-rose-500]="appState.globalOperationalHealth() < 50"
                    stroke-width="3" 
                    [attr.stroke-dasharray]="appState.globalOperationalHealth() + ', 100'" 
                    stroke-linecap="round" 
                    stroke="currentColor" 
                    fill="none" 
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            </svg>
            <span class="absolute text-xs font-bold text-slate-800">{{ appState.globalOperationalHealth() }}%</span>
          </div>
          <div>
            <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Saúde Operacional</p>
            <p class="text-xs font-bold text-slate-700 mt-0.5">
              @if (appState.globalOperationalHealth() >= 80) { Excelente }
              @else if (appState.globalOperationalHealth() >= 50) { Estável }
              @else { Atenção Requerida }
            </p>
          </div>
        </div>
      </app-page-header>

      <!-- Stats Grid -->
      <div class="geo-grid flex-1 !p-0 !h-auto">
        <app-stat-card class="col-span-12 md:col-span-6 lg:col-span-3"
          title="Frota Ativa (Em Operação)"
          [value]="frotaAtiva() + ' / ' + totalFrota()"
          icon="local_shipping"
          colorClass="bg-indigo-100 text-indigo-600">
          <div class="w-full bg-slate-100 h-1.5 rounded-full mt-2">
            <div class="bg-indigo-500 h-1.5 rounded-full" [style.width.%]="percentualFrota()"></div>
          </div>
        </app-stat-card>

        <app-stat-card class="col-span-12 md:col-span-6 lg:col-span-3"
          title="Cargas em Trânsito"
          [value]="cargasTransito()"
          icon="inventory_2"
          colorClass="bg-emerald-100 text-emerald-600"
          trend="Viagens ativas"
          trendDirection="neutral"
          trendLabel="">
        </app-stat-card>

        <app-stat-card class="col-span-12 md:col-span-6 lg:col-span-3"
          title="Alertas Manutenção"
          [value]="manutencao()"
          icon="build"
          colorClass="bg-rose-100 text-rose-600"
          trend="Veículos indisponíveis"
          trendDirection="down"
          trendLabel="">
        </app-stat-card>

        <app-stat-card class="col-span-12 md:col-span-6 lg:col-span-3"
          title="OTIF Global (Pontualidade)"
          [value]="appState.otifRate() + '%'"
          icon="timer"
          colorClass="bg-amber-100 text-amber-600"
          trend="Objetivo: > 95%"
          trendDirection="up"
          trendLabel="">
        </app-stat-card>

        <!-- Advanced Global Valuation Banner (Integrated State Highlight) -->
        <div class="col-span-12 bg-slate-900 text-white rounded-2xl p-6 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-slate-800">
          <div class="space-y-1">
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded text-[10px] font-bold uppercase tracking-wider">Métrica Consolidada</span>
              <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span class="text-xs text-emerald-400 font-semibold">Atualizado em tempo real</span>
            </div>
            <h3 class="text-lg font-bold tracking-tight">Ativos Logísticos em Movimento & Estoque</h3>
            <p class="text-xs text-slate-400 max-w-2xl">Combinação integrada dos saldos financeiros do estoque físico no WMS e cargas ativas em trânsito sob responsabilidade do TMS.</p>
          </div>
          <div class="bg-slate-800/80 border border-slate-700 px-5 py-3 rounded-xl shrink-0 min-w-[220px]">
            <p class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Valorização Total de Ativos</p>
            <p class="text-2xl font-black text-indigo-400 mt-1 font-mono">
              {{ appState.totalLogisticsValuation() | currency:'BRL':'symbol':'1.2-2' }}
            </p>
            <div class="flex items-center justify-between text-[10px] text-slate-500 mt-2 pt-2 border-t border-slate-700">
              <span>WMS: {{ appState.totalInventoryValue() | currency:'BRL':'symbol':'1.0-0' }}</span>
              <span>TMS: {{ appState.cargoValueInTransit() | currency:'BRL':'symbol':'1.0-0' }}</span>
            </div>
          </div>
        </div>

        <!-- Main Content Area - Map & Charts -->
        <div class="card col-span-12 lg:col-span-8 !p-0 overflow-hidden">
          <div class="p-5 border-b border-slate-100 flex justify-between items-center bg-white">
            <h3 class="font-bold text-slate-800">Distribuição Geográfica de Carga</h3>
            <select class="text-xs border border-slate-200 rounded px-2 py-1 bg-slate-50 focus:outline-none focus:border-indigo-500">
              <option>Últimas 24 horas</option>
              <option>Últimos 7 dias</option>
            </select>
          </div>
          <div class="flex-1 bg-slate-50 flex items-center justify-center relative min-h-[300px]">
            <!-- Decorative Map Background Pattern -->
            <svg class="absolute opacity-[0.03] text-indigo-900 pointer-events-none" width="400" height="300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="0.5">
              <path d="M12 21s-8-4.5-8-11.8A8 8 0 0 1 12 2a8 8 0 0 1 8 7.2c0 7.3-8 11.8-8 11.8z"/><circle cx="12" cy="9" r="3"/>
            </svg>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 w-full p-8 z-10">
              <div class="text-center bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                <p class="text-2xl font-bold text-indigo-600">412</p>
                <p class="text-[10px] font-bold text-slate-400 uppercase mt-1">Sudeste</p>
              </div>
              <div class="text-center bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                <p class="text-2xl font-bold text-slate-800">184</p>
                <p class="text-[10px] font-bold text-slate-400 uppercase mt-1">Sul</p>
              </div>
              <div class="text-center bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                <p class="text-2xl font-bold text-slate-800">92</p>
                <p class="text-[10px] font-bold text-slate-400 uppercase mt-1">Centro-Oeste</p>
              </div>
              <div class="text-center bg-white p-4 rounded-xl shadow-sm border border-slate-100">
                <p class="text-2xl font-bold text-slate-800">156</p>
                <p class="text-[10px] font-bold text-slate-400 uppercase mt-1">Nordeste</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Recent Trips List -->
        <div class="card col-span-12 lg:col-span-4 !p-0 overflow-hidden flex flex-col">
          <div class="p-5 border-b border-slate-100 bg-white">
            <h3 class="font-bold text-slate-800">Cargas Ativas / Recentes</h3>
          </div>
          <div class="p-5 space-y-4 bg-white flex-1 overflow-y-auto">
            
            @for (cargo of ultimasCargas(); track cargo.id) {
              <div class="flex items-center justify-between pb-4 border-b border-slate-100 last:border-0 last:pb-0">
                <div class="flex items-start space-x-3">
                  <div class="w-8 h-8 rounded flex items-center justify-center mt-0.5 border"
                    [class.bg-blue-50]="cargo.status === 'Em Rota'"
                    [class.text-blue-500]="cargo.status === 'Em Rota'"
                    [class.border-blue-100]="cargo.status === 'Em Rota'"
                    [class.bg-green-50]="cargo.status === 'Entregue'"
                    [class.text-green-600]="cargo.status === 'Entregue'"
                    [class.border-green-100]="cargo.status === 'Entregue'"
                    [class.bg-amber-50]="cargo.status === 'Atrasado' || cargo.status === 'Aguard. Embarque'"
                    [class.text-amber-500]="cargo.status === 'Atrasado' || cargo.status === 'Aguard. Embarque'"
                    [class.border-amber-100]="cargo.status === 'Atrasado' || cargo.status === 'Aguard. Embarque'">
                    <mat-icon class="text-sm">local_shipping</mat-icon>
                  </div>
                  <div>
                    <p class="text-sm font-bold text-slate-800">{{ cargo.origin }} <span class="text-slate-400">→</span> {{ cargo.destination }}</p>
                    <p class="text-xs text-slate-500 mt-0.5">{{ cargo.orderNumber }} • {{ cargo.client }}</p>
                  </div>
                </div>
                <span class="px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider"
                  [class.bg-green-100]="cargo.status === 'Entregue'"
                  [class.text-green-700]="cargo.status === 'Entregue'"
                  [class.bg-blue-100]="cargo.status === 'Em Rota'"
                  [class.text-blue-700]="cargo.status === 'Em Rota'"
                  [class.rose-100]="cargo.status === 'Atrasado'"
                  [class.text-rose-700]="cargo.status === 'Atrasado'"
                  [class.bg-amber-100]="cargo.status === 'Aguard. Embarque'"
                  [class.text-amber-700]="cargo.status === 'Aguard. Embarque'">
                  {{ cargo.status === 'Atrasado' ? 'Atrasado' : cargo.status }}
                </span>
              </div>
            }

          </div>
          <div class="p-3 bg-slate-50 border-t border-slate-100 text-center mt-auto">
            <button class="text-xs font-bold text-slate-500 hover:text-slate-800 uppercase tracking-wider">Ver todas as cargas</button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent {
  appState = inject(AppState);
  fiscal = inject(FiscalEngine);

  totalFrota = computed(() => this.appState.totalVehicles());
  frotaAtiva = computed(() => this.appState.availableVehicles().length + this.appState.inTransitVehicles().length);
  percentualFrota = computed(() => this.appState.fleetUtilizationRate());
  manutencao = computed(() => this.appState.maintenanceVehicles().length);

  cargasTransito = computed(() => this.appState.inTransitCargoes().length);
  ultimasCargas = computed(() => this.appState.cargas().slice(0, 4));
  notasEmitidas = computed(() => this.fiscal.notas().length);
}

