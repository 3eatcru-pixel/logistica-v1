import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { FinanceiroEngine } from '../../engines/financeiro.engine';
import { CargoEngine } from '../../engines/cargo.engine';
import { PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'app-relatorios',
  standalone: true,
  imports: [CommonModule, MatIconModule, PageHeaderComponent],
  template: `
    <div class="flex flex-col h-full space-y-6">
      <app-page-header title="Relatórios & Analytics" subtitle="Análises de desempenho, lucratividade e volume operacional.">
        <div class="flex gap-2">
          <button class="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg font-medium text-sm hover:bg-slate-50 transition-colors inline-flex items-center gap-2 shadow-sm">
            <mat-icon class="text-sm">print</mat-icon> Imprimir
          </button>
          <button class="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium text-sm hover:bg-indigo-700 transition-colors inline-flex items-center gap-2 shadow-sm">
            <mat-icon class="text-sm">download</mat-icon> Exportar PDF
          </button>
        </div>
      </app-page-header>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <!-- Relatório de Faturamento -->
        <div class="card flex flex-col h-[300px]">
          <div class="flex justify-between items-center mb-4">
            <h3 class="font-bold text-slate-800 flex items-center gap-2">
              <mat-icon class="text-emerald-500">trending_up</mat-icon>
              Faturamento Bruto
            </h3>
            <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Últimos 6 Meses</span>
          </div>
          
          <div class="flex-1 flex items-end gap-2 pt-8 pb-2">
            <!-- Simulated bars -->
            <div class="w-full bg-indigo-100 rounded-t-md relative group h-[40%] hover:bg-indigo-200 transition-colors">
              <div class="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-slate-500 opacity-0 group-hover:opacity-100">12k</div>
            </div>
            <div class="w-full bg-indigo-100 rounded-t-md relative group h-[55%] hover:bg-indigo-200 transition-colors">
              <div class="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-slate-500 opacity-0 group-hover:opacity-100">18k</div>
            </div>
            <div class="w-full bg-indigo-100 rounded-t-md relative group h-[30%] hover:bg-indigo-200 transition-colors">
              <div class="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-slate-500 opacity-0 group-hover:opacity-100">10k</div>
            </div>
            <div class="w-full bg-indigo-100 rounded-t-md relative group h-[70%] hover:bg-indigo-200 transition-colors">
              <div class="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-slate-500 opacity-0 group-hover:opacity-100">22k</div>
            </div>
            <div class="w-full bg-indigo-100 rounded-t-md relative group h-[85%] hover:bg-indigo-200 transition-colors">
              <div class="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-slate-500 opacity-0 group-hover:opacity-100">28k</div>
            </div>
            <div class="w-full bg-indigo-500 rounded-t-md relative group h-[100%]">
              <div class="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-indigo-600">32k</div>
            </div>
          </div>
          
          <div class="flex justify-between text-[10px] text-slate-400 font-bold uppercase tracking-wider pt-2 border-t border-slate-100">
            <span>Fev</span>
            <span>Mar</span>
            <span>Abr</span>
            <span>Mai</span>
            <span>Jun</span>
            <span class="text-indigo-600">Jul</span>
          </div>
        </div>

        <!-- Relatório de Cargas -->
        <div class="card flex flex-col h-[300px]">
          <div class="flex justify-between items-center mb-4">
            <h3 class="font-bold text-slate-800 flex items-center gap-2">
              <mat-icon class="text-amber-500">local_shipping</mat-icon>
              Volume de Cargas (Ton)
            </h3>
            <span class="text-xs font-bold text-slate-400 uppercase tracking-wider">Últimos 6 Meses</span>
          </div>
          
          <div class="flex-1 flex items-end gap-2 pt-8 pb-2">
            <!-- Simulated bars -->
            <div class="w-full bg-slate-100 rounded-t-md relative group h-[60%] hover:bg-slate-200 transition-colors"></div>
            <div class="w-full bg-slate-100 rounded-t-md relative group h-[45%] hover:bg-slate-200 transition-colors"></div>
            <div class="w-full bg-slate-100 rounded-t-md relative group h-[70%] hover:bg-slate-200 transition-colors"></div>
            <div class="w-full bg-slate-100 rounded-t-md relative group h-[80%] hover:bg-slate-200 transition-colors"></div>
            <div class="w-full bg-slate-100 rounded-t-md relative group h-[65%] hover:bg-slate-200 transition-colors"></div>
            <div class="w-full bg-slate-800 rounded-t-md relative group h-[90%]">
              <div class="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-slate-800">450t</div>
            </div>
          </div>
          
          <div class="flex justify-between text-[10px] text-slate-400 font-bold uppercase tracking-wider pt-2 border-t border-slate-100">
            <span>Fev</span>
            <span>Mar</span>
            <span>Abr</span>
            <span>Mai</span>
            <span>Jun</span>
            <span class="text-slate-800">Jul</span>
          </div>
        </div>
      </div>
      
      <!-- Resumo KPI -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
        <div class="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Ticket Médio</p>
          <p class="text-xl font-bold text-slate-800">R$ 2.450,00</p>
          <p class="text-xs text-emerald-500 font-medium mt-1 flex items-center"><mat-icon class="text-[12px] h-3 w-3 align-middle">arrow_upward</mat-icon> 5.2% vs mês anterior</p>
        </div>
        <div class="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Custo Médio / Km</p>
          <p class="text-xl font-bold text-slate-800">R$ 4,80</p>
          <p class="text-xs text-rose-500 font-medium mt-1 flex items-center"><mat-icon class="text-[12px] h-3 w-3 align-middle">arrow_upward</mat-icon> 1.2% vs mês anterior</p>
        </div>
        <div class="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Entregas no Prazo (OTIF)</p>
          <p class="text-xl font-bold text-slate-800">94.5%</p>
          <p class="text-xs text-emerald-500 font-medium mt-1 flex items-center"><mat-icon class="text-[12px] h-3 w-3 align-middle">arrow_upward</mat-icon> 2.1% vs mês anterior</p>
        </div>
        <div class="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p class="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Ociosidade da Frota</p>
          <p class="text-xl font-bold text-slate-800">12%</p>
          <p class="text-xs text-emerald-500 font-medium mt-1 flex items-center"><mat-icon class="text-[12px] h-3 w-3 align-middle">arrow_downward</mat-icon> 3.4% vs mês anterior</p>
        </div>
      </div>
    </div>
  `
})
export class RelatoriosComponent {
  finEngine = inject(FinanceiroEngine);
  cargasEngine = inject(CargoEngine);
}
