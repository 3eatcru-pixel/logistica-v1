import { Component, ChangeDetectionStrategy, inject, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { RecebimentoEngine, RegistroRecebimento } from '../../engines/recebimento.engine';
import { CrmEngine } from '../../engines/crm.engine';
import { NotificationEngine } from '../../engines/notification.engine';
import { PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'app-recebimento',
  standalone: true,
  imports: [MatIconModule, CommonModule, ReactiveFormsModule, FormsModule, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col h-full space-y-6">
      <app-page-header title="Controle de Recebimento" subtitle="Gestão de entrada de produtos, lotes e notas fiscais.">
        <button (click)="novoRegistro()" class="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium text-sm hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-sm">
          <mat-icon class="text-sm">add</mat-icon> Nova Entrada
        </button>
      </app-page-header>

      <div class="card !p-0 overflow-hidden flex-1">
        <div class="p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white">
          <h3 class="font-bold text-slate-800">Planilha de Recebimento</h3>
          <div class="relative w-full sm:w-64">
            <span class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
              <mat-icon class="text-sm">search</mat-icon>
            </span>
            <input type="text" [value]="searchQuery()" (input)="searchQuery.set($any($event.target).value)"
                   placeholder="Buscar NF, produto, lote..."
                   class="w-full border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500">
          </div>
        </div>

        <div class="overflow-x-auto h-[600px] border-b border-slate-200 relative">
          <table class="w-full text-left text-xs bg-white whitespace-nowrap min-w-max">
            <thead class="text-slate-500 font-bold bg-slate-100 sticky top-0 z-10 uppercase text-[10px] tracking-wider shadow-sm">
              <tr class="h-10">
                <th class="border-b border-r border-slate-200 px-3">NF VENDA</th>
                <th class="border-b border-r border-slate-200 px-3">NF REMESSA</th>
                <th class="border-b border-r border-slate-200 px-3">FORNECEDOR</th>
                <th class="border-b border-r border-slate-200 px-3">CÓD. PRODUTO</th>
                <th class="border-b border-r border-slate-200 px-3">DESCRIÇÃO</th>
                <th class="border-b border-r border-slate-200 px-3">LOTE</th>
                <th class="border-b border-r border-slate-200 px-3">PEDIDO</th>
                <th class="border-b border-r border-slate-200 px-3">OBS</th>
                <th class="border-b border-r border-slate-200 px-3">FAB</th>
                <th class="border-b border-r border-slate-200 px-3">LÍQUIDO</th>
                <th class="border-b border-r border-slate-200 px-3">BRUTO</th>
                <th class="border-b border-r border-slate-200 px-3">PLACA</th>
                <th class="border-b border-slate-200 px-3 text-center">AÇÕES</th>
              </tr>
            </thead>
            <tbody>
              @for (reg of filteredRegistros(); track reg.id) {
                <tr class="border-b border-slate-100 hover:bg-slate-50 h-10 transition-colors group">
                  <td class="border-r border-slate-100 p-0">
                    <input class="w-full h-full bg-transparent px-3 py-2 outline-none font-medium focus:bg-indigo-50" [(ngModel)]="reg.nfVenda" (blur)="save(reg)">
                  </td>
                  <td class="border-r border-slate-100 p-0">
                    <input class="w-full h-full bg-transparent px-3 py-2 outline-none focus:bg-indigo-50" [(ngModel)]="reg.nfRemessa" (blur)="save(reg)">
                  </td>
                  <td class="border-r border-slate-100 p-0">
                    <select class="w-full h-full bg-transparent px-3 py-2 outline-none focus:bg-indigo-50" [(ngModel)]="reg.fornecedor" (change)="save(reg)">
                      <option value="">Selecione...</option>
                      @for (f of fornecedores(); track f.id) {
                        <option [value]="f.nome">{{ f.nome }}</option>
                      }
                    </select>
                  </td>
                  <td class="border-r border-slate-100 p-0">
                    <input class="w-full h-full bg-transparent px-3 py-2 outline-none font-mono focus:bg-indigo-50" [(ngModel)]="reg.codProduto" (blur)="save(reg)">
                  </td>
                  <td class="border-r border-slate-100 p-0">
                    <input class="w-full h-full bg-transparent px-3 py-2 outline-none min-w-[300px] focus:bg-indigo-50" [(ngModel)]="reg.descricao" (blur)="save(reg)">
                  </td>
                  <td class="border-r border-slate-100 p-0">
                    <input class="w-full h-full bg-transparent px-3 py-2 outline-none focus:bg-indigo-50" [(ngModel)]="reg.lote" (blur)="save(reg)">
                  </td>
                  <td class="border-r border-slate-100 p-0">
                    <input class="w-full h-full bg-transparent px-3 py-2 outline-none focus:bg-indigo-50" [(ngModel)]="reg.pedido" (blur)="save(reg)">
                  </td>
                  <td class="border-r border-slate-100 p-0">
                    <input class="w-full h-full bg-transparent px-3 py-2 outline-none focus:bg-indigo-50" [(ngModel)]="reg.obs" (blur)="save(reg)">
                  </td>
                  <td class="border-r border-slate-100 p-0">
                    <input class="w-full h-full bg-transparent px-3 py-2 outline-none focus:bg-indigo-50" [(ngModel)]="reg.fab" (blur)="save(reg)">
                  </td>
                  <td class="border-r border-slate-100 p-0">
                    <input type="number" class="w-full h-full bg-transparent px-3 py-2 outline-none text-right focus:bg-indigo-50" [(ngModel)]="reg.liquido" (blur)="save(reg)">
                  </td>
                  <td class="border-r border-slate-100 p-0">
                    <input type="number" class="w-full h-full bg-transparent px-3 py-2 outline-none text-right focus:bg-indigo-50" [(ngModel)]="reg.bruto" (blur)="save(reg)">
                  </td>
                  <td class="border-r border-slate-100 p-0">
                    <input class="w-full h-full bg-transparent px-3 py-2 outline-none uppercase focus:bg-indigo-50" [(ngModel)]="reg.placa" (blur)="save(reg)">
                  </td>
                  <td class="px-3 text-center">
                    <button class="text-slate-300 hover:text-rose-500 p-1 rounded opacity-0 group-hover:opacity-100 transition-all" (click)="delete(reg)" title="Excluir">
                      <mat-icon class="text-sm">delete</mat-icon>
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="12" class="text-center py-12 text-slate-400 bg-slate-50/50">Nenhum registro encontrado.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        
        <div class="p-3 bg-slate-50 text-xs text-slate-500 flex justify-between items-center">
          <span>{{ filteredRegistros().length }} registros de recebimento</span>
          <span>Alterações são salvas automaticamente ao sair do campo.</span>
        </div>
      </div>
    </div>
  `
})
export class RecebimentoComponent {
  engine = inject(RecebimentoEngine);
  crmEngine = inject(CrmEngine);
  notifications = inject(NotificationEngine);

  searchQuery = signal('');

  fornecedores = computed(() => this.crmEngine.parceiros().filter(p => p.tipo === 'Fornecedor'));

  filteredRegistros = computed(() => {
    const q = this.searchQuery().toLowerCase().trim();
    const regs = this.engine.registros();
    
    if (!q) return regs;
    
    return regs.filter(r => 
      r.nfVenda.toLowerCase().includes(q) ||
      r.nfRemessa.toLowerCase().includes(q) ||
      r.codProduto.toLowerCase().includes(q) ||
      r.descricao.toLowerCase().includes(q) ||
      r.lote.toLowerCase().includes(q) ||
      r.pedido.toLowerCase().includes(q)
    );
  });

  novoRegistro() {
    this.engine.addRegistro({
      nfVenda: '',
      nfRemessa: '',
      fornecedor: '',
      codProduto: '',
      descricao: '',
      lote: '',
      pedido: '',
      obs: '',
      fab: '',
      liquido: 0,
      bruto: 0,
      placa: ''
    });
    
    this.notifications.notify({
      title: 'Nova Linha Inserida',
      message: 'Preencha os dados da nova entrada de recebimento.',
      type: 'Info'
    });
  }

  save(reg: RegistroRecebimento) {
    this.engine.updateRegistro(reg.id, reg);
  }

  delete(reg: RegistroRecebimento) {
    if (confirm(`Deseja realmente excluir a NF ${reg.nfVenda}?`)) {
      this.engine.deleteRegistro(reg.id);
      this.notifications.notify({
        title: 'Registro Excluído',
        message: 'A entrada foi removida da planilha.',
        type: 'Success'
      });
    }
  }
}
