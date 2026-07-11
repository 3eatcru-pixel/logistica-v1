import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { FinanceiroEngine, Transacao } from '../../engines/financeiro.engine';
import { NotificationEngine } from '../../engines/notification.engine';
import { PageHeaderComponent, StatCardComponent } from '../../shared/components';

@Component({
  selector: 'app-financeiro',
  standalone: true,
  imports: [CommonModule, MatIconModule, ReactiveFormsModule, PageHeaderComponent, StatCardComponent],
  template: `
    <div class="flex flex-col h-full space-y-6">
      <app-page-header title="Financeiro" subtitle="Gestão de contas a pagar, receber e fluxo de caixa.">
        <button (click)="isFormOpen.set(true)" class="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium text-sm hover:bg-indigo-700 transition-colors inline-flex items-center gap-2">
          <mat-icon class="text-sm">add</mat-icon> Novo Lançamento
        </button>
      </app-page-header>

      @if (isFormOpen()) {
        <div class="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
          <div class="flex items-center justify-between mb-4 border-b border-slate-100 pb-4">
            <h3 class="font-bold text-slate-800 flex items-center gap-2">
              <mat-icon class="text-indigo-500">payments</mat-icon>
              Novo Lançamento
            </h3>
            <button (click)="isFormOpen.set(false)" class="text-slate-400 hover:text-slate-600">
              <mat-icon>close</mat-icon>
            </button>
          </div>
          
          <form [formGroup]="finForm" (ngSubmit)="adicionarLancamento()" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label for="tipoTransacao" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Tipo</label>
                <select id="tipoTransacao" formControlName="tipo" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
                  <option value="Receita">Receita</option>
                  <option value="Despesa">Despesa</option>
                </select>
              </div>
              <div class="md:col-span-2">
                <label for="descricaoTransacao" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Descrição</label>
                <input id="descricaoTransacao" type="text" formControlName="descricao" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
              </div>
              <div>
                <label for="valorTransacao" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Valor (R$)</label>
                <input id="valorTransacao" type="number" formControlName="valor" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
              </div>
            </div>
            
            <div class="flex justify-end gap-2 pt-4">
              <button type="button" (click)="isFormOpen.set(false)" class="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50">Cancelar</button>
              <button type="submit" [disabled]="finForm.invalid" class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50">
                Salvar
              </button>
            </div>
          </form>
        </div>
      }

      <div class="geo-grid flex-1 !p-0 !h-auto">
        <app-stat-card class="col-span-12 md:col-span-4"
          title="Saldo Atual"
          [value]="(engine.saldoTotal() | currency:'BRL') || '0'"
          icon="account_balance_wallet"
          colorClass="bg-emerald-100 text-emerald-600"
          valueClass="text-emerald-600"
          trend="Caixa consolidado"
          trendDirection="neutral">
        </app-stat-card>
      </div>
      
      <div class="card !p-0 overflow-hidden mt-6">
        <div class="p-5 border-b border-slate-100 flex justify-between items-center bg-white">
          <h3 class="font-bold text-slate-800">Transações Recentes</h3>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm bg-white">
            <thead class="text-xs text-slate-400 uppercase font-bold border-b bg-slate-50">
              <tr class="h-10">
                <th class="px-4">Data</th>
                <th>Descrição</th>
                <th>Tipo</th>
                <th>Valor</th>
                <th class="text-center px-4">Status</th>
              </tr>
            </thead>
            <tbody>
              @for (t of transacoes(); track t.id) {
                <tr class="border-b h-14 text-slate-600 hover:bg-slate-50">
                  <td class="px-4 text-slate-500">{{ t.data | date:'shortDate' }}</td>
                  <td class="font-medium text-slate-800">{{ t.descricao }}</td>
                  <td>
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"
                          [class.bg-emerald-100]="t.tipo === 'Receita'"
                          [class.text-emerald-700]="t.tipo === 'Receita'"
                          [class.bg-rose-100]="t.tipo === 'Despesa'"
                          [class.text-rose-700]="t.tipo === 'Despesa'">
                      {{ t.tipo }}
                    </span>
                  </td>
                  <td class="font-medium"
                      [class.text-emerald-600]="t.tipo === 'Receita'"
                      [class.text-rose-600]="t.tipo === 'Despesa'">
                    {{ t.tipo === 'Receita' ? '+' : '-' }} {{ t.valor | currency:'BRL' }}
                  </td>
                  <td class="text-center px-4">
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700">{{ t.status }}</span>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="5" class="text-center py-8 text-slate-400">Nenhuma transação financeira.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class FinanceiroComponent {
  engine = inject(FinanceiroEngine);
  notifications = inject(NotificationEngine);
  private fb = inject(FormBuilder);

  isFormOpen = signal(false);
  
  finForm = this.fb.group({
    tipo: ['Receita', Validators.required],
    descricao: ['', Validators.required],
    valor: [0, [Validators.required, Validators.min(0.01)]]
  });

  transacoes = computed(() => this.engine.transacoes());

  adicionarLancamento() {
    if (this.finForm.valid) {
      const val = this.finForm.value;
      const novaTransacao: Transacao = {
        id: crypto.randomUUID(),
        tipo: val.tipo as 'Receita' | 'Despesa',
        descricao: val.descricao || '',
        valor: val.valor || 0,
        data: new Date(),
        status: val.tipo === 'Receita' ? 'Recebido' : 'Pago'
      };
      
      this.engine.adicionarTransacao(novaTransacao);
      this.notifications.notify({
        title: 'Lançamento Adicionado',
        message: `Transação "${novaTransacao.descricao}" registrada com sucesso.`,
        type: 'Success'
      });
      this.finForm.reset({ tipo: 'Receita', valor: 0 });
      this.isFormOpen.set(false);
    }
  }
}
