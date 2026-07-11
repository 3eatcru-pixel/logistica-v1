import { Component, ChangeDetectionStrategy, inject, computed } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { InventoryEngine } from '../../engines/inventory.engine';

@Component({
  selector: 'app-estoque',
  standalone: true,
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col h-full space-y-6">
      <div class="px-2 flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-semibold text-slate-800 tracking-tight">Estoque Pro (WMS)</h2>
          <p class="text-sm text-slate-500 mt-1">Gestão de inventário, picking, packing e movimentações.</p>
        </div>
        <div class="flex gap-3">
          <button class="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded font-medium text-sm hover:bg-slate-50 transition-colors flex items-center gap-2">
            <mat-icon class="text-sm">input</mat-icon> Recebimento
          </button>
          <button class="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded font-medium text-sm hover:bg-slate-50 transition-colors flex items-center gap-2">
            <mat-icon class="text-sm">output</mat-icon> Expedição
          </button>
          <button class="bg-indigo-600 text-white px-4 py-2 rounded font-medium text-sm hover:bg-indigo-700 transition-colors flex items-center gap-2">
            <mat-icon class="text-sm">add</mat-icon> Novo Item
          </button>
        </div>
      </div>

      <div class="geo-grid flex-1 !p-0 !h-auto">
        <!-- KPIs -->
        <div class="card col-span-12 md:col-span-4">
          <p class="metric-label">Valor em Estoque</p>
          <p class="metric-value">R$ 4.2M</p>
          <p class="text-xs text-green-600 font-medium">+2.4% vs mês anterior</p>
        </div>
        <div class="card col-span-12 md:col-span-4">
          <p class="metric-label flex items-center gap-1 text-slate-500"><span class="status-dot bg-indigo-500"></span> Itens Ativos no Sistema</p>
          <p class="metric-value">{{ totalItens() }}</p>
          <div class="w-full bg-slate-100 h-1.5 rounded-full mt-2">
            <div class="bg-indigo-500 h-1.5 rounded-full w-[78%]"></div>
          </div>
        </div>
        <div class="card col-span-12 md:col-span-4">
          <p class="metric-label flex items-center gap-1 text-amber-600"><span class="status-dot bg-amber-500"></span> Alertas de Reposição</p>
          <p class="metric-value">{{ emBaixa() }}</p>
          <p class="text-xs text-slate-400">Itens abaixo do estoque mínimo</p>
        </div>

        <!-- Tabela de Inventário -->
        <div class="card col-span-12 !p-0 overflow-hidden">
          <div class="p-5 border-b border-slate-100 flex justify-between items-center bg-white">
            <h3 class="font-bold text-slate-800">Posição de Estoque (Tempo Real)</h3>
            <div class="flex gap-2">
              <input type="text" placeholder="Buscar SKU ou Produto..." class="border border-slate-200 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500 min-w-[250px]">
              <button class="bg-slate-100 text-slate-600 px-3 py-1.5 rounded hover:bg-slate-200 transition-colors">
                <mat-icon class="text-sm align-middle">filter_list</mat-icon>
              </button>
            </div>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm bg-white">
              <thead class="text-xs text-slate-400 uppercase font-bold border-b bg-slate-50">
                <tr class="h-10">
                  <th class="px-4">SKU</th>
                  <th>Produto</th>
                  <th>Categoria</th>
                  <th>Localização</th>
                  <th class="text-right">Qtd</th>
                  <th class="text-center px-4">Status</th>
                </tr>
              </thead>
              <tbody>
                @for (item of engine.items(); track item.id) {
                  <tr class="border-b h-12 text-slate-600 hover:bg-slate-50">
                    <td class="px-4 font-mono font-medium text-slate-900">{{ item.sku }}</td>
                    <td class="font-medium">{{ item.name }}</td>
                    <td>{{ item.category }}</td>
                    <td class="font-mono text-xs text-slate-500">{{ item.location }}</td>
                    <td class="text-right font-medium" [class.text-amber-600]="item.status === 'Baixo'" [class.text-rose-600]="item.status === 'Falta'">{{ item.quantity }}</td>
                    <td class="text-center px-4">
                      @switch (item.status) {
                        @case ('Normal') {
                          <span class="px-2 py-1 bg-green-100 text-green-700 rounded text-[10px] font-bold uppercase tracking-wider">Normal</span>
                        }
                        @case ('Baixo') {
                          <span class="px-2 py-1 bg-amber-100 text-amber-700 rounded text-[10px] font-bold uppercase tracking-wider">Baixo</span>
                        }
                        @case ('Falta') {
                          <span class="px-2 py-1 bg-rose-100 text-rose-700 rounded text-[10px] font-bold uppercase tracking-wider">Falta</span>
                        }
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <div class="p-3 bg-slate-50 border-t border-slate-100 text-center mt-auto">
            <button class="text-xs font-bold text-slate-500 hover:text-slate-800 uppercase tracking-wider">Ver Inventário Completo</button>
          </div>
        </div>
        <!-- Tabela de Solicitações de Material -->
        <div class="card col-span-12 !p-0 overflow-hidden mt-4">
          <div class="p-5 border-b border-slate-100 flex justify-between items-center bg-white">
            <h3 class="font-bold text-slate-800">Solicitações de Material / Ordens de Saída</h3>
            <button class="text-xs font-bold text-indigo-600 hover:text-indigo-800 uppercase tracking-wider">Ver Todas</button>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm bg-white whitespace-nowrap">
              <thead class="text-xs text-slate-400 uppercase font-bold border-b bg-slate-50">
                <tr class="h-10">
                  <th class="px-4">Requisitante</th>
                  <th>Cód.</th>
                  <th>Descrição</th>
                  <th>Quantidade</th>
                  <th>Origem</th>
                  <th>Destino</th>
                  <th>Data Entrega</th>
                  <th class="px-4">Obs</th>
                </tr>
              </thead>
              <tbody>
                @for (req of engine.materialRequests(); track req.id) {
                  <tr class="border-b h-12 text-slate-600 hover:bg-slate-50">
                    <td class="px-4 font-medium text-slate-900">{{ req.requisitante }}</td>
                    <td class="font-mono text-xs">{{ req.codigo }}</td>
                    <td class="font-medium text-xs">{{ req.descricao }}</td>
                    <td class="font-bold text-slate-800">{{ req.quantidade }}</td>
                    <td>{{ req.origem }}</td>
                    <td>{{ req.destino }}</td>
                    <td class="font-medium">{{ req.dataEntrega }}</td>
                    <td class="px-4 text-xs text-slate-500 max-w-[200px] truncate" [title]="req.obs">{{ req.obs }}</td>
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
export class EstoqueComponent {
  engine = inject(InventoryEngine);

  totalItens = computed(() => this.engine.items().length);
  emBaixa = computed(() => this.engine.items().filter(i => i.status === 'Baixo' || i.status === 'Falta').length);
}
