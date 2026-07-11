import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RoteirizacaoEngine, Rota } from '../../engines/roteirizacao.engine';
import { NotificationEngine } from '../../engines/notification.engine';
import { AppState } from '../../core/app-state';
import { PageHeaderComponent, StatCardComponent } from '../../shared/components';

@Component({
  selector: 'app-roteirizacao',
  standalone: true,
  imports: [CommonModule, MatIconModule, ReactiveFormsModule, PageHeaderComponent, StatCardComponent],
  template: `
    <div class="flex flex-col h-full space-y-6">
      <app-page-header title="Roteirização e Tracking" subtitle="Planejamento de rotas e acompanhamento de entregas.">
        <button (click)="isFormOpen.set(true)" class="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium text-sm hover:bg-indigo-700 transition-colors inline-flex items-center gap-2">
          <mat-icon class="text-sm">add_location</mat-icon> Planejar Rota
        </button>
      </app-page-header>

      @if (isFormOpen()) {
        <div class="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <div class="flex items-center justify-between mb-4 border-b border-slate-100 pb-4">
            <h3 class="font-bold text-slate-800 flex items-center gap-2">
              <mat-icon class="text-indigo-500">route</mat-icon>
              Planejamento de Nova Rota
            </h3>
            <button (click)="isFormOpen.set(false)" class="text-slate-400 hover:text-slate-600">
              <mat-icon>close</mat-icon>
            </button>
          </div>
          
          <form [formGroup]="rotaForm" (ngSubmit)="adicionarRota()" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="origemRota" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Origem</label>
                <input id="origemRota" type="text" formControlName="origem" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
              </div>
              <div>
                <label for="destinoRota" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Destino</label>
                <input id="destinoRota" type="text" formControlName="destino" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
              </div>
              <div>
                <label for="veiculoRota" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Veículo Escalado</label>
                <select id="veiculoRota" formControlName="veiculo" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
                  <option value="">Selecione...</option>
                  @for (v of fleetVehicles(); track v.id) {
                    <option [value]="v.id">{{ v.plate }} ({{ v.model }})</option>
                  }
                </select>
              </div>
              <div>
                <label for="motoristaRota" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Motorista</label>
                <select id="motoristaRota" formControlName="motorista" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
                  <option value="">Selecione...</option>
                  @for (d of fleetDrivers(); track d.id) {
                    <option [value]="d.id">{{ d.name }}</option>
                  }
                </select>
              </div>
              <div class="md:col-span-2">
                <label for="distanciaRota" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Distância Estimada (Km)</label>
                <input id="distanciaRota" type="number" formControlName="distanciaKm" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
              </div>
            </div>
            
            <div class="border-t border-slate-100 pt-4 mt-4">
              <label class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Vincular Cargas (Romaneio)</label>
              <div class="max-h-48 overflow-y-auto border border-slate-200 rounded-lg p-2 bg-slate-50">
                @for (c of availableCargas(); track c.id) {
                  <label class="flex items-center gap-3 p-2 hover:bg-slate-100 rounded cursor-pointer">
                    <input type="checkbox" [checked]="selectedCargas().includes(c.id)" (change)="toggleCarga(c.id)" class="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500">
                    <div>
                      <p class="text-sm font-medium text-slate-800">{{ c.origin }} &rarr; {{ c.destination }}</p>
                      <p class="text-xs text-slate-500">Cliente: {{ c.client }} | R$ {{ c.value }}</p>
                    </div>
                  </label>
                } @empty {
                  <p class="text-xs text-slate-500 text-center py-4">Nenhuma carga aguardando embarque.</p>
                }
              </div>
            </div>
            
            <div class="flex justify-end gap-2 pt-4">
              <button type="button" (click)="isFormOpen.set(false)" class="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50">Cancelar</button>
              <button type="submit" [disabled]="rotaForm.invalid" class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50">
                Salvar Rota
              </button>
            </div>
          </form>
        </div>
      }

      <div class="geo-grid flex-1 !p-0 !h-auto">
        <app-stat-card class="col-span-12 md:col-span-4"
          title="Rotas Ativas"
          [value]="engine.rotas().length"
          icon="route"
          colorClass="bg-indigo-100 text-indigo-600"
          trend="Planejadas e em trânsito"
          trendDirection="neutral">
        </app-stat-card>
      </div>
      
      <div class="card !p-0 overflow-hidden">
        <div class="p-5 border-b border-slate-100 flex justify-between items-center bg-white">
          <h3 class="font-bold text-slate-800">Rotas Planejadas</h3>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm bg-white">
            <thead class="text-xs text-slate-400 uppercase font-bold border-b bg-slate-50">
              <tr class="h-10">
                <th class="px-4">Data Partida</th>
                <th>Veículo</th>
                <th>Trajeto (Origem &rarr; Destino)</th>
                <th>Distância</th>
                <th class="text-center px-4">Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              @for (r of rotas(); track r.id) {
                <tr class="border-b h-14 text-slate-600 hover:bg-slate-50">
                  <td class="px-4 text-slate-500">{{ r.dataPartida | date:'shortDate' }}</td>
                  <td class="font-medium text-slate-800">{{ r.veiculo }} <span class="text-xs font-normal text-slate-400 block">{{ r.cargoIds.length }} carga(s)</span></td>
                  <td class="text-slate-500">{{ r.origem }} <mat-icon class="text-[10px] w-3 h-3 align-middle mx-1">arrow_forward</mat-icon> {{ r.destino }}</td>
                  <td class="font-medium">{{ r.distanciaKm }} km</td>
                  <td class="text-center px-4">
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"
                          [class.bg-slate-100]="r.status === 'Planejada'" [class.text-slate-700]="r.status === 'Planejada'"
                          [class.bg-indigo-100]="r.status === 'Em Trânsito'" [class.text-indigo-700]="r.status === 'Em Trânsito'">
                      {{ r.status }}
                    </span>
                  </td>
                  <td class="px-4 text-right">
                    @if (r.status === 'Planejada') {
                      <button (click)="despacharRota(r.id)" class="text-indigo-600 hover:text-indigo-800 text-xs font-medium border border-indigo-200 bg-indigo-50 px-2 py-1 rounded">
                        Despachar
                      </button>
                    }
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="5" class="text-center py-8 text-slate-400">Nenhuma rota planejada.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class RoteirizacaoComponent {
  engine = inject(RoteirizacaoEngine);
  appState = inject(AppState);
  notifications = inject(NotificationEngine);
  private fb = inject(FormBuilder);

  isFormOpen = signal(false);
  selectedCargas = signal<string[]>([]);
  
  rotaForm = this.fb.group({
    origem: ['', Validators.required],
    destino: ['', Validators.required],
    veiculo: ['', Validators.required],
    motorista: ['', Validators.required],
    distanciaKm: [0, [Validators.required, Validators.min(1)]]
  });

  rotas = computed(() => this.engine.rotas());
  fleetVehicles = computed(() => this.appState.vehicles().filter(v => v.status === 'Disponível'));
  fleetDrivers = computed(() => this.appState.drivers().filter(d => d.status === 'Disponível'));
  availableCargas = computed(() => this.appState.cargas().filter(c => c.status === 'Aguard. Embarque'));

  toggleCarga(id: string) {
    const current = this.selectedCargas();
    if (current.includes(id)) {
      this.selectedCargas.set(current.filter(c => c !== id));
    } else {
      this.selectedCargas.set([...current, id]);
    }
  }

  adicionarRota() {
    if (this.rotaForm.valid && this.selectedCargas().length > 0) {
      const val = this.rotaForm.value;
      
      this.engine.adicionarRota({
        origem: val.origem || '',
        destino: val.destino || '',
        veiculo: val.veiculo || '',
        motorista: val.motorista || '',
        cargoIds: this.selectedCargas(),
        distanciaKm: val.distanciaKm || 0
      });
      
      this.notifications.notify({
        title: 'Rota Planejada',
        message: `Rota de ${val.origem} para ${val.destino} salva com ${this.selectedCargas().length} carga(s).`,
        type: 'Success'
      });
      this.rotaForm.reset({ distanciaKm: 0 });
      this.selectedCargas.set([]);
      this.isFormOpen.set(false);
    } else if (this.selectedCargas().length === 0) {
      this.notifications.notify({
        title: 'Seleção Inválida',
        message: 'Selecione ao menos uma carga para planejar a rota.',
        type: 'Warning'
      });
    }
  }

  despacharRota(id: string) {
    this.engine.atualizarStatus(id, 'Em Trânsito');
  }
}
