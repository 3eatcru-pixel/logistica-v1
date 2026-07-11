import { Component, ChangeDetectionStrategy, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { FleetEngine } from '../../engines/fleet.engine';
import { CargoEngine } from '../../engines/cargo.engine';
import { FiscalEngine } from '../../engines/fiscal.engine';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [MatIconModule, CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col h-full space-y-6">
      <!-- Header -->
      <div class="px-2">
        <h2 class="text-2xl font-semibold text-slate-800 tracking-tight">Dashboard Logístico</h2>
        <p class="text-sm text-slate-500 mt-1">Visão geral e performance em tempo real.</p>
      </div>

      <!-- Stats Grid -->
      <div class="geo-grid flex-1 !p-0 !h-auto">
        <!-- Stat Card 1 -->
        <div class="card col-span-12 md:col-span-6 lg:col-span-3">
          <p class="metric-label">Frota Ativa (Em Operação)</p>
          <p class="metric-value">{{ frotaAtiva() }} <span class="text-lg text-slate-400 font-normal">/ {{ totalFrota() }}</span></p>
          <div class="w-full bg-slate-100 h-1.5 rounded-full mt-2">
            <div class="bg-indigo-500 h-1.5 rounded-full" [style.width.%]="percentualFrota()"></div>
          </div>
        </div>

        <!-- Stat Card 2 -->
        <div class="card col-span-12 md:col-span-6 lg:col-span-3">
          <p class="metric-label">Cargas em Trânsito</p>
          <p class="metric-value">{{ cargasTransito() }}</p>
          <p class="text-xs text-green-600 font-medium">Viagens ativas</p>
        </div>

        <!-- Stat Card 3 -->
        <div class="card col-span-12 md:col-span-6 lg:col-span-3">
          <p class="metric-label flex items-center gap-1 text-amber-600"><span class="status-dot bg-amber-500"></span> Alertas Manutenção</p>
          <p class="metric-value">{{ manutencao() }}</p>
          <p class="text-xs text-slate-400">Veículos indisponíveis</p>
        </div>

        <!-- Stat Card 4 -->
        <div class="card col-span-12 md:col-span-6 lg:col-span-3">
          <p class="metric-label">NFs Emitidas (Total)</p>
          <p class="metric-value">{{ notasEmitidas() }}</p>
          <p class="text-xs text-slate-400">Processamento médio: 0.8s</p>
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
                  [class.bg-rose-100]="cargo.status === 'Atrasado'"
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
  fleet = inject(FleetEngine);
  cargas = inject(CargoEngine);
  fiscal = inject(FiscalEngine);

  totalFrota = computed(() => this.fleet.vehicles().length);
  frotaAtiva = computed(() => this.fleet.vehicles().filter(v => v.status === 'Disponível' || v.status === 'Em Viagem').length);
  percentualFrota = computed(() => {
    const total = this.totalFrota();
    return total > 0 ? Math.round((this.frotaAtiva() / total) * 100) : 0;
  });
  manutencao = computed(() => this.fleet.vehicles().filter(v => v.status === 'Manutenção').length);

  cargasTransito = computed(() => this.cargas.cargas().filter(c => c.status === 'Em Rota').length);
  ultimasCargas = computed(() => this.cargas.cargas().slice(0, 4));

  notasEmitidas = computed(() => this.fiscal.notas().length);
}

