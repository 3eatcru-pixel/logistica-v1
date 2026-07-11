import { Component, ChangeDetectionStrategy, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { FiscalEngine } from '../../engines/fiscal.engine';

@Component({
  selector: 'app-notas-fiscais',
  standalone: true,
  imports: [MatIconModule, CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col h-full space-y-6">
      <div class="px-2 flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-semibold text-slate-800 tracking-tight">Fiscal & CTe / MDFe</h2>
          <p class="text-sm text-slate-500 mt-1">Emissão e gestão de NF-e, CT-e, MDF-e e geração de CIOT.</p>
        </div>
        <div class="flex gap-3">
          <button class="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded font-medium text-sm hover:bg-slate-50 transition-colors flex items-center gap-2">
            <mat-icon class="text-sm">shield</mat-icon> Averbar Seguro
          </button>
          <button class="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded font-medium text-sm hover:bg-slate-50 transition-colors flex items-center gap-2">
            <mat-icon class="text-sm">receipt</mat-icon> Gerar CIOT
          </button>
          <button (click)="emitir()" class="bg-indigo-600 text-white px-4 py-2 rounded font-medium text-sm hover:bg-indigo-700 transition-colors flex items-center gap-2">
            <mat-icon class="text-sm">add</mat-icon> Emitir CT-e / MDF-e
          </button>
        </div>
      </div>

      <div class="geo-grid flex-1 !p-0 !h-auto">
        <!-- KPIs -->
        <div class="card col-span-12 md:col-span-4">
          <p class="metric-label">Faturamento (Mês)</p>
          <p class="metric-value">R$ 1.8M</p>
          <p class="text-xs text-green-600 font-medium">+12.5% vs mês anterior</p>
        </div>
        <div class="card col-span-12 md:col-span-4">
          <p class="metric-label flex items-center gap-1 text-slate-500"><span class="status-dot bg-indigo-500"></span> Documentos Emitidos</p>
          <p class="metric-value">{{ totalEmitidos() }}</p>
          <p class="text-xs text-slate-400 mt-1">Neste período</p>
        </div>
        <div class="card col-span-12 md:col-span-4">
          <p class="metric-label flex items-center gap-1 text-rose-600"><span class="status-dot bg-rose-500"></span> Rejeições (SEFAZ)</p>
          <p class="metric-value">{{ rejeitadas() }}</p>
          <p class="text-xs text-slate-400 mt-1">Ação requerida</p>
        </div>

        <div class="card col-span-12 lg:col-span-12 !p-0 overflow-hidden">
          <div class="p-5 border-b border-slate-100 flex justify-between items-center bg-white">
            <h3 class="font-bold text-slate-800">Últimas Emissões (Tempo Real)</h3>
            <div class="flex gap-2">
              <input type="text" placeholder="Buscar por chave de acesso, cliente..." class="border border-slate-200 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500 min-w-[300px]">
              <button class="bg-slate-100 text-slate-600 px-3 py-1.5 rounded hover:bg-slate-200 transition-colors">
                <mat-icon class="text-sm align-middle">filter_list</mat-icon>
              </button>
            </div>
          </div>
          <table class="w-full text-left text-sm bg-white">
            <thead class="text-xs text-slate-400 uppercase font-bold border-b bg-slate-50">
              <tr class="h-10">
                <th class="px-4">Documento</th>
                <th>Número</th>
                <th>Emissão</th>
                <th>Destinatário</th>
                <th class="text-right">Valor Total</th>
                <th class="text-center px-4">Status</th>
                <th class="text-right px-4">Ações</th>
              </tr>
            </thead>
            <tbody>
              @for (nota of engine.notas(); track nota.id) {
                <tr class="border-b h-12 text-slate-600 hover:bg-slate-50">
                  <td class="px-4"><span class="px-2 py-1 bg-indigo-50 text-indigo-700 rounded text-[10px] font-bold">{{ nota.type }}</span></td>
                  <td class="font-mono font-medium text-slate-900">{{ nota.number }}</td>
                  <td>{{ nota.date }}</td>
                  <td class="truncate max-w-[200px]">{{ nota.recipient }}</td>
                  <td class="text-right font-medium">{{ nota.value | currency:'BRL':'symbol':'1.2-2' }}</td>
                  <td class="text-center px-4">
                    @switch (nota.status) {
                      @case ('Autorizada') {
                        <span class="px-2 py-1 bg-green-100 text-green-700 rounded text-[10px] font-bold uppercase tracking-wider">Autorizada</span>
                      }
                      @case ('Processando') {
                        <span class="px-2 py-1 bg-amber-100 text-amber-700 rounded text-[10px] font-bold uppercase tracking-wider">Processando</span>
                      }
                      @case ('Rejeitada') {
                        <span class="px-2 py-1 bg-rose-100 text-rose-700 rounded text-[10px] font-bold uppercase tracking-wider">Rejeitada</span>
                      }
                      @case ('Cancelada') {
                        <span class="px-2 py-1 bg-slate-100 text-slate-600 rounded text-[10px] font-bold uppercase tracking-wider">Cancelada</span>
                      }
                    }
                  </td>
                  <td class="text-right px-4">
                    @if (nota.status === 'Autorizada') {
                      <button class="text-slate-400 hover:text-indigo-600 ml-2" title="Baixar DANFE"><mat-icon class="text-sm">picture_as_pdf</mat-icon></button>
                      <button class="text-slate-400 hover:text-indigo-600 ml-2" title="Baixar XML"><mat-icon class="text-sm">code</mat-icon></button>
                    } @else if (nota.status === 'Processando') {
                      <button class="text-slate-300 ml-2 cursor-not-allowed" title="Processando..."><mat-icon class="text-sm">picture_as_pdf</mat-icon></button>
                      <button class="text-slate-300 ml-2 cursor-not-allowed" title="Processando..."><mat-icon class="text-sm">code</mat-icon></button>
                    } @else if (nota.status === 'Rejeitada') {
                      <button class="text-rose-500 hover:text-rose-700 ml-2 font-medium text-xs">Corrigir</button>
                    } @else {
                      <button class="text-slate-400 hover:text-indigo-600 ml-2" title="Visualizar"><mat-icon class="text-sm">visibility</mat-icon></button>
                    }
                  </td>
                </tr>
              }
            </tbody>
          </table>
          <div class="p-3 bg-slate-50 border-t border-slate-100 text-center mt-auto">
            <button class="text-xs font-bold text-slate-500 hover:text-slate-800 uppercase tracking-wider">Carregar mais documentos</button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class NotasFiscaisComponent {
  engine = inject(FiscalEngine);

  totalEmitidos = computed(() => this.engine.notas().length);
  rejeitadas = computed(() => this.engine.notas().filter(n => n.status === 'Rejeitada').length);

  emitir() {
    this.engine.emitirNota({
      type: 'NF-e',
      date: 'Agora',
      recipient: 'Novo Cliente Exemplo',
      value: Math.random() * 10000 + 500
    });
  }
}
