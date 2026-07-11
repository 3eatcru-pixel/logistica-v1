import { Component, ChangeDetectionStrategy, inject, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ArmazenagemEngine, RegistroArmazenagem } from '../../engines/armazenagem.engine';
import { NotificationEngine } from '../../engines/notification.engine';
import { PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'app-armazenagem',
  standalone: true,
  imports: [MatIconModule, CommonModule, ReactiveFormsModule, FormsModule, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col h-full space-y-6">
      <app-page-header title="Controle de Armazenagem" subtitle="Gestão de saldos, posições ocupadas e tempo de estoque.">
        <button (click)="novoRegistro()" class="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium text-sm hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-sm">
          <mat-icon class="text-sm">add</mat-icon> Adicionar Registro
        </button>
      </app-page-header>

      <div class="card !p-0 overflow-hidden flex-1 flex flex-col">
        <div class="p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white shrink-0">
          <h3 class="font-bold text-slate-800">Posições e Saldos de Armazenagem</h3>
          <div class="relative w-full sm:w-64">
            <span class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
              <mat-icon class="text-sm">search</mat-icon>
            </span>
            <input type="text" [value]="searchQuery()" (input)="searchQuery.set($any($event.target).value)"
                   placeholder="Buscar código, produto, NF..."
                   class="w-full border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500">
          </div>
        </div>

        <div class="overflow-x-auto flex-1 bg-white relative">
          <table class="w-full text-left text-xs bg-white whitespace-nowrap min-w-max">
            <thead class="text-white font-bold bg-black sticky top-0 z-10 text-[10px] tracking-wider shadow-sm">
              <tr class="h-12 border-b border-slate-700">
                <th class="px-3 border-r border-slate-700 font-bold uppercase">Código</th>
                <th class="px-3 border-r border-slate-700 font-bold uppercase">Descrição do Produto</th>
                <th class="px-3 border-r border-slate-700 font-bold uppercase">Quantidade</th>
                <th class="px-3 border-r border-slate-700 font-bold uppercase">Un. Medida</th>
                <th class="px-3 border-r border-slate-700 font-bold uppercase">Valor Unitário</th>
                <th class="px-3 border-r border-slate-700 font-bold uppercase">Valor Total</th>
                <th class="px-3 border-r border-slate-700 font-bold uppercase">Volume P.P.</th>
                <th class="px-3 border-r border-slate-700 font-bold uppercase">Quantidade P.</th>
                <th class="px-3 border-r border-slate-700 font-bold uppercase">Posições O.</th>
                <th class="px-3 border-r border-slate-700 font-bold uppercase">Inicio Armazenagem</th>
                <th class="px-3 border-r border-slate-700 font-bold uppercase">Tempo em Estoque</th>
                <th class="px-3 border-r border-slate-700 font-bold uppercase">Família</th>
                <th class="px-3 border-r border-slate-700 font-bold uppercase">Nome Planta</th>
                <th class="px-3 border-r border-slate-700 font-bold uppercase">Processo SRT</th>
                <th class="px-3 border-r border-slate-700 font-bold uppercase">Nome Fornecedor</th>
                <th class="px-3 border-r border-slate-700 font-bold uppercase">Pedido</th>
                <th class="px-3 border-r border-slate-700 font-bold uppercase">Nº Item Pedido</th>
                <th class="px-3 border-r border-slate-700 font-bold uppercase">NF Armazenagem</th>
                <th class="px-3 border-r border-slate-700 font-bold uppercase">NF Primária</th>
                <th class="px-3 text-center font-bold uppercase">Ações</th>
              </tr>
            </thead>
            <tbody>
              @for (reg of filteredRegistros(); track reg.id) {
                <tr class="border-b border-slate-200 hover:bg-slate-50 h-10 transition-colors group">
                  <td class="border-r border-slate-200 p-0 bg-white group-hover:bg-slate-50">
                    <input class="w-full h-full bg-transparent px-3 py-2 outline-none font-mono focus:bg-indigo-50" [(ngModel)]="reg.codigo" (blur)="save(reg)">
                  </td>
                  <td class="border-r border-slate-200 p-0 bg-white group-hover:bg-slate-50">
                    <input class="w-full h-full bg-transparent px-3 py-2 outline-none min-w-[300px] focus:bg-indigo-50" [(ngModel)]="reg.descricao" (blur)="save(reg)">
                  </td>
                  <td class="border-r border-slate-200 p-0 bg-white group-hover:bg-slate-50">
                    <input type="number" class="w-full h-full bg-transparent px-3 py-2 outline-none text-right focus:bg-indigo-50" [(ngModel)]="reg.quantidade" (blur)="updateTotal(reg)">
                  </td>
                  <td class="border-r border-slate-200 p-0 bg-white group-hover:bg-slate-50 text-center">
                    <input class="w-full h-full bg-transparent px-3 py-2 outline-none text-center focus:bg-indigo-50" [(ngModel)]="reg.unMedida" (blur)="save(reg)">
                  </td>
                  <td class="border-r border-slate-200 p-0 bg-white group-hover:bg-slate-50">
                    <div class="flex items-center w-full h-full px-3 py-2 bg-transparent focus-within:bg-indigo-50">
                      <span class="text-slate-400 mr-1">R$</span>
                      <input type="number" step="0.01" class="w-full h-full bg-transparent outline-none text-right" [(ngModel)]="reg.valorUnitario" (blur)="updateTotal(reg)">
                    </div>
                  </td>
                  <td class="border-r border-slate-200 p-0 bg-slate-50 text-right font-medium px-3 py-2 text-slate-800">
                    {{ reg.valorTotal | currency:'BRL':'symbol':'1.2-2' }}
                  </td>
                  <td class="border-r border-slate-200 p-0 bg-white group-hover:bg-slate-50">
                    <input type="number" class="w-full h-full bg-transparent px-3 py-2 outline-none text-right focus:bg-indigo-50" [(ngModel)]="reg.volumePP" (blur)="save(reg)">
                  </td>
                  <td class="border-r border-slate-200 p-0 bg-white group-hover:bg-slate-50">
                    <input type="number" class="w-full h-full bg-transparent px-3 py-2 outline-none text-right focus:bg-indigo-50" [(ngModel)]="reg.quantidadeP" (blur)="save(reg)">
                  </td>
                  <td class="border-r border-slate-200 p-0 bg-white group-hover:bg-slate-50">
                    <input type="number" class="w-full h-full bg-transparent px-3 py-2 outline-none text-center focus:bg-indigo-50" [(ngModel)]="reg.posicoesO" (blur)="save(reg)">
                  </td>
                  <td class="border-r border-slate-200 p-0 bg-white group-hover:bg-slate-50">
                    <input class="w-full h-full bg-transparent px-3 py-2 outline-none focus:bg-indigo-50" [(ngModel)]="reg.inicioArmazenagem" (blur)="save(reg)">
                  </td>
                  <td class="border-r border-slate-200 p-0 bg-white group-hover:bg-slate-50">
                    <input type="number" class="w-full h-full bg-transparent px-3 py-2 outline-none text-center focus:bg-indigo-50" [(ngModel)]="reg.tempoEstoque" (blur)="save(reg)">
                  </td>
                  <td class="border-r border-slate-200 p-0 bg-white group-hover:bg-slate-50">
                    <input class="w-full h-full bg-transparent px-3 py-2 outline-none focus:bg-indigo-50 bg-yellow-50" [(ngModel)]="reg.familia" (blur)="save(reg)">
                  </td>
                  <td class="border-r border-slate-200 p-0 bg-white group-hover:bg-slate-50">
                    <input class="w-full h-full bg-transparent px-3 py-2 outline-none focus:bg-indigo-50" [(ngModel)]="reg.nomePlanta" (blur)="save(reg)">
                  </td>
                  <td class="border-r border-slate-200 p-0 bg-white group-hover:bg-slate-50">
                    <input class="w-full h-full bg-transparent px-3 py-2 outline-none focus:bg-indigo-50" [(ngModel)]="reg.processoSrt" (blur)="save(reg)">
                  </td>
                  <td class="border-r border-slate-200 p-0 bg-white group-hover:bg-slate-50">
                    <input class="w-full h-full bg-transparent px-3 py-2 outline-none focus:bg-indigo-50" [(ngModel)]="reg.nomeFornecedor" (blur)="save(reg)">
                  </td>
                  <td class="border-r border-slate-200 p-0 bg-white group-hover:bg-slate-50">
                    <input class="w-full h-full bg-transparent px-3 py-2 outline-none focus:bg-indigo-50" [(ngModel)]="reg.pedido" (blur)="save(reg)">
                  </td>
                  <td class="border-r border-slate-200 p-0 bg-white group-hover:bg-slate-50">
                    <input class="w-full h-full bg-transparent px-3 py-2 outline-none focus:bg-indigo-50" [(ngModel)]="reg.numItemPedido" (blur)="save(reg)">
                  </td>
                  <td class="border-r border-slate-200 p-0 bg-white group-hover:bg-slate-50">
                    <input class="w-full h-full bg-transparent px-3 py-2 outline-none focus:bg-indigo-50" [(ngModel)]="reg.nfArmazenagem" (blur)="save(reg)">
                  </td>
                  <td class="border-r border-slate-200 p-0 bg-white group-hover:bg-slate-50">
                    <input class="w-full h-full bg-transparent px-3 py-2 outline-none focus:bg-indigo-50" [(ngModel)]="reg.nfPrimaria" (blur)="save(reg)">
                  </td>
                  <td class="px-3 text-center bg-white group-hover:bg-slate-50">
                    <button class="text-slate-300 hover:text-rose-500 p-1 rounded opacity-0 group-hover:opacity-100 transition-all" (click)="delete(reg)" title="Excluir">
                      <mat-icon class="text-sm">delete</mat-icon>
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="20" class="text-center py-12 text-slate-400 bg-slate-50/50 font-medium">
                    Nenhum registro encontrado.
                  </td>
                </tr>
              }
            </tbody>
            <tfoot class="sticky bottom-0 z-10 bg-black text-white font-bold text-[10px] uppercase shadow-md">
              <tr class="h-10">
                <td colspan="5" class="px-4 text-right">Totais:</td>
                <td class="px-3 text-right">{{ totalValor() | currency:'BRL':'symbol':'1.2-2' }}</td>
                <td colspan="2"></td>
                <td class="px-3 text-center">{{ totalPosicoes() }}</td>
                <td colspan="11"></td>
              </tr>
            </tfoot>
          </table>
        </div>
        
        <div class="p-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 flex justify-between items-center shrink-0">
          <span>{{ filteredRegistros().length }} registros de armazenagem exibidos</span>
          <span>Alterações são salvas automaticamente ao sair do campo (blur).</span>
        </div>
      </div>
    </div>
  `
})
export class ArmazenagemComponent {
  engine = inject(ArmazenagemEngine);
  notifications = inject(NotificationEngine);

  searchQuery = signal('');

  filteredRegistros = computed(() => {
    const q = this.searchQuery().toLowerCase().trim();
    const regs = this.engine.registros();
    
    if (!q) return regs;
    
    return regs.filter(r => 
      r.codigo.toLowerCase().includes(q) ||
      r.descricao.toLowerCase().includes(q) ||
      r.nomeFornecedor.toLowerCase().includes(q) ||
      r.nfArmazenagem.toLowerCase().includes(q) ||
      r.nfPrimaria.toLowerCase().includes(q)
    );
  });

  totalValor = computed(() => {
    return this.filteredRegistros().reduce((sum, item) => sum + (item.valorTotal || 0), 0);
  });

  totalPosicoes = computed(() => {
    return this.filteredRegistros().reduce((sum, item) => sum + (item.posicoesO || 0), 0);
  });

  novoRegistro() {
    this.engine.addRegistro({
      codigo: '',
      descricao: '',
      quantidade: 0,
      unMedida: 'UN',
      valorUnitario: 0,
      valorTotal: 0,
      volumePP: 0,
      quantidadeP: 0,
      posicoesO: 0,
      inicioArmazenagem: new Date().toLocaleDateString('en-US'),
      tempoEstoque: 0,
      familia: '',
      nomePlanta: '',
      processoSrt: '',
      nomeFornecedor: '',
      pedido: '',
      numItemPedido: '',
      nfArmazenagem: '',
      nfPrimaria: ''
    });
    
    this.notifications.notify({
      title: 'Nova Linha de Armazenagem',
      message: 'Preencha os dados da nova entrada de armazenagem.',
      type: 'Info'
    });
  }

  updateTotal(reg: RegistroArmazenagem) {
    reg.valorTotal = reg.quantidade * reg.valorUnitario;
    this.save(reg);
  }

  save(reg: RegistroArmazenagem) {
    this.engine.updateRegistro(reg.id, reg);
  }

  delete(reg: RegistroArmazenagem) {
    if (confirm(`Deseja realmente excluir o registro do código ${reg.codigo}?`)) {
      this.engine.deleteRegistro(reg.id);
      this.notifications.notify({
        title: 'Registro Excluído',
        message: 'A armazenagem foi removida da planilha.',
        type: 'Success'
      });
    }
  }
}
