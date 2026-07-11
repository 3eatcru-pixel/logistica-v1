import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { FiscalEngine, NotaFiscal } from '../../engines/fiscal.engine';
import { NotificationEngine } from '../../engines/notification.engine';
import { PageHeaderComponent, StatCardComponent } from '../../shared/components';

@Component({
  selector: 'app-notas-fiscais',
  standalone: true,
  imports: [CommonModule, MatIconModule, ReactiveFormsModule, PageHeaderComponent, StatCardComponent],
  template: `
    <div class="flex flex-col h-full space-y-6">
      <app-page-header title="Fiscal & NF-e" subtitle="Gerenciamento e emissão de notas fiscais de transporte (CT-e e NF-e).">
        <button (click)="isFormOpen.set(true)" class="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium text-sm hover:bg-indigo-700 transition-colors inline-flex items-center gap-2">
          <mat-icon class="text-sm">add</mat-icon> Emitir NF-e
        </button>
      </app-page-header>

      @if (isFormOpen()) {
        <div class="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <div class="flex items-center justify-between mb-4 border-b border-slate-100 pb-4">
            <h3 class="font-bold text-slate-800 flex items-center gap-2">
              <mat-icon class="text-indigo-500">receipt_long</mat-icon>
              Nova Emissão
            </h3>
            <button (click)="isFormOpen.set(false)" class="text-slate-400 hover:text-slate-600">
              <mat-icon>close</mat-icon>
            </button>
          </div>
          
          <form [formGroup]="nfForm" (ngSubmit)="emitirNota()" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="tomadorNota" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Tomador do Serviço (CNPJ/CPF)</label>
                <input id="tomadorNota" type="text" formControlName="tomador" placeholder="00.000.000/0001-00" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
              </div>
              <div>
                <label for="valorNota" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Valor Total (R$)</label>
                <input id="valorNota" type="number" formControlName="valor" placeholder="0.00" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
              </div>
            </div>
            
            <div class="flex justify-end gap-2 pt-4">
              <button type="button" (click)="isFormOpen.set(false)" class="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50">Cancelar</button>
              <button type="submit" [disabled]="nfForm.invalid" class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2">
                <mat-icon class="text-sm">send</mat-icon> Transmitir
              </button>
            </div>
          </form>
        </div>
      }

      <div class="geo-grid flex-1 !p-0 !h-auto">
        <app-stat-card class="col-span-12 md:col-span-4"
          title="Notas Emitidas"
          [value]="engine.notas().length"
          icon="receipt_long"
          colorClass="bg-indigo-100 text-indigo-600"
          trend="Neste mês"
          trendDirection="neutral">
        </app-stat-card>

        <app-stat-card class="col-span-12 md:col-span-4"
          title="Autorizadas"
          [value]="engine.notas().length"
          icon="verified"
          colorClass="bg-emerald-100 text-emerald-600"
          trend="Sefaz"
          trendDirection="neutral">
        </app-stat-card>

        <app-stat-card class="col-span-12 md:col-span-4"
          title="Pendentes"
          value="0"
          icon="pending_actions"
          colorClass="bg-amber-100 text-amber-600"
          trend="Aguardando processamento"
          trendDirection="neutral">
        </app-stat-card>
      </div>
      
      <div class="card !p-0 overflow-hidden">
        <div class="p-5 border-b border-slate-100 flex justify-between items-center bg-white">
          <h3 class="font-bold text-slate-800">Últimas Emissões</h3>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm bg-white">
            <thead class="text-xs text-slate-400 uppercase font-bold border-b bg-slate-50">
              <tr class="h-10">
                <th class="px-4">Número</th>
                <th>Tomador</th>
                <th>Data</th>
                <th>Valor</th>
                <th class="text-center px-4">Status</th>
              </tr>
            </thead>
            <tbody>
              @for (nota of notas(); track nota.id) {
                <tr class="border-b h-14 text-slate-600 hover:bg-slate-50">
                  <td class="px-4 font-mono font-medium text-indigo-600">{{ nota.numero }}</td>
                  <td>{{ nota.tomador || 'N/A' }}</td>
                  <td class="text-slate-500">{{ nota.data | date:'short' }}</td>
                  <td class="font-medium text-slate-800">{{ nota.valor | currency:'BRL' }}</td>
                  <td class="text-center px-4">
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-700">Autorizada</span>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="5" class="text-center py-8 text-slate-400">Nenhuma nota fiscal emitida recentemente.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class NotasFiscaisComponent {
  engine = inject(FiscalEngine);
  notifications = inject(NotificationEngine);
  private fb = inject(FormBuilder);

  isFormOpen = signal(false);
  
  nfForm = this.fb.group({
    tomador: ['', Validators.required],
    valor: [0, [Validators.required, Validators.min(0.01)]]
  });

  notas = computed(() => this.engine.notas());

  emitirNota() {
    if (this.nfForm.valid) {
      const val = this.nfForm.value;
      const novaNota: NotaFiscal = {
        id: crypto.randomUUID(),
        numero: Math.floor(Math.random() * 1000000).toString().padStart(9, '0'),
        tomador: val.tomador || '',
        valor: val.valor || 0,
        data: new Date()
      };
      
      this.engine.adicionarNota(novaNota);
      this.notifications.notify({
        title: 'Nota Fiscal Emitida',
        message: `NF-e ${novaNota.numero} enviada para autorização com sucesso.`,
        type: 'Success'
      });
      this.nfForm.reset({ valor: 0 });
      this.isFormOpen.set(false);
    }
  }
}
