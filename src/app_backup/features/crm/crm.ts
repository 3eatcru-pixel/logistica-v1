import { Component, ChangeDetectionStrategy, inject, computed } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CrmEngine } from '../../engines/crm.engine';

@Component({
  selector: 'app-crm',
  standalone: true,
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col h-full space-y-6">
      <div class="px-2 flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-semibold text-slate-800 tracking-tight">Parceiros & CRM</h2>
          <p class="text-sm text-slate-500 mt-1">Gestão de clientes, fornecedores e transportadoras.</p>
        </div>
        <div class="flex gap-3">
          <button class="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded font-medium text-sm hover:bg-slate-50 transition-colors flex items-center gap-2">
            <mat-icon class="text-sm">request_quote</mat-icon> Tabelas de Preço
          </button>
          <button class="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded font-medium text-sm hover:bg-slate-50 transition-colors flex items-center gap-2">
            <mat-icon class="text-sm">handshake</mat-icon> Contratos
          </button>
          <button (click)="adicionar()" class="bg-indigo-600 text-white px-4 py-2 rounded font-medium text-sm hover:bg-indigo-700 transition-colors flex items-center gap-2">
            <mat-icon class="text-sm">person_add</mat-icon> Novo Parceiro
          </button>
        </div>
      </div>

      <div class="geo-grid flex-1 !p-0 !h-auto">
        <div class="card col-span-12 md:col-span-4">
          <p class="metric-label flex items-center gap-1 text-slate-500"><span class="status-dot bg-indigo-500"></span> Clientes Ativos</p>
          <p class="metric-value">{{ totalClientes() }}</p>
          <p class="text-xs text-green-600 font-medium">Cadastrados no sistema</p>
        </div>
        <div class="card col-span-12 md:col-span-4">
          <p class="metric-label flex items-center gap-1 text-slate-500"><span class="status-dot bg-indigo-500"></span> Fornecedores</p>
          <p class="metric-value">{{ totalFornecedores() }}</p>
        </div>
        <div class="card col-span-12 md:col-span-4">
          <p class="metric-label flex items-center gap-1 text-slate-500"><span class="status-dot bg-indigo-500"></span> Transportadoras</p>
          <p class="metric-value">{{ totalTransportadoras() }}</p>
          <p class="text-xs text-slate-400 mt-1">Parceiros terceirizados</p>
        </div>

        <div class="card col-span-12 !p-0 overflow-hidden">
          <div class="p-5 border-b border-slate-100 flex justify-between items-center bg-white">
            <h3 class="font-bold text-slate-800">Diretório de Parceiros</h3>
            <div class="flex gap-2">
              <input type="text" placeholder="Buscar parceiro..." class="border border-slate-200 rounded px-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500 min-w-[250px]">
            </div>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm bg-white">
              <thead class="text-xs text-slate-400 uppercase font-bold border-b bg-slate-50">
                <tr class="h-10">
                  <th class="px-4">Nome / Razão Social</th>
                  <th>CNPJ / CPF</th>
                  <th>Tipo</th>
                  <th>Cidade/UF</th>
                  <th class="text-center px-4">Status</th>
                  <th class="text-right px-4">Ações</th>
                </tr>
              </thead>
              <tbody>
                @for (parceiro of engine.parceiros(); track parceiro.id) {
                  <tr class="border-b h-12 text-slate-600 hover:bg-slate-50">
                    <td class="px-4 font-medium text-slate-900">{{ parceiro.nome }}</td>
                    <td class="font-mono text-xs">{{ parceiro.documento }}</td>
                    <td>{{ parceiro.tipo }}</td>
                    <td>{{ parceiro.localidade }}</td>
                    <td class="text-center px-4">
                      @if (parceiro.status === 'Ativo') {
                        <span class="px-2 py-1 bg-green-100 text-green-700 rounded text-[10px] font-bold uppercase tracking-wider">Ativo</span>
                      } @else {
                        <span class="px-2 py-1 bg-slate-100 text-slate-600 rounded text-[10px] font-bold uppercase tracking-wider">Inativo</span>
                      }
                    </td>
                    <td class="text-right px-4">
                      <button (click)="alternarStatus(parceiro.id, parceiro.status)" class="text-xs font-medium text-indigo-600 hover:text-indigo-800 uppercase tracking-wider">
                        {{ parceiro.status === 'Ativo' ? 'Desativar' : 'Ativar' }}
                      </button>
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
export class CrmComponent {
  engine = inject(CrmEngine);

  totalClientes = computed(() => this.engine.parceiros().filter(p => p.tipo === 'Cliente').length);
  totalFornecedores = computed(() => this.engine.parceiros().filter(p => p.tipo === 'Fornecedor').length);
  totalTransportadoras = computed(() => this.engine.parceiros().filter(p => p.tipo === 'Transportadora').length);

  adicionar() {
    this.engine.adicionarParceiro({
      nome: 'Novo Parceiro Exemplo',
      documento: '00.000.000/0001-00',
      tipo: 'Cliente',
      localidade: 'Belo Horizonte / MG',
      status: 'Ativo'
    });
  }

  alternarStatus(id: string, currentStatus: 'Ativo' | 'Inativo') {
    this.engine.alterarStatus(id, currentStatus === 'Ativo' ? 'Inativo' : 'Ativo');
  }
}
