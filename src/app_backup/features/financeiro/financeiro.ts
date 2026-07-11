import { Component, ChangeDetectionStrategy, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { FinanceiroEngine } from '../../engines/financeiro.engine';

@Component({
  selector: 'app-financeiro',
  standalone: true,
  imports: [MatIconModule, CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col h-full space-y-6">
      <div class="px-2 flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-semibold text-slate-800 tracking-tight">Financeiro & Faturamento</h2>
          <p class="text-sm text-slate-500 mt-1">Contas a pagar, receber, fluxo de caixa e faturamento de fretes.</p>
        </div>
        <div class="flex gap-3">
          <button class="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded font-medium text-sm hover:bg-slate-50 transition-colors flex items-center gap-2">
            <mat-icon class="text-sm">money_off</mat-icon> Lançar Despesa
          </button>
          <button (click)="faturar()" class="bg-indigo-600 text-white px-4 py-2 rounded font-medium text-sm hover:bg-indigo-700 transition-colors flex items-center gap-2">
            <mat-icon class="text-sm">request_quote</mat-icon> Faturar CT-e
          </button>
        </div>
      </div>

      <div class="geo-grid flex-1 !p-0 !h-auto">
        <div class="card col-span-12 md:col-span-4">
          <p class="metric-label flex items-center gap-1 text-slate-500"><span class="status-dot bg-indigo-500"></span> Receitas Previstas</p>
          <p class="metric-value">{{ receitasPrevistas() | currency:'BRL':'symbol':'1.2-2' }}</p>
          <p class="text-xs text-slate-400 mt-1">Para os próximos 30 dias</p>
        </div>
        <div class="card col-span-12 md:col-span-4">
          <p class="metric-label flex items-center gap-1 text-rose-600"><span class="status-dot bg-rose-500"></span> Despesas Previstas</p>
          <p class="metric-value">{{ despesasPrevistas() | currency:'BRL':'symbol':'1.2-2' }}</p>
          <p class="text-xs text-slate-400 mt-1">Para os próximos 30 dias</p>
        </div>
        <div class="card col-span-12 md:col-span-4">
          <p class="metric-label flex items-center gap-1 text-green-600"><span class="status-dot bg-green-500"></span> Saldo Projetado</p>
          <p class="metric-value" [class.text-green-700]="saldoProjetado() >= 0" [class.text-rose-600]="saldoProjetado() < 0">{{ saldoProjetado() | currency:'BRL':'symbol':'1.2-2' }}</p>
          <p class="text-xs text-slate-400 mt-1">Fluxo de caixa projetado</p>
        </div>

        <div class="card col-span-12 !p-0 overflow-hidden">
          <div class="p-5 border-b border-slate-100 flex justify-between items-center bg-white">
            <h3 class="font-bold text-slate-800">Títulos a Receber/Pagar (Próximos 7 dias)</h3>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm bg-white">
              <thead class="text-xs text-slate-400 uppercase font-bold border-b bg-slate-50">
                <tr class="h-10">
                  <th class="px-4">Documento</th>
                  <th>Cliente / Fornecedor</th>
                  <th>Vencimento</th>
                  <th>Tipo</th>
                  <th class="text-right">Valor</th>
                  <th class="text-center px-4">Status</th>
                  <th class="text-right px-4">Ação</th>
                </tr>
              </thead>
              <tbody>
                @for (titulo of engine.titulos(); track titulo.id) {
                  <tr class="border-b h-12 text-slate-600 hover:bg-slate-50">
                    <td class="px-4 font-mono font-medium text-slate-900">{{ titulo.documento }}</td>
                    <td class="font-medium">{{ titulo.cliente }}</td>
                    <td>{{ titulo.vencimento }}</td>
                    <td>
                      <span class="px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider"
                        [class.bg-green-100]="titulo.tipo === 'Receita'"
                        [class.text-green-700]="titulo.tipo === 'Receita'"
                        [class.bg-rose-100]="titulo.tipo === 'Despesa'"
                        [class.text-rose-700]="titulo.tipo === 'Despesa'">
                        {{ titulo.tipo }}
                      </span>
                    </td>
                    <td class="text-right font-medium">{{ titulo.valor | currency:'BRL':'symbol':'1.2-2' }}</td>
                    <td class="text-center px-4">
                      @switch (titulo.status) {
                        @case ('A Vencer') {
                          <span class="px-2 py-1 bg-amber-100 text-amber-700 rounded text-[10px] font-bold uppercase tracking-wider">A Vencer</span>
                        }
                        @case ('Vencido') {
                          <span class="px-2 py-1 bg-rose-100 text-rose-700 rounded text-[10px] font-bold uppercase tracking-wider">Vencido</span>
                        }
                        @case ('Pago') {
                          <span class="px-2 py-1 bg-green-100 text-green-700 rounded text-[10px] font-bold uppercase tracking-wider">Pago</span>
                        }
                      }
                    </td>
                    <td class="text-right px-4">
                      @if (titulo.status !== 'Pago') {
                        <button (click)="pagar(titulo.id)" class="text-xs font-medium text-indigo-600 hover:text-indigo-800 uppercase tracking-wider">Marcar Pago</button>
                      } @else {
                        <span class="text-xs text-slate-400"><mat-icon class="text-sm align-middle">check_circle</mat-icon></span>
                      }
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
export class FinanceiroComponent {
  engine = inject(FinanceiroEngine);

  receitasPrevistas = computed(() => this.engine.titulos().filter(t => t.tipo === 'Receita' && t.status !== 'Pago').reduce((sum, t) => sum + t.valor, 0));
  despesasPrevistas = computed(() => this.engine.titulos().filter(t => t.tipo === 'Despesa' && t.status !== 'Pago').reduce((sum, t) => sum + t.valor, 0));
  saldoProjetado = computed(() => this.receitasPrevistas() - this.despesasPrevistas());

  faturar() {
    this.engine.faturar({
      cliente: 'Novo Cliente Exemplo',
      vencimento: '20/10/2026',
      valor: Math.random() * 5000 + 500,
      status: 'A Vencer',
      tipo: 'Receita'
    });
  }

  pagar(id: string) {
    this.engine.registrarPagamento(id);
  }
}
