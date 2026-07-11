import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { OcorrenciasEngine, Ocorrencia } from '../../engines/ocorrencias.engine';
import { NotificationEngine } from '../../engines/notification.engine';
import { PageHeaderComponent, StatCardComponent } from '../../shared/components';

@Component({
  selector: 'app-ocorrencias',
  standalone: true,
  imports: [CommonModule, MatIconModule, ReactiveFormsModule, PageHeaderComponent, StatCardComponent],
  template: `
    <div class="flex flex-col h-full space-y-6">
      <app-page-header title="Ocorrências" subtitle="Registro e tratativa de sinistros, avarias e atrasos.">
        <button (click)="isFormOpen.set(true)" class="bg-rose-600 text-white px-4 py-2 rounded-lg font-medium text-sm hover:bg-rose-700 transition-colors inline-flex items-center gap-2">
          <mat-icon class="text-sm">warning</mat-icon> Registrar Ocorrência
        </button>
      </app-page-header>

      @if (isFormOpen()) {
        <div class="bg-white border border-rose-100 rounded-xl p-6 shadow-sm mb-6">
          <div class="flex items-center justify-between mb-4 border-b border-slate-100 pb-4">
            <h3 class="font-bold text-slate-800 flex items-center gap-2">
              <mat-icon class="text-rose-500">report_problem</mat-icon>
              Nova Ocorrência
            </h3>
            <button (click)="isFormOpen.set(false)" class="text-slate-400 hover:text-slate-600">
              <mat-icon>close</mat-icon>
            </button>
          </div>
          <form [formGroup]="ocorrenciaForm" (ngSubmit)="salvar()" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label for="cargaId" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Carga / CT-e</label>
                <input id="cargaId" type="text" formControlName="cargaId" placeholder="Ex: CG-8402" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-rose-500">
              </div>
              <div>
                <label for="tipo" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Tipo de Ocorrência</label>
                <select id="tipo" formControlName="tipo" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-rose-500 bg-white">
                  <option value="Atraso">Atraso</option>
                  <option value="Avaria">Avaria</option>
                  <option value="Acidente">Acidente</option>
                  <option value="Multa">Multa</option>
                  <option value="Outros">Outros</option>
                </select>
              </div>
              <div>
                <label for="impactoFinanceiro" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Impacto Financeiro (R$)</label>
                <input id="impactoFinanceiro" type="number" formControlName="impactoFinanceiro" placeholder="0.00" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-rose-500">
              </div>
            </div>
            <div>
              <label for="descricao" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Descrição Detalhada</label>
              <textarea id="descricao" formControlName="descricao" rows="3" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-rose-500" placeholder="Descreva os detalhes da ocorrência..."></textarea>
            </div>
            
            <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" (click)="isFormOpen.set(false)" class="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50">
                Cancelar
              </button>
              <button type="submit" [disabled]="ocorrenciaForm.invalid" class="px-4 py-2 text-sm font-medium text-white bg-rose-600 rounded-lg hover:bg-rose-700 disabled:opacity-50">
                Registrar Ocorrência
              </button>
            </div>
          </form>
        </div>
      }

      <div class="geo-grid flex-1 !p-0 !h-auto">
        <app-stat-card class="col-span-12 md:col-span-4"
          title="Abertas"
          [value]="ocorrenciasAbertas().length"
          icon="error"
          colorClass="bg-rose-100 text-rose-600"
          valueClass="text-rose-600"
          trend="Requerem atenção imediata"
          trendDirection="neutral"
          [customClasses]="'border-t-4 border-t-rose-500'">
        </app-stat-card>

        <app-stat-card class="col-span-12 md:col-span-4"
          title="Em Tratativa"
          [value]="ocorrenciasEmTratativa().length"
          icon="handshake"
          colorClass="bg-amber-100 text-amber-600"
          valueClass="text-amber-600"
          trend="Análise e negociação"
          trendDirection="neutral"
          [customClasses]="'border-t-4 border-t-amber-500'">
        </app-stat-card>

        <app-stat-card class="col-span-12 md:col-span-4"
          title="Resolvidas"
          [value]="ocorrenciasResolvidas().length"
          icon="task_alt"
          colorClass="bg-slate-100 text-slate-600"
          trend="Encerradas"
          trendDirection="neutral"
          [customClasses]="'border-t-4 border-t-slate-300'">
        </app-stat-card>
      </div>

      <div class="card !p-0 overflow-hidden">
        <div class="p-5 border-b border-slate-100 flex justify-between items-center bg-white">
          <h3 class="font-bold text-slate-800">Histórico de Ocorrências</h3>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm bg-white">
            <thead class="text-xs text-slate-400 uppercase font-bold border-b bg-slate-50">
              <tr class="h-10">
                <th class="px-4">Data</th>
                <th>Carga/CT-e</th>
                <th>Tipo</th>
                <th>Impacto (R$)</th>
                <th class="text-center">Status</th>
                <th class="text-right px-4">Ações</th>
              </tr>
            </thead>
            <tbody>
              @for (oc of ocorrencias(); track oc.id) {
                <tr class="border-b h-14 text-slate-600 hover:bg-slate-50 transition-colors">
                  <td class="px-4 whitespace-nowrap">{{ oc.data | date:'dd/MM/yyyy HH:mm' }}</td>
                  <td class="font-mono text-xs font-bold text-slate-700">{{ oc.cargaId }}</td>
                  <td>
                    <span class="flex items-center gap-1">
                      <mat-icon class="text-[14px] w-[14px] h-[14px]" [class.text-rose-500]="oc.tipo === 'Avaria' || oc.tipo === 'Acidente'">
                        {{ getIconForType(oc.tipo) }}
                      </mat-icon>
                      {{ oc.tipo }}
                    </span>
                  </td>
                  <td [class.text-rose-600]="oc.impactoFinanceiro" [class.font-medium]="oc.impactoFinanceiro">
                    {{ oc.impactoFinanceiro ? (oc.impactoFinanceiro | currency:'BRL') : '-' }}
                  </td>
                  <td class="text-center">
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"
                          [class.bg-rose-100]="oc.status === 'Aberta'"
                          [class.text-rose-700]="oc.status === 'Aberta'"
                          [class.bg-amber-100]="oc.status === 'Em Tratativa'"
                          [class.text-amber-700]="oc.status === 'Em Tratativa'"
                          [class.bg-slate-100]="oc.status === 'Resolvida'"
                          [class.text-slate-700]="oc.status === 'Resolvida'">
                      {{ oc.status }}
                    </span>
                  </td>
                  <td class="text-right px-4">
                    <select (change)="updateStatus(oc.id, $event)" class="text-xs border border-slate-200 rounded p-1 focus:outline-none focus:border-rose-500 bg-white">
                      <option value="Aberta" [selected]="oc.status === 'Aberta'">Aberta</option>
                      <option value="Em Tratativa" [selected]="oc.status === 'Em Tratativa'">Em Tratativa</option>
                      <option value="Resolvida" [selected]="oc.status === 'Resolvida'">Resolvida</option>
                    </select>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="6" class="text-center py-8 text-slate-400">Nenhuma ocorrência registrada.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class OcorrenciasComponent {
  engine = inject(OcorrenciasEngine);
  notifications = inject(NotificationEngine);
  private fb = inject(FormBuilder);

  isFormOpen = signal(false);

  ocorrenciaForm = this.fb.group({
    cargaId: ['', Validators.required],
    tipo: ['Atraso', Validators.required],
    descricao: ['', Validators.required],
    impactoFinanceiro: [null]
  });

  ocorrencias = computed(() => this.engine.ocorrencias());
  ocorrenciasAbertas = computed(() => this.ocorrencias().filter(oc => oc.status === 'Aberta'));
  ocorrenciasEmTratativa = computed(() => this.ocorrencias().filter(oc => oc.status === 'Em Tratativa'));
  ocorrenciasResolvidas = computed(() => this.ocorrencias().filter(oc => oc.status === 'Resolvida'));

  salvar() {
    if (this.ocorrenciaForm.valid) {
      const val = this.ocorrenciaForm.value;
      this.engine.registrarOcorrencia({
        cargaId: val.cargaId || '',
        tipo: (val.tipo as Ocorrencia['tipo']) || 'Atraso',
        descricao: val.descricao || '',
        impactoFinanceiro: val.impactoFinanceiro || undefined
      });
      this.notifications.notify({
        title: 'Ocorrência Registrada',
        message: 'A ocorrência foi salva no sistema com sucesso.',
        type: 'Warning'
      });
      this.ocorrenciaForm.reset({ tipo: 'Atraso' });
      this.isFormOpen.set(false);
    }
  }

  updateStatus(id: string, event: Event) {
    const status = (event.target as HTMLSelectElement).value as Ocorrencia['status'];
    this.engine.atualizarStatus(id, status);
    this.notifications.notify({
      title: 'Status Atualizado',
      message: 'O status da ocorrência foi atualizado.',
      type: 'Info'
    });
  }

  getIconForType(tipo: Ocorrencia['tipo']): string {
    switch (tipo) {
      case 'Atraso': return 'schedule';
      case 'Avaria': return 'broken_image';
      case 'Acidente': return 'car_crash';
      case 'Multa': return 'receipt_long';
      default: return 'report_problem';
    }
  }
}
