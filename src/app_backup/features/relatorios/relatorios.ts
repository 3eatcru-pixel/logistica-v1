import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule, DatePipe } from '@angular/common';
import { ReportsEngine, Report } from '../../engines/reports.engine';

@Component({
  selector: 'app-relatorios',
  standalone: true,
  imports: [MatIconModule, CommonModule, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col h-full space-y-6">
      <div class="px-2 flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-semibold text-slate-800 tracking-tight">Relatórios & Analytics</h2>
          <p class="text-sm text-slate-500 mt-1">Extração de dados, métricas e inteligência de negócios.</p>
        </div>
        <div class="flex gap-3">
          <button (click)="generate()" class="bg-indigo-600 text-white px-4 py-2 rounded font-medium text-sm hover:bg-indigo-700 transition-colors flex items-center gap-2">
            <mat-icon class="text-sm">add_chart</mat-icon> Novo Relatório
          </button>
        </div>
      </div>

      <div class="geo-grid flex-1 !p-0 !h-auto">
        <!-- Main Report Categories -->
        <div class="card col-span-12 md:col-span-4 hover:border-indigo-200 transition-colors cursor-pointer group" tabindex="0" (keydown.enter)="generate('Frota', 'Indicadores de Frota')" (click)="generate('Frota', 'Indicadores de Frota')">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-10 h-10 rounded bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              <mat-icon>local_shipping</mat-icon>
            </div>
            <div>
              <h3 class="font-bold text-slate-800">Operacional / Frota</h3>
              <p class="text-xs text-slate-500">KMs rodados, consumo, manutenções</p>
            </div>
          </div>
          <ul class="text-sm text-slate-600 space-y-2">
            <li class="flex items-center justify-between hover:text-indigo-600"><span>Consumo de Combustível por Veículo</span> <mat-icon class="text-sm">chevron_right</mat-icon></li>
            <li class="flex items-center justify-between hover:text-indigo-600"><span>Histórico de Manutenções</span> <mat-icon class="text-sm">chevron_right</mat-icon></li>
            <li class="flex items-center justify-between hover:text-indigo-600"><span>Performance de Motoristas</span> <mat-icon class="text-sm">chevron_right</mat-icon></li>
          </ul>
        </div>

        <div class="card col-span-12 md:col-span-4 hover:border-blue-200 transition-colors cursor-pointer group" tabindex="0" (keydown.enter)="generate('Financeiro', 'DRE Gerencial')" (click)="generate('Financeiro', 'DRE Gerencial')">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-10 h-10 rounded bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <mat-icon>payments</mat-icon>
            </div>
            <div>
              <h3 class="font-bold text-slate-800">Financeiro</h3>
              <p class="text-xs text-slate-500">DRE, Fluxo de Caixa, Faturamento</p>
            </div>
          </div>
          <ul class="text-sm text-slate-600 space-y-2">
            <li class="flex items-center justify-between hover:text-blue-600"><span>Fluxo de Caixa Projetado</span> <mat-icon class="text-sm">chevron_right</mat-icon></li>
            <li class="flex items-center justify-between hover:text-blue-600"><span>DRE Gerencial</span> <mat-icon class="text-sm">chevron_right</mat-icon></li>
            <li class="flex items-center justify-between hover:text-blue-600"><span>Contas em Atraso</span> <mat-icon class="text-sm">chevron_right</mat-icon></li>
          </ul>
        </div>

        <div class="card col-span-12 md:col-span-4 hover:border-emerald-200 transition-colors cursor-pointer group" tabindex="0" (keydown.enter)="generate('Estoque', 'Posição de Estoque')" (click)="generate('Estoque', 'Posição de Estoque')">
          <div class="flex items-center gap-3 mb-4">
            <div class="w-10 h-10 rounded bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <mat-icon>inventory_2</mat-icon>
            </div>
            <div>
              <h3 class="font-bold text-slate-800">Estoque / Armazém</h3>
              <p class="text-xs text-slate-500">Curva ABC, Giro, Rupturas</p>
            </div>
          </div>
          <ul class="text-sm text-slate-600 space-y-2">
            <li class="flex items-center justify-between hover:text-emerald-600"><span>Posição de Estoque (Inventário)</span> <mat-icon class="text-sm">chevron_right</mat-icon></li>
            <li class="flex items-center justify-between hover:text-emerald-600"><span>Curva ABC de Produtos</span> <mat-icon class="text-sm">chevron_right</mat-icon></li>
            <li class="flex items-center justify-between hover:text-emerald-600"><span>Itens Abaixo do Mínimo</span> <mat-icon class="text-sm">chevron_right</mat-icon></li>
          </ul>
        </div>

        <div class="card col-span-12 !p-0 overflow-hidden mt-2">
          <div class="p-5 border-b border-slate-100 flex justify-between items-center bg-white">
            <h3 class="font-bold text-slate-800">Relatórios Gerados Recentemente</h3>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm bg-white">
              <thead class="text-xs text-slate-400 uppercase font-bold border-b bg-slate-50">
                <tr class="h-10">
                  <th class="px-4">Nome do Relatório</th>
                  <th>Módulo</th>
                  <th>Gerado Em</th>
                  <th>Formato</th>
                  <th class="text-right px-4">Download</th>
                </tr>
              </thead>
              <tbody>
                @for (report of engine.reports(); track report.id) {
                  <tr class="border-b h-12 text-slate-600 hover:bg-slate-50">
                    <td class="px-4 font-medium text-slate-900">{{ report.name }}</td>
                    <td><span class="px-2 py-1 bg-indigo-50 text-indigo-700 rounded text-[10px] font-bold">{{ report.module }}</span></td>
                    <td>{{ report.generatedAt | date:'dd/MM/yyyy HH:mm' }}</td>
                    <td class="font-mono text-xs text-slate-500">{{ report.format }}</td>
                    <td class="text-right px-4">
                      <button class="text-slate-400 hover:text-indigo-600"><mat-icon class="text-sm">download</mat-icon></button>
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
export class RelatoriosComponent {
  engine = inject(ReportsEngine);

  generate(module: Report['module'] | 'Cargas' = 'Cargas', name = 'Relatório Geral') {
    this.engine.generateReport(module as Report['module'], name, 'PDF');
  }
}
