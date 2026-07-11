import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { PatioEngine, ControlePatio } from '../../engines/patio.engine';
import { NotificationEngine } from '../../engines/notification.engine';
import { AppState } from '../../core/app-state';
import { PageHeaderComponent, StatCardComponent } from '../../shared/components';

@Component({
  selector: 'app-patio',
  standalone: true,
  imports: [CommonModule, MatIconModule, ReactiveFormsModule, PageHeaderComponent, StatCardComponent],
  template: `
    <div class="flex flex-col h-full space-y-6">
      <app-page-header title="Gestão de Pátio" subtitle="Controle de entrada, saída e docas.">
        <button (click)="isFormOpen.set(true)" class="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium text-sm hover:bg-indigo-700 transition-colors inline-flex items-center gap-2">
          <mat-icon class="text-sm">login</mat-icon> Registrar Entrada
        </button>
      </app-page-header>

      @if (isFormOpen()) {
        <div class="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <div class="flex items-center justify-between mb-4 border-b border-slate-100 pb-4">
            <h3 class="font-bold text-slate-800 flex items-center gap-2">
              <mat-icon class="text-indigo-500">directions_car</mat-icon>
              Nova Entrada de Veículo
            </h3>
            <button (click)="isFormOpen.set(false)" class="text-slate-400 hover:text-slate-600">
              <mat-icon>close</mat-icon>
            </button>
          </div>
          
          <form [formGroup]="patioForm" (ngSubmit)="registrarEntrada()" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label for="placaVeiculo" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Placa</label>
                <input id="placaVeiculo" type="text" formControlName="placa" list="placasList" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 uppercase">
                <datalist id="placasList">
                  @for (v of fleetVehicles(); track v.id) {
                    <option [value]="v.plate">{{ v.model }}</option>
                  }
                </datalist>
              </div>
              <div class="md:col-span-2">
                <label for="motoristaPatio" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Motorista</label>
                <input id="motoristaPatio" type="text" formControlName="motorista" list="motoristasList" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
                <datalist id="motoristasList">
                  @for (d of fleetDrivers(); track d.id) {
                    <option [value]="d.name">CNH: {{ d.cnh }}</option>
                  }
                </datalist>
              </div>
              <div>
                <label for="operacaoPatio" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Operação</label>
                <select id="operacaoPatio" formControlName="operacao" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
                  <option value="Carga">Carga</option>
                  <option value="Descarga">Descarga</option>
                </select>
              </div>
            </div>
            
            <div class="flex justify-end gap-2 pt-4">
              <button type="button" (click)="isFormOpen.set(false)" class="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50">Cancelar</button>
              <button type="submit" [disabled]="patioForm.invalid" class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50">
                Registrar Entrada
              </button>
            </div>
          </form>
        </div>
      }

      <div class="geo-grid flex-1 !p-0 !h-auto">
        <app-stat-card class="col-span-12 md:col-span-4"
          title="Pátio Cheio"
          [value]="engine.controles().length"
          icon="warehouse"
          colorClass="bg-amber-100 text-amber-600"
          trend="Veículos no pátio agora"
          trendDirection="neutral">
        </app-stat-card>
      </div>
      
      <div class="card !p-0 overflow-hidden">
        <div class="p-5 border-b border-slate-100 flex justify-between items-center bg-white">
          <h3 class="font-bold text-slate-800">Controle de Portaria</h3>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm bg-white">
            <thead class="text-xs text-slate-400 uppercase font-bold border-b bg-slate-50">
              <tr class="h-10">
                <th class="px-4">Horário Entrada</th>
                <th>Placa</th>
                <th>Motorista</th>
                <th>Operação</th>
                <th class="text-center px-4">Status</th>
              </tr>
            </thead>
            <tbody>
              @for (c of controles(); track c.id) {
                <tr class="border-b h-14 text-slate-600 hover:bg-slate-50">
                  <td class="px-4 text-slate-500">{{ c.entrada | date:'shortTime' }}</td>
                  <td class="font-medium text-slate-800 uppercase">{{ c.placa }}</td>
                  <td>{{ c.motorista }}</td>
                  <td class="font-medium" [class.text-indigo-600]="c.operacao === 'Carga'" [class.text-emerald-600]="c.operacao === 'Descarga'">{{ c.operacao }}</td>
                  <td class="text-center px-4">
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700">{{ c.status }}</span>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="5" class="text-center py-8 text-slate-400">Nenhum veículo no pátio.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class PatioComponent {
  engine = inject(PatioEngine);
  appState = inject(AppState);
  notifications = inject(NotificationEngine);
  private fb = inject(FormBuilder);

  isFormOpen = signal(false);
  
  patioForm = this.fb.group({
    placa: ['', Validators.required],
    motorista: ['', Validators.required],
    operacao: ['Carga', Validators.required]
  });

  controles = computed(() => this.engine.controles());
  fleetVehicles = computed(() => this.appState.vehicles());
  fleetDrivers = computed(() => this.appState.drivers());

  registrarEntrada() {
    if (this.patioForm.valid) {
      const val = this.patioForm.value;
      const novoControle = {
        placa: val.placa || '',
        motorista: val.motorista || '',
        operacao: val.operacao as 'Carga' | 'Descarga'
      };
      
      this.engine.registrarEntrada(novoControle);
      this.notifications.notify({
        title: 'Entrada Registrada',
        message: `Veículo ${novoControle.placa} registrado na portaria.`,
        type: 'Success'
      });
      this.patioForm.reset({ operacao: 'Carga' });
      this.isFormOpen.set(false);
    }
  }
}
