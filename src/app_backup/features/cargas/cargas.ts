import { Component, ChangeDetectionStrategy, inject, computed } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CargoEngine } from '../../engines/cargo.engine';

@Component({
  selector: 'app-cargas',
  standalone: true,
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col h-full space-y-6">
      <div class="px-2 flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-semibold text-slate-800 tracking-tight">Gestão de Cargas (TMS)</h2>
          <p class="text-sm text-slate-500 mt-1">Controle de fretes, roteirização, rastreamento e despachos.</p>
        </div>
        <div class="flex gap-3">
          <button class="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded font-medium text-sm hover:bg-slate-50 transition-colors flex items-center gap-2">
            <mat-icon class="text-sm">route</mat-icon> Roteirização
          </button>
          <button class="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded font-medium text-sm hover:bg-slate-50 transition-colors flex items-center gap-2">
            <mat-icon class="text-sm">request_quote</mat-icon> Tabela de Fretes
          </button>
          <button class="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded font-medium text-sm hover:bg-slate-50 transition-colors flex items-center gap-2">
            <mat-icon class="text-sm">sync_alt</mat-icon> Integração EDI
          </button>
          <button (click)="addNewCargo()" class="bg-indigo-600 text-white px-4 py-2 rounded font-medium text-sm hover:bg-indigo-700 transition-colors flex items-center gap-2">
            <mat-icon class="text-sm">add</mat-icon> Nova Carga
          </button>
        </div>
      </div>

      <div class="geo-grid flex-1 !p-0 !h-auto">
        <div class="card col-span-12 md:col-span-4">
          <p class="metric-label flex items-center gap-1 text-slate-500"><span class="status-dot bg-indigo-500"></span> Entregas no Prazo (OTIF)</p>
          <p class="metric-value">94.2%</p>
          <p class="text-xs text-green-600 font-medium">+1.1% vs mês passado</p>
        </div>
        <div class="card col-span-12 md:col-span-4">
          <p class="metric-label flex items-center gap-1 text-blue-600"><span class="status-dot bg-blue-500"></span> Cargas em Trânsito</p>
          <p class="metric-value">{{ totalCargas() }}</p>
          <p class="text-xs text-slate-400 mt-1">Sendo rastreadas em tempo real</p>
        </div>
        <div class="card col-span-12 md:col-span-4">
          <p class="metric-label flex items-center gap-1 text-amber-600"><span class="status-dot bg-amber-500"></span> Ocorrências de Transporte</p>
          <p class="metric-value">{{ atrasadas() }}</p>
          <p class="text-xs text-slate-400 mt-1">Avarias, devoluções, atrasos</p>
        </div>

        <div class="card col-span-12 !p-0 overflow-hidden">
          <div class="p-5 border-b border-slate-100 flex justify-between items-center bg-white">
            <h3 class="font-bold text-slate-800">Cargas e Viagens Ativas</h3>
            <div class="flex gap-2">
              <input type="text" placeholder="Buscar CT-e, Pedido ou Veículo..." class="border border-slate-200 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500 min-w-[250px]">
            </div>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm bg-white">
              <thead class="text-xs text-slate-400 uppercase font-bold border-b bg-slate-50">
                <tr class="h-10">
                  <th class="px-4">ID / CT-e</th>
                  <th>Cliente</th>
                  <th>Origem &rarr; Destino</th>
                  <th>Veículo / Motorista</th>
                  <th class="text-center px-4">Status / Localização</th>
                  <th class="text-right px-4">Ações</th>
                </tr>
              </thead>
              <tbody>
                @for (cargo of engine.cargas(); track cargo.id) {
                  <tr class="border-b h-14 text-slate-600 hover:bg-slate-50">
                    <td class="px-4 font-mono font-medium text-slate-900">{{ cargo.orderNumber }}</td>
                    <td class="font-medium">{{ cargo.client }}</td>
                    <td>{{ cargo.origin }} &rarr; {{ cargo.destination }}</td>
                    <td>
                      @if (cargo.vehiclePlate) {
                        <span class="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2 py-1 rounded">{{ cargo.vehiclePlate }}</span>
                      } @else {
                        <button class="text-xs font-medium text-indigo-600 hover:text-indigo-800">Despachar</button>
                      }
                    </td>
                    <td class="text-center px-4">
                      <div class="flex items-center justify-center gap-2">
                        @switch (cargo.status) {
                          @case ('Em Rota') {
                            <span class="px-2 py-1 bg-blue-100 text-blue-700 rounded text-[10px] font-bold uppercase tracking-wider">Em Rota</span>
                          }
                          @case ('Atrasado') {
                            <span class="px-2 py-1 bg-amber-100 text-amber-700 rounded text-[10px] font-bold uppercase tracking-wider">Atrasado</span>
                          }
                          @case ('Aguard. Embarque') {
                            <span class="px-2 py-1 bg-slate-100 text-slate-600 rounded text-[10px] font-bold uppercase tracking-wider">Aguard. Embarque</span>
                          }
                          @case ('Entregue') {
                            <span class="px-2 py-1 bg-green-100 text-green-700 rounded text-[10px] font-bold uppercase tracking-wider">Entregue</span>
                          }
                        }
                        @if (cargo.status === 'Em Rota') {
                          <mat-icon class="text-slate-400 text-[16px] animate-pulse">gps_fixed</mat-icon>
                        }
                      </div>
                    </td>
                    <td class="text-right px-4">
                      <button class="text-slate-400 hover:text-indigo-600"><mat-icon class="text-sm">visibility</mat-icon></button>
                      <button class="text-slate-400 hover:text-indigo-600 ml-2" title="Registrar Ocorrência"><mat-icon class="text-sm">report_problem</mat-icon></button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `
})
export class CargasComponent {
  engine = inject(CargoEngine);

  totalCargas = computed(() => this.engine.cargas().length);
  atrasadas = computed(() => this.engine.cargas().filter(c => c.status === 'Atrasado').length);

  addNewCargo() {
    this.engine.addCargo({
      client: 'Novo Cliente S.A',
      origin: 'SP',
      destination: 'RS',
      status: 'Aguard. Embarque',
      value: 12500
    });
  }
}
