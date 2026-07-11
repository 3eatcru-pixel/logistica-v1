import { Component, ChangeDetectionStrategy, inject, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { InventoryEngine, InventoryItem, MaterialRequest } from '../../engines/inventory.engine';
import { NotificationEngine } from '../../engines/notification.engine';
import { PageHeaderComponent, StatCardComponent } from '../../shared/components';

@Component({
  selector: 'app-estoque',
  standalone: true,
  imports: [MatIconModule, CommonModule, ReactiveFormsModule, FormsModule, PageHeaderComponent, StatCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col h-full space-y-6">
      <app-page-header title="Controle de Estoque (WMS)" subtitle="Gestão física diária, saldos de produtos e solicitações de material.">
        <div class="flex flex-wrap gap-2">
          <button (click)="triggerAction('Processo de recebimento de cargas iniciado')" [disabled]="isInventoryAuditOpen()" class="bg-white border border-slate-200 text-slate-700 px-3 py-2 rounded-lg font-medium text-xs hover:bg-slate-50 disabled:opacity-50 transition-colors flex items-center gap-1.5 shadow-sm">
            <mat-icon class="text-xs">input</mat-icon> Recebimento
          </button>
          <button (click)="triggerAction('Guia de expedição de mercadorias aberta')" [disabled]="isInventoryAuditOpen()" class="bg-white border border-slate-200 text-slate-700 px-3 py-2 rounded-lg font-medium text-xs hover:bg-slate-50 disabled:opacity-50 transition-colors flex items-center gap-1.5 shadow-sm">
            <mat-icon class="text-xs">output</mat-icon> Expedição
          </button>
          <button (click)="startInventoryAudit()" [disabled]="isInventoryAuditOpen()" class="bg-amber-50 border border-amber-200 text-amber-800 px-3 py-2 rounded-lg font-bold text-xs hover:bg-amber-100 disabled:opacity-50 disabled:bg-slate-50 disabled:text-slate-400 transition-colors flex items-center gap-1.5 shadow-sm" id="btn-realizar-inventario">
            <mat-icon class="text-xs">assignment_turned_in</mat-icon> Realizar Inventário
          </button>
          <button (click)="isFormOpen.set(!isFormOpen())" [disabled]="isInventoryAuditOpen()" class="bg-indigo-600 text-white px-3 py-2 rounded-lg font-medium text-xs hover:bg-indigo-700 disabled:opacity-50 transition-colors flex items-center gap-1.5 shadow-sm">
            <mat-icon class="text-xs">{{ isFormOpen() ? 'close' : 'add' }}</mat-icon> 
            {{ isFormOpen() ? 'Fechar Form' : 'Novo Item' }}
          </button>
        </div>
      </app-page-header>

      <!-- Tabs -->
      <div class="flex space-x-1 border-b border-slate-200 px-2">
        <button (click)="activeTab.set('estoque')" 
                [class.text-indigo-600]="activeTab() === 'estoque'" [class.border-indigo-600]="activeTab() === 'estoque'"
                [class.text-slate-500]="activeTab() !== 'estoque'" [class.border-transparent]="activeTab() !== 'estoque'"
                class="px-4 py-2 border-b-2 font-medium text-sm transition-colors hover:text-indigo-600 flex items-center gap-2">
          <mat-icon class="text-sm">inventory</mat-icon> Posição de Estoque
        </button>
        <button (click)="activeTab.set('solicitacoes')" 
                [class.text-indigo-600]="activeTab() === 'solicitacoes'" [class.border-indigo-600]="activeTab() === 'solicitacoes'"
                [class.text-slate-500]="activeTab() !== 'solicitacoes'" [class.border-transparent]="activeTab() !== 'solicitacoes'"
                class="px-4 py-2 border-b-2 font-medium text-sm transition-colors hover:text-indigo-600 flex items-center gap-2">
          <mat-icon class="text-sm">assignment</mat-icon> Solicitações de Material
        </button>
      </div>

      @if (activeTab() === 'solicitacoes') {
        <!-- Solicitações de Material View -->
        <div class="flex-1 animate-fadeIn flex flex-col space-y-4">
          <div class="card p-0 overflow-hidden bg-white">
            <div class="p-5 border-b border-slate-200 bg-white flex justify-between items-center">
              <h3 class="text-lg font-medium text-slate-800 uppercase tracking-wide">SOLICITAÇÃO DE MATERIAL PARA O DIA 13/07</h3>
              <button class="bg-indigo-600 text-white px-3 py-1.5 rounded text-xs font-bold hover:bg-indigo-700 flex items-center gap-1">
                <mat-icon class="text-sm">add</mat-icon> Nova Solicitação
              </button>
            </div>
            
            <div class="overflow-x-auto p-4">
              <table class="w-full text-center text-xs font-bold border-collapse border border-slate-300">
                <thead class="bg-[#0070C0] text-white">
                  <tr>
                    <th class="border border-slate-300 p-2 uppercase">REQUISITANTE</th>
                    <th class="border border-slate-300 p-2 uppercase">CÓD.</th>
                    <th class="border border-slate-300 p-2 uppercase">DESCRIÇÃO</th>
                    <th class="border border-slate-300 p-2 uppercase">QUANTIDADE</th>
                    <th class="border border-slate-300 p-2 uppercase">ORIGEM</th>
                    <th class="border border-slate-300 p-2 uppercase">DESTINO</th>
                    <th class="border border-slate-300 p-2 uppercase">DATA ENTREGA</th>
                    <th class="border border-slate-300 p-2 uppercase">OBS</th>
                    <th class="border border-slate-300 p-2 uppercase">AÇÃO</th>
                  </tr>
                </thead>
                <tbody class="text-black bg-white">
                  @for (req of engine.materialRequests(); track req.id) {
                    <tr>
                      <td class="border border-slate-300 p-2">
                        <input class="w-full bg-transparent border-none outline-none text-center" [(ngModel)]="req.requisitante">
                      </td>
                      <td class="border border-slate-300 p-2 font-mono">
                        <input class="w-full bg-transparent border-none outline-none text-center font-mono" [(ngModel)]="req.codigo">
                      </td>
                      <td class="border border-slate-300 p-2 text-left">
                        <input class="w-full bg-transparent border-none outline-none text-left" [(ngModel)]="req.descricao">
                      </td>
                      <td class="border border-slate-300 p-2">
                        <input class="w-full bg-transparent border-none outline-none text-center" [(ngModel)]="req.quantidade">
                      </td>
                      <td class="border border-slate-300 p-2">
                        <input class="w-full bg-transparent border-none outline-none text-center" [(ngModel)]="req.origem">
                      </td>
                      <td class="border border-slate-300 p-2">
                        <input class="w-full bg-transparent border-none outline-none text-center" [(ngModel)]="req.destino">
                      </td>
                      <td class="border border-slate-300 p-2">
                        <input class="w-full bg-transparent border-none outline-none text-center" [(ngModel)]="req.dataEntrega">
                      </td>
                      <td class="border border-slate-300 p-2 text-[10px]">
                        <input class="w-full bg-transparent border-none outline-none text-center" [(ngModel)]="req.obs">
                      </td>
                      <td class="border border-slate-300 p-2">
                        <button class="text-xs text-indigo-600 hover:text-indigo-800" (click)="saveRequest(req)">Salvar</button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
              
              <div class="mt-4">
                <span class="bg-yellow-300 text-black font-bold text-xs p-1 inline-block border border-yellow-400">
                  OBS: Se atentar nas tampas dessas caixas que deverão ser enviadas juntos, 300000066949 (4 paletes de tampa) e 300000066955 (4 paletes de tampa).
                </span>
              </div>
            </div>
          </div>
        </div>
      } @else {
        <!-- Add Inventory Item Form -->
      @if (isFormOpen()) {
        <div class="card p-6 bg-white border border-slate-200 rounded-xl shadow-md max-w-3xl animate-fadeIn">
          <h3 class="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <mat-icon class="text-indigo-600">inventory_2</mat-icon> Cadastrar Novo Item no Estoque
          </h3>
          <form [formGroup]="itemForm" (ngSubmit)="salvarItem()" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label for="inv-sku" class="block text-sm font-medium text-slate-700 mb-1">SKU / Código</label>
                <input id="inv-sku" type="text" formControlName="sku" placeholder="Ex: SKU-4591" 
                       class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm uppercase font-mono focus:outline-none focus:border-indigo-500">
                @if (itemForm.get('sku')?.touched && itemForm.get('sku')?.invalid) {
                  <p class="text-xs text-rose-500 mt-1">SKU é obrigatório.</p>
                }
              </div>
              <div class="md:col-span-2">
                <label for="inv-name" class="block text-sm font-medium text-slate-700 mb-1">Nome do Produto</label>
                <input id="inv-name" type="text" formControlName="name" placeholder="Ex: Correia de Transmissão V-Belt" 
                       class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
                @if (itemForm.get('name')?.touched && itemForm.get('name')?.invalid) {
                  <p class="text-xs text-rose-500 mt-1">Nome do produto é obrigatório.</p>
                }
              </div>
              <div>
                <label for="inv-category" class="block text-sm font-medium text-slate-700 mb-1">Categoria</label>
                <input id="inv-category" type="text" formControlName="category" placeholder="Ex: Autopeças" 
                       class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
              </div>
              <div>
                <label for="inv-location" class="block text-sm font-medium text-slate-700 mb-1">Endereço (Rua-Prat-Nív)</label>
                <input id="inv-location" type="text" formControlName="location" placeholder="Ex: A04-P10-N03" 
                       class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-indigo-500">
                @if (itemForm.get('location')?.touched && itemForm.get('location')?.invalid) {
                  <p class="text-xs text-rose-500 mt-1">Localização é obrigatória.</p>
                }
              </div>
              <div>
                <label for="inv-quantity" class="block text-sm font-medium text-slate-700 mb-1">Qtd em Estoque</label>
                <input id="inv-quantity" type="number" formControlName="quantity" placeholder="Ex: 100" 
                       class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
                @if (itemForm.get('quantity')?.touched && itemForm.get('quantity')?.invalid) {
                  <p class="text-xs text-rose-500 mt-1">Mínimo 0.</p>
                }
              </div>
              <div>
                <label for="inv-minQuantity" class="block text-sm font-medium text-slate-700 mb-1">Qtd Mínima (Alerta)</label>
                <input id="inv-minQuantity" type="number" formControlName="minQuantity" placeholder="Ex: 10" 
                       class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
                @if (itemForm.get('minQuantity')?.touched && itemForm.get('minQuantity')?.invalid) {
                  <p class="text-xs text-rose-500 mt-1">Mínimo 0.</p>
                }
              </div>
            </div>

            <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" (click)="isFormOpen.set(false)" class="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50">
                Cancelar
              </button>
              <button type="submit" [disabled]="itemForm.invalid" class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50">
                Cadastrar Item
              </button>
            </div>
          </form>
        </div>
      }

      @if (isInventoryAuditOpen()) {
        <!-- Cyclic Physical Inventory Audit View -->
        <div class="card p-6 bg-white border border-slate-200 rounded-xl shadow-md animate-fadeIn" id="cyclic-inventory-panel">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-100 mb-6">
            <div class="flex items-center gap-3">
              <div class="p-2.5 bg-amber-50 text-amber-700 rounded-xl">
                <mat-icon class="text-xl shrink-0">assignment_turned_in</mat-icon>
              </div>
              <div>
                <h3 class="text-lg font-bold text-slate-800">Inventário Físico Cíclico</h3>
                <p class="text-xs text-slate-500 mt-0.5">Auditoria de conformidade: faça a contagem nas prateleiras e registre as quantidades reais abaixo.</p>
              </div>
            </div>
            <div class="flex gap-2">
              <button type="button" (click)="cancelInventoryAudit()" class="px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors bg-white border border-slate-200 flex items-center gap-1">
                <mat-icon class="text-xs !w-3.5 !h-3.5">close</mat-icon> Cancelar
              </button>
              <button type="button" (click)="processReconciliation()" class="px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-colors flex items-center gap-1">
                <mat-icon class="text-xs !w-3.5 !h-3.5 leading-none">check_circle</mat-icon> Finalizar & Conciliar
              </button>
            </div>
          </div>

          <!-- Explanatory helper -->
          <div class="bg-amber-50 border border-amber-100/60 rounded-xl p-4 mb-6 flex items-start gap-2 text-amber-800">
            <mat-icon class="text-sm shrink-0 mt-0.5">info</mat-icon>
            <p class="text-xs leading-relaxed">
              <strong>Estoque vs. Inventário:</strong> O <em>Estoque</em> registra os saldos sistêmicos diários em tempo real. O <em>Inventário</em> é o ato periódico de contagem física para auditar e corrigir as divergências operacionais (sobras e perdas).
            </p>
          </div>

          <!-- Audit Table -->
          <div class="overflow-x-auto rounded-xl border border-slate-100">
            <table class="w-full text-left text-sm bg-white">
              <thead class="text-xs text-slate-400 uppercase font-bold border-b bg-slate-50">
                <tr class="h-11">
                  <th class="px-4">SKU</th>
                  <th>Produto</th>
                  <th>Localização</th>
                  <th class="text-right pr-6">Saldo Registrado (Sistema)</th>
                  <th class="text-center">Quantidade Contada (Real)</th>
                  <th class="text-center px-4">Divergência</th>
                </tr>
              </thead>
              <tbody>
                @for (item of engine.items(); track item.id) {
                  <tr class="border-b h-14 text-slate-600 hover:bg-slate-50">
                    <td class="px-4 font-mono font-bold text-slate-900">{{ item.sku }}</td>
                    <td class="font-semibold text-slate-700">{{ item.name }}</td>
                    <td class="font-mono text-xs text-slate-500">{{ item.location }}</td>
                    <td class="text-right font-medium pr-6 text-slate-500 font-mono">
                      {{ item.quantity }}
                    </td>
                    <td class="text-center">
                      <div class="flex items-center justify-center gap-1.5">
                        <button type="button" (click)="adjustAuditCount(item.id, -1)" class="w-7 h-7 flex items-center justify-center rounded border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors select-none font-bold text-slate-600">
                          -
                        </button>
                        <input type="number" [value]="auditCounts()[item.id] || 0" (input)="setAuditCount(item.id, +$any($event.target).value)"
                               class="w-16 text-center border border-slate-200 rounded py-1 px-1.5 font-mono text-xs font-bold text-slate-800 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500">
                        <button type="button" (click)="adjustAuditCount(item.id, 1)" class="w-7 h-7 flex items-center justify-center rounded border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors select-none font-bold text-slate-600">
                          +
                        </button>
                      </div>
                    </td>
                    <td class="text-center px-4 font-bold">
                      @let diff = getDivergence(item);
                      @if (diff === 0) {
                        <span class="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-100/40 px-2.5 py-1 rounded-full text-[10px] uppercase font-bold tracking-wider">
                          <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Sem Desvio
                        </span>
                      } @else if (diff > 0) {
                        <span class="inline-flex items-center gap-1 text-indigo-700 bg-indigo-50 border border-indigo-100/40 px-2.5 py-1 rounded-full text-[10px] uppercase font-bold tracking-wider font-mono">
                          Sobra (+{{ diff }})
                        </span>
                      } @else {
                        <span class="inline-flex items-center gap-1 text-rose-700 bg-rose-50 border border-rose-100/40 px-2.5 py-1 rounded-full text-[10px] uppercase font-bold tracking-wider font-mono">
                          Falta ({{ diff }})
                        </span>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      } @else {
        <!-- Normal physical inventory control dashboard -->
        <div class="geo-grid flex-1 !p-0 !h-auto">
          <!-- KPIs -->
          <app-stat-card class="col-span-12 md:col-span-4"
            title="Valor em Estoque (Projetado)"
            value="R$ 4.2M"
            icon="payments"
            colorClass="bg-slate-100 text-slate-600"
            trend="+2.4% vs mês anterior"
            trendDirection="up">
          </app-stat-card>

          <app-stat-card class="col-span-12 md:col-span-4"
            title="Itens Ativos no Sistema"
            [value]="totalItens()"
            icon="inventory"
            colorClass="bg-indigo-100 text-indigo-600">
            <div class="w-full bg-slate-100 h-1.5 rounded-full mt-3">
              <div class="bg-indigo-500 h-1.5 rounded-full transition-all duration-500" [style.width.%]="itemRate()"></div>
            </div>
          </app-stat-card>

          <app-stat-card class="col-span-12 md:col-span-4"
            title="Alertas de Reposição"
            [value]="emBaixa()"
            icon="warning"
            colorClass="bg-amber-100 text-amber-600"
            valueClass="text-amber-600"
            trend="Itens abaixo do estoque mínimo"
            trendDirection="neutral">
          </app-stat-card>

          <!-- Tabela de Inventário -->
          <div class="card col-span-12 !p-0 overflow-hidden">
            <div class="p-5 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white">
              <h3 class="font-bold text-slate-800">Posição de Estoque (Tempo Real)</h3>
              <div class="flex w-full md:w-auto gap-2">
                <div class="relative w-full md:w-[320px]">
                  <span class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                    <mat-icon class="text-sm">search</mat-icon>
                  </span>
                  <input type="text" [value]="searchQuery()" (input)="searchQuery.set($any($event.target).value)"
                         placeholder="Buscar SKU, Produto ou Categoria..." 
                         class="w-full border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500">
                </div>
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
                    <th class="text-right pr-6">Qtd Atual</th>
                    <th class="text-center">Ajuste de Saldo</th>
                    <th class="text-center px-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  @for (item of filteredItems(); track item.id) {
                    <tr class="border-b h-14 text-slate-600 hover:bg-slate-50">
                      <td class="px-4 font-mono font-medium text-slate-900">{{ item.sku }}</td>
                      <td class="font-medium">{{ item.name }}</td>
                      <td>{{ item.category }}</td>
                      <td class="font-mono text-xs text-slate-500">{{ item.location }}</td>
                      <td class="text-right font-medium pr-6" [class.text-amber-600]="item.status === 'Baixo'" [class.text-rose-600]="item.status === 'Falta'">
                        {{ item.quantity }}
                      </td>
                      <td class="text-center">
                        <div class="flex items-center justify-center gap-2">
                          <button (click)="adjustStock(item, -1)" class="w-7 h-7 flex items-center justify-center rounded border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors">
                            <mat-icon class="text-sm">remove</mat-icon>
                          </button>
                          <button (click)="adjustStock(item, 1)" class="w-7 h-7 flex items-center justify-center rounded border border-slate-200 bg-slate-50 hover:bg-slate-100 transition-colors">
                            <mat-icon class="text-sm">add</mat-icon>
                          </button>
                          <button (click)="promptSetStock(item)" class="text-xs text-indigo-600 hover:underline font-medium ml-1">Definir</button>
                        </div>
                      </td>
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
                  } @empty {
                    <tr>
                      <td colspan="7" class="text-center py-8 text-slate-400">Nenhum item encontrado no estoque para os critérios digitados.</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      }
      
      <!-- Custom Stock Adjustment Dialog Overlay -->
      @if (activeAdjustmentItem(); as item) {
        <div class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div class="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-sm w-full overflow-hidden animate-zoomIn flex flex-col p-6">
            <h3 class="text-lg font-bold text-slate-800 mb-2 flex items-center gap-2">
              <mat-icon class="text-indigo-600">inventory_2</mat-icon> Ajustar Saldo Físico
            </h3>
            <p class="text-xs text-slate-500 mb-4 font-medium">{{ item.name }} ({{ item.sku }})</p>
            
            <div class="mb-5">
              <label for="adj-qty" class="block text-xs font-semibold text-slate-600 mb-2">Informe a nova quantidade física em estoque:</label>
              <div class="flex items-center gap-2">
                <button type="button" (click)="adjustmentValue.set(Math.max(0, adjustmentValue() - 1))" class="w-10 h-10 flex items-center justify-center rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 font-bold text-lg select-none">
                  -
                </button>
                <input id="adj-qty" type="number" [value]="adjustmentValue()" (input)="adjustmentValue.set(+$any($event.target).value || 0)"
                       class="flex-1 text-center border border-slate-200 rounded-lg px-3 py-2 text-base font-bold font-mono focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500">
                <button type="button" (click)="adjustmentValue.set(adjustmentValue() + 1)" class="w-10 h-10 flex items-center justify-center rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 font-bold text-lg select-none">
                  +
                </button>
              </div>
            </div>

            <div class="flex justify-end gap-2 shrink-0">
              <button type="button" (click)="activeAdjustmentItem.set(null)" class="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                Cancelar
              </button>
              <button type="button" (click)="saveCustomAdjustment(item)" class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">
                Salvar Saldo
              </button>
            </div>
          </div>
        </div>
      }
      }
    </div>
  `
})
export class EstoqueComponent {
  protected readonly Math = Math;
  engine = inject(InventoryEngine);
  notifications = inject(NotificationEngine);
  private fb = inject(FormBuilder);

  activeTab = signal<'estoque' | 'solicitacoes'>('solicitacoes');
  isFormOpen = signal(false);
  isInventoryAuditOpen = signal(false);
  auditCounts = signal<Record<string, number>>({});
  searchQuery = signal('');
  activeAdjustmentItem = signal<InventoryItem | null>(null);
  adjustmentValue = signal<number>(0);

  startInventoryAudit() {
    // Pre-populate count inputs with current system balances
    const counts: Record<string, number> = {};
    for (const item of this.engine.items()) {
      counts[item.id] = item.quantity;
    }
    this.auditCounts.set(counts);
    this.isInventoryAuditOpen.set(true);
    
    this.notifications.notify({
      title: 'Inventário Cíclico Iniciado',
      message: 'Iniciou a contagem física. Ajuste os saldos conforme o estoque real nas prateleiras.',
      type: 'Success'
    });
  }

  cancelInventoryAudit() {
    this.isInventoryAuditOpen.set(false);
    this.auditCounts.set({});
    this.notifications.notify({
      title: 'Inventário Cancelado',
      message: 'A auditoria física foi cancelada e os dados não foram salvos.',
      type: 'Warning'
    });
  }

  adjustAuditCount(itemId: string, delta: number) {
    this.auditCounts.update(current => {
      const val = current[itemId] ?? 0;
      return {
        ...current,
        [itemId]: Math.max(0, val + delta)
      }
    });
  }

  setAuditCount(itemId: string, val: number) {
    const safeVal = Math.max(0, isNaN(val) ? 0 : val);
    this.auditCounts.update(current => ({
      ...current,
      [itemId]: safeVal
    }));
  }

  getDivergence(item: InventoryItem): number {
    const counted = this.auditCounts()[item.id] ?? 0;
    return counted - item.quantity;
  }

  processReconciliation() {
    const items = this.engine.items();
    const updates: { id: string; quantity: number }[] = [];
    let discrepanciesCount = 0;
    let totalItemsAudited = 0;

    for (const item of items) {
      const counted = this.auditCounts()[item.id];
      if (counted !== undefined) {
        totalItemsAudited++;
        if (counted !== item.quantity) {
          discrepanciesCount++;
        }
        updates.push({ id: item.id, quantity: counted });
      }
    }

    if (updates.length > 0) {
      // Execute bulk reconciliation in our WMS inventory engine
      this.engine.reconcileInventory(updates);

      if (discrepanciesCount > 0) {
        this.notifications.notify({
          title: 'Inventário Conciliado com Divergências',
          message: `Inventário concluído. Dos ${totalItemsAudited} itens auditados, ${discrepanciesCount} divergências físicas foram corrigidas no sistema.`,
          type: 'Warning'
        });
      } else {
        this.notifications.notify({
          title: 'Inventário Conciliado com Sucesso',
          message: `Excelente! Todos os ${totalItemsAudited} itens auditados estavam em perfeita conformidade física com o sistema.`,
          type: 'Success'
        });
      }
    }

    this.isInventoryAuditOpen.set(false);
    this.auditCounts.set({});
  }

  itemForm = this.fb.group({
    sku: ['', Validators.required],
    name: ['', Validators.required],
    category: ['Peças & Acessórios'],
    location: ['', Validators.required],
    quantity: [10, [Validators.required, Validators.min(0)]],
    minQuantity: [5, [Validators.required, Validators.min(0)]]
  });

  totalItens = computed(() => this.engine.items().length);
  emBaixa = computed(() => this.engine.items().filter(i => i.status === 'Baixo' || i.status === 'Falta').length);
  itemRate = computed(() => {
    const total = this.totalItens();
    if (total === 0) return 0;
    const norm = this.engine.items().filter(i => i.status === 'Normal').length;
    return Math.round((norm / total) * 100);
  });

  filteredItems = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    const list = this.engine.items();
    if (!query) return list;
    return list.filter(item => 
      item.sku.toLowerCase().includes(query) ||
      item.name.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query)
    );
  });

  salvarItem() {
    if (this.itemForm.valid) {
      const val = this.itemForm.value;
      this.engine.addItem({
        sku: (val.sku || '').toUpperCase(),
        name: val.name || '',
        category: val.category || 'Peças',
        location: (val.location || '').toUpperCase(),
        quantity: val.quantity ?? 0,
        minQuantity: val.minQuantity ?? 0
      });

      this.notifications.notify({
        title: 'Produto Cadastrado',
        message: `O produto "${val.name}" foi registrado com sucesso.`,
        type: 'Success'
      });

      this.itemForm.reset({ quantity: 10, minQuantity: 5, category: 'Peças & Acessórios' });
      this.isFormOpen.set(false);
    }
  }

  adjustStock(item: InventoryItem, delta: number) {
    const newQty = Math.max(0, item.quantity + delta);
    this.engine.updateQuantity(item.id, newQty);
    
    if (newQty <= item.minQuantity && newQty > 0) {
      this.notifications.notify({
        title: 'Aviso de Estoque Baixo',
        message: `O item "${item.name}" está com saldo baixo (${newQty} unidades).`,
        type: 'Warning'
      });
    } else if (newQty === 0) {
      this.notifications.notify({
        title: 'Ruptura de Estoque',
        message: `O item "${item.name}" esgotou completamente!`,
        type: 'Warning'
      });
    }
  }

  promptSetStock(item: InventoryItem) {
    this.activeAdjustmentItem.set(item);
    this.adjustmentValue.set(item.quantity);
  }

  saveCustomAdjustment(item: InventoryItem) {
    const qty = this.adjustmentValue();
    if (qty >= 0) {
      this.engine.updateQuantity(item.id, qty);
      this.notifications.notify({
        title: 'Saldo Ajustado',
        message: `O saldo do item "${item.name}" foi ajustado para ${qty}.`,
        type: 'Success'
      });
      this.activeAdjustmentItem.set(null);
    }
  }

  triggerAction(msg: string) {
    this.notifications.notify({
      title: 'Ação WMS',
      message: msg,
      type: 'Success'
    });
  }

  saveRequest(req: MaterialRequest) {
    this.engine.updateMaterialRequest(req);
    this.notifications.notify({
      title: 'Solicitação Atualizada',
      message: `A solicitação de ${req.requisitante} foi salva.`,
      type: 'Success'
    });
  }
}

