import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ManutencaoEngine, Manutencao } from '../../engines/manutencao.engine';
import { NotificationEngine } from '../../engines/notification.engine';
import { PageHeaderComponent, StatCardComponent } from '../../shared/components';

@Component({
  selector: 'app-manutencao',
  standalone: true,
  imports: [CommonModule, MatIconModule, ReactiveFormsModule, PageHeaderComponent, StatCardComponent],
  template: `
    <div class="flex flex-col h-full space-y-6">
      <app-page-header title="Manutenção de Frota" subtitle="Gestão de ordens de serviço preventivas e corretivas.">
        <button (click)="isFormOpen.set(true)" class="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium text-sm hover:bg-indigo-700 transition-colors inline-flex items-center gap-2">
          <mat-icon class="text-sm">add</mat-icon> Nova Ordem
        </button>
      </app-page-header>

      @if (isFormOpen()) {
        <div class="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <div class="flex items-center justify-between mb-4 border-b border-slate-100 pb-4">
            <h3 class="font-bold text-slate-800 flex items-center gap-2">
              <mat-icon class="text-indigo-500">build</mat-icon>
              Nova Ordem de Serviço
            </h3>
            <button (click)="isFormOpen.set(false)" class="text-slate-400 hover:text-slate-600">
              <mat-icon>close</mat-icon>
            </button>
          </div>
          
          <form [formGroup]="manForm" (ngSubmit)="salvarOrdem()" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="veiculoManutencao" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Veículo (Placa)</label>
                <input id="veiculoManutencao" type="text" formControlName="veiculo" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
              </div>
              <div>
                <label for="tipoManutencao" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Tipo</label>
                <select id="tipoManutencao" formControlName="tipo" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
                  <option value="Preventiva">Preventiva</option>
                  <option value="Corretiva">Corretiva</option>
                </select>
              </div>
              <div class="md:col-span-2">
                <label for="descricaoManutencao" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Descrição do Serviço</label>
                <input id="descricaoManutencao" type="text" formControlName="descricao" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
              </div>
            </div>
            
            <div class="flex justify-end gap-2 pt-4">
              <button type="button" (click)="isFormOpen.set(false)" class="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50">Cancelar</button>
              <button type="submit" [disabled]="manForm.invalid" class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50">
                Salvar Ordem
              </button>
            </div>
          </form>
        </div>
      }

      <div class="geo-grid flex-1 !p-0 !h-auto">
        <app-stat-card class="col-span-12 md:col-span-4"
          title="Total Ordens"
          [value]="engine.ordens().length"
          icon="build"
          colorClass="bg-indigo-100 text-indigo-600"
          trend="Registradas"
          trendDirection="neutral">
        </app-stat-card>
      </div>
      
      <div class="card !p-0 overflow-hidden mt-6">
        <div class="p-5 border-b border-slate-100 flex justify-between items-center bg-white">
          <h3 class="font-bold text-slate-800">Histórico de Manutenções</h3>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm bg-white">
            <thead class="text-xs text-slate-400 uppercase font-bold border-b bg-slate-50">
              <tr class="h-10">
                <th class="px-4">Data</th>
                <th>Veículo</th>
                <th>Tipo</th>
                <th>Descrição</th>
                <th class="text-center px-4">Status</th>
              </tr>
            </thead>
            <tbody>
              @for (ordem of ordens(); track ordem.id) {
                <tr class="border-b h-14 text-slate-600 hover:bg-slate-50">
                  <td class="px-4 text-slate-500">{{ ordem.data | date:'shortDate' }}</td>
                  <td class="font-medium text-slate-800">{{ ordem.veiculo }}</td>
                  <td>
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"
                          [class.bg-blue-100]="ordem.tipo === 'Preventiva'"
                          [class.text-blue-700]="ordem.tipo === 'Preventiva'"
                          [class.bg-rose-100]="ordem.tipo === 'Corretiva'"
                          [class.text-rose-700]="ordem.tipo === 'Corretiva'">
                      {{ ordem.tipo }}
                    </span>
                  </td>
                  <td>{{ ordem.descricao }}</td>
                  <td class="text-center px-4">
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700">{{ ordem.status }}</span>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="5" class="text-center py-8 text-slate-400">Nenhuma manutenção registrada.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class ManutencaoComponent {
  engine = inject(ManutencaoEngine);
  notifications = inject(NotificationEngine);
  private fb = inject(FormBuilder);

  isFormOpen = signal(false);
  
  manForm = this.fb.group({
    veiculo: ['', Validators.required],
    tipo: ['Preventiva', Validators.required],
    descricao: ['', Validators.required]
  });

  ordens = computed(() => this.engine.ordens());

  salvarOrdem() {
    if (this.manForm.valid) {
      const val = this.manForm.value;
      const novaOrdem: Manutencao = {
        id: crypto.randomUUID(),
        veiculo: val.veiculo || '',
        tipo: val.tipo as 'Preventiva' | 'Corretiva',
        descricao: val.descricao || '',
        custo: 0,
        data: new Date(),
        status: 'Agendada'
      };
      
      this.engine.adicionarOrdem(novaOrdem);
      this.notifications.notify({
        title: 'Ordem Adicionada',
        message: `Manutenção para o veículo ${novaOrdem.veiculo} agendada.`,
        type: 'Success'
      });
      this.manForm.reset({ tipo: 'Preventiva' });
      this.isFormOpen.set(false);
    }
  }
}
