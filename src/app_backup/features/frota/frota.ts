import { Component, ChangeDetectionStrategy, inject, computed } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { DecimalPipe } from '@angular/common';
import { FleetEngine } from '../../engines/fleet.engine';
import { DriverEngine } from '../../engines/driver.engine';

@Component({
  selector: 'app-frota',
  standalone: true,
  imports: [MatIconModule, DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col h-full space-y-6">
      <div class="px-2 flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-semibold text-slate-800 tracking-tight">Controle de Frota</h2>
          <p class="text-sm text-slate-500 mt-1">Gestão de veículos, motoristas, abastecimentos e manutenções.</p>
        </div>
        <div class="flex gap-3">
          <button class="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded font-medium text-sm hover:bg-slate-50 transition-colors flex items-center gap-2">
            <mat-icon class="text-sm">local_gas_station</mat-icon> Abastecimento
          </button>
          <button class="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded font-medium text-sm hover:bg-slate-50 transition-colors flex items-center gap-2">
            <mat-icon class="text-sm">receipt_long</mat-icon> Lançar Multa
          </button>
          <button class="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded font-medium text-sm hover:bg-slate-50 transition-colors flex items-center gap-2">
            <mat-icon class="text-sm">schedule</mat-icon> Jornada (Ponto)
          </button>
          <button (click)="adicionarMotorista()" class="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded font-medium text-sm hover:bg-slate-50 transition-colors flex items-center gap-2">
            <mat-icon class="text-sm">person_add</mat-icon> Novo Motorista
          </button>
          <button (click)="adicionarVeiculo()" class="bg-indigo-600 text-white px-4 py-2 rounded font-medium text-sm hover:bg-indigo-700 transition-colors flex items-center gap-2">
            <mat-icon class="text-sm">add</mat-icon> Adicionar Veículo
          </button>
        </div>
      </div>

      <div class="geo-grid flex-1 !p-0 !h-auto">
        <!-- KPIs -->
        <div class="card col-span-12 md:col-span-4">
          <p class="metric-label flex items-center gap-1 text-slate-500"><span class="status-dot bg-indigo-500"></span> Frota Disponível</p>
          <p class="metric-value">{{ veiculosDisponiveis() }} <span class="text-lg font-normal text-slate-400">/ {{ totalVeiculos() }}</span></p>
          <p class="text-xs text-slate-400 mt-1">{{ veiculosManutencao() }} em manutenção, {{ veiculosEmViagem() }} em viagem</p>
        </div>
        <div class="card col-span-12 md:col-span-4">
          <p class="metric-label">Consumo Médio (Mês)</p>
          <p class="metric-value">2.8 <span class="text-lg font-normal text-slate-400">km/L</span></p>
          <p class="text-xs text-green-600 font-medium">+0.2 km/L vs mês passado</p>
        </div>
        <div class="card col-span-12 md:col-span-4">
          <p class="metric-label">Motoristas Ativos</p>
          <p class="metric-value">104</p>
          <p class="text-xs text-slate-400 mt-1">8 em período de descanso</p>
        </div>

        <div class="card col-span-12 lg:col-span-8 !p-0 overflow-hidden">
          <div class="p-5 border-b border-slate-100 flex justify-between items-center bg-white">
            <h3 class="font-bold text-slate-800">Veículos Ativos</h3>
            <div class="flex gap-2">
              <input type="text" placeholder="Buscar placa..." class="border border-slate-200 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500 min-w-[200px]">
            </div>
          </div>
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
              @for (vehicle of fleetEngine.vehicles(); track vehicle.id) {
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
                    <button class="text-slate-400 hover:text-indigo-600"><mat-icon class="text-sm">edit</mat-icon></button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
          <div class="p-3 bg-slate-50 border-t border-slate-100 text-center mt-auto">
            <button class="text-xs font-bold text-slate-500 hover:text-slate-800 uppercase tracking-wider">Ver Cadastro Completo</button>
          </div>
        </div>

        <div class="col-span-12 lg:col-span-4 space-y-4">
          <div class="card !p-5">
            <h3 class="font-bold text-slate-800 mb-4">Motoristas em Viagem</h3>
            <div class="space-y-4">
              @for (driver of motoristasEmViagem(); track driver.id) {
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-3">
                    <div class="w-8 h-8 rounded bg-slate-100 flex items-center justify-center font-medium text-slate-700 text-xs">{{ driver.name.substring(0, 2).toUpperCase() }}</div>
                    <div>
                      <p class="text-sm font-medium text-slate-900">{{ driver.name }}</p>
                      <p class="text-xs text-slate-500">CNH: {{ driver.cnh }}</p>
                    </div>
                  </div>
                  <div class="text-right">
                    <p class="text-xs font-bold text-green-600 uppercase">{{ driver.status }}</p>
                    <p class="text-xs text-slate-400">Cat: {{ driver.category }}</p>
                  </div>
                </div>
              }
            </div>
            <button class="w-full mt-4 text-xs font-bold text-indigo-600 hover:text-indigo-800 uppercase tracking-wider">Ver Escala</button>
          </div>
          
          <div class="card !p-5">
            <h3 class="font-bold text-slate-800 mb-4">Alertas de Manutenção</h3>
            <div class="flex flex-col gap-3">
              <div class="p-3 border-l-4 border-amber-500 bg-amber-50 rounded-r">
                <p class="text-xs font-bold text-amber-800 uppercase">Revisão Programada</p>
                <p class="text-sm text-amber-900 font-medium">Placa: XYZ-9876 (Scania)</p>
                <p class="text-xs text-amber-700 mt-1">Vence em 2 dias (90.000 km)</p>
              </div>
              <div class="p-3 border-l-4 border-rose-500 bg-rose-50 rounded-r">
                <p class="text-xs font-bold text-rose-800 uppercase">Troca de Óleo Urgente</p>
                <p class="text-sm text-rose-900 font-medium">Placa: DEF-5678 (Mercedes)</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class FrotaComponent {
  fleetEngine = inject(FleetEngine);
  driverEngine = inject(DriverEngine);

  totalVeiculos = computed(() => this.fleetEngine.vehicles().length);
  veiculosDisponiveis = computed(() => this.fleetEngine.vehicles().filter(v => v.status === 'Disponível').length);
  veiculosManutencao = computed(() => this.fleetEngine.vehicles().filter(v => v.status === 'Manutenção').length);
  veiculosEmViagem = computed(() => this.fleetEngine.vehicles().filter(v => v.status === 'Em Viagem').length);

  motoristasEmViagem = computed(() => this.driverEngine.drivers().filter(d => d.status === 'Em Viagem'));

  adicionarVeiculo() {
    this.fleetEngine.addVehicle({
      plate: `NV-${Math.floor(Math.random() * 9000) + 1000}`,
      model: 'Volvo FH 540',
      status: 'Disponível',
      mileage: Math.floor(Math.random() * 100000)
    });
  }

  adicionarMotorista() {
    this.driverEngine.addDriver({
      name: 'Novo Motorista',
      cnh: `${Math.floor(Math.random() * 90000000000) + 10000000000}`,
      category: 'E',
      status: 'Disponível'
    });
  }
}
