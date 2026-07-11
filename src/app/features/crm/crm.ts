import { Component, ChangeDetectionStrategy, inject, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { CrmEngine, Parceiro } from '../../engines/crm.engine';
import { NotificationEngine } from '../../engines/notification.engine';
import { PageHeaderComponent, StatCardComponent } from '../../shared/components';

@Component({
  selector: 'app-crm',
  standalone: true,
  imports: [MatIconModule, CommonModule, ReactiveFormsModule, PageHeaderComponent, StatCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col h-full space-y-6">
      <app-page-header title="Parceiros & CRM" subtitle="Gestão de clientes, fornecedores e transportadoras.">
        <div class="flex flex-wrap gap-2">
          <button (click)="triggerAction('Tabelas de preço atualizadas e exportadas')" class="bg-white border border-slate-200 text-slate-700 px-3 py-2 rounded-lg font-medium text-xs hover:bg-slate-50 transition-colors flex items-center gap-1.5 shadow-sm">
            <mat-icon class="text-xs">request_quote</mat-icon> Tabelas de Preço
          </button>
          <button (click)="triggerAction('Contratos ativos exportados para auditoria')" class="bg-white border border-slate-200 text-slate-700 px-3 py-2 rounded-lg font-medium text-xs hover:bg-slate-50 transition-colors flex items-center gap-1.5 shadow-sm">
            <mat-icon class="text-xs">handshake</mat-icon> Contratos
          </button>
          <button (click)="openNewForm()" class="bg-indigo-600 text-white px-3 py-2 rounded-lg font-medium text-xs hover:bg-indigo-700 transition-colors flex items-center gap-1.5 shadow-sm">
            <mat-icon class="text-xs">person_add</mat-icon> Novo Parceiro
          </button>
        </div>
      </app-page-header>

      <!-- Add Partner Form -->
      @if (isFormOpen()) {
        <div class="card p-6 bg-white border border-slate-200 rounded-xl shadow-md max-w-2xl animate-fadeIn">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-bold text-slate-800 flex items-center gap-2">
              <mat-icon class="text-indigo-600">business</mat-icon> {{ editingPartner() ? 'Editar Parceiro Comercial' : 'Cadastrar Novo Parceiro Comercial' }}
            </h3>
            <button (click)="isFormOpen.set(false)" class="text-slate-400 hover:text-slate-600">
              <mat-icon>close</mat-icon>
            </button>
          </div>
          <form [formGroup]="partnerForm" (ngSubmit)="salvarParceiro()" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="partner-nome" class="block text-sm font-medium text-slate-700 mb-1">Razão Social / Nome</label>
                <input id="partner-nome" type="text" formControlName="nome" placeholder="Ex: Supermercados Nova Era S.A."
                       class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
                @if (partnerForm.get('nome')?.touched && partnerForm.get('nome')?.invalid) {
                  <p class="text-xs text-rose-500 mt-1">Nome é obrigatório.</p>
                }
              </div>
              <div>
                <label for="partner-documento" class="block text-sm font-medium text-slate-700 mb-1">CNPJ / CPF</label>
                <input id="partner-documento" type="text" formControlName="documento" placeholder="Ex: 00.000.000/0001-00"
                       class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-indigo-500">
                @if (partnerForm.get('documento')?.touched && partnerForm.get('documento')?.invalid) {
                  <p class="text-xs text-rose-500 mt-1">Documento é obrigatório.</p>
                }
              </div>
              <div>
                <label for="partner-tipo" class="block text-sm font-medium text-slate-700 mb-1">Tipo de Parceiro</label>
                <select id="partner-tipo" formControlName="tipo" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
                  <option value="Cliente">Cliente</option>
                  <option value="Fornecedor">Fornecedor</option>
                  <option value="Transportadora">Transportadora</option>
                </select>
              </div>
              <div>
                <label for="partner-localidade" class="block text-sm font-medium text-slate-700 mb-1">Cidade / UF</label>
                <input id="partner-localidade" type="text" formControlName="localidade" placeholder="Ex: Belo Horizonte / MG"
                       class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
                @if (partnerForm.get('localidade')?.touched && partnerForm.get('localidade')?.invalid) {
                  <p class="text-xs text-rose-500 mt-1">Cidade e UF são obrigatórios.</p>
                }
              </div>
            </div>
            <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" (click)="isFormOpen.set(false)" class="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50">
                Cancelar
              </button>
              <button type="submit" [disabled]="partnerForm.invalid" class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50">
                Salvar Parceiro
              </button>
            </div>
          </form>
        </div>
      }

      <div class="geo-grid flex-1 !p-0 !h-auto">
        <app-stat-card class="col-span-12 md:col-span-4"
          title="Clientes Ativos"
          [value]="totalClientes()"
          icon="business"
          colorClass="bg-indigo-100 text-indigo-600"
          valueClass="text-green-600"
          trend="Cadastrados no sistema"
          trendDirection="neutral">
        </app-stat-card>

        <app-stat-card class="col-span-12 md:col-span-4"
          title="Fornecedores"
          [value]="totalFornecedores()"
          icon="inventory_2"
          colorClass="bg-indigo-100 text-indigo-600"
          trend="Ativos"
          trendDirection="neutral">
        </app-stat-card>

        <app-stat-card class="col-span-12 md:col-span-4"
          title="Transportadoras"
          [value]="totalTransportadoras()"
          icon="local_shipping"
          colorClass="bg-indigo-100 text-indigo-600"
          trend="Parceiros terceirizados"
          trendDirection="neutral">
        </app-stat-card>

        <div class="card col-span-12 !p-0 overflow-hidden">
          <div class="p-5 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white">
            <h3 class="font-bold text-slate-800">Diretório de Parceiros</h3>
            <div class="relative w-full md:w-[320px]">
              <span class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                <mat-icon class="text-sm">search</mat-icon>
              </span>
              <input type="text" [value]="searchQuery()" (input)="searchQuery.set($any($event.target).value)"
                     placeholder="Buscar por nome, CNPJ, cidade..."
                     class="w-full border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500">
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
                @for (parceiro of filteredPartners(); track parceiro.id) {
                  <tr class="border-b h-14 text-slate-600 hover:bg-slate-50">
                    <td class="px-4 font-medium text-slate-900">{{ parceiro.nome }}</td>
                    <td class="font-mono text-xs">{{ parceiro.documento }}</td>
                    <td>
                      <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"
                            [class.bg-blue-100]="parceiro.tipo === 'Cliente'"
                            [class.text-blue-700]="parceiro.tipo === 'Cliente'"
                            [class.bg-amber-100]="parceiro.tipo === 'Fornecedor'"
                            [class.text-amber-700]="parceiro.tipo === 'Fornecedor'"
                            [class.bg-slate-100]="parceiro.tipo === 'Transportadora'"
                            [class.text-slate-700]="parceiro.tipo === 'Transportadora'">
                        {{ parceiro.tipo }}
                      </span>
                    </td>
                    <td>{{ parceiro.localidade }}</td>
                    <td class="text-center px-4">
                      <button (click)="alternarStatus(parceiro.id, parceiro.status)" class="px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-all"
                            [class.bg-green-100]="parceiro.status === 'Ativo'"
                            [class.text-green-700]="parceiro.status === 'Ativo'"
                            [class.bg-rose-100]="parceiro.status === 'Inativo'"
                            [class.text-rose-700]="parceiro.status === 'Inativo'">
                        {{ parceiro.status }}
                      </button>
                    </td>
                    <td class="text-right px-4">
                      <div class="flex items-center justify-end gap-2">
                        <button (click)="openEditForm(parceiro)" class="text-slate-400 hover:text-indigo-600 p-1 rounded hover:bg-slate-100 transition-colors" title="Editar">
                          <mat-icon class="text-sm">edit</mat-icon>
                        </button>
                        <button (click)="alternarStatus(parceiro.id, parceiro.status)" class="text-xs font-semibold text-indigo-600 hover:text-indigo-800 uppercase tracking-wider">
                          {{ parceiro.status === 'Ativo' ? 'Desativar' : 'Ativar' }}
                        </button>
                      </div>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="6" class="text-center py-8 text-slate-400">Nenhum parceiro comercial correspondente à sua busca.</td>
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
  notifications = inject(NotificationEngine);
  private fb = inject(FormBuilder);

  isFormOpen = signal(false);
  searchQuery = signal('');

  partnerForm = this.fb.group({
    nome: ['', Validators.required],
    documento: ['', Validators.required],
    tipo: ['Cliente', Validators.required],
    localidade: ['', Validators.required]
  });

  totalClientes = computed(() => this.engine.parceiros().filter(p => p.tipo === 'Cliente').length);
  totalFornecedores = computed(() => this.engine.parceiros().filter(p => p.tipo === 'Fornecedor').length);
  totalTransportadoras = computed(() => this.engine.parceiros().filter(p => p.tipo === 'Transportadora').length);

  filteredPartners = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    const list = this.engine.parceiros();
    if (!query) return list;
    return list.filter(p => 
      p.nome.toLowerCase().includes(query) ||
      p.documento.toLowerCase().includes(query) ||
      p.localidade.toLowerCase().includes(query)
    );
  });

  editingPartner = signal<Parceiro | null>(null);

  openNewForm() {
    this.editingPartner.set(null);
    this.partnerForm.reset({ tipo: 'Cliente' });
    this.isFormOpen.set(true);
  }

  openEditForm(partner: Parceiro) {
    this.editingPartner.set(partner);
    this.partnerForm.patchValue({
      nome: partner.nome,
      documento: partner.documento,
      tipo: partner.tipo,
      localidade: partner.localidade
    });
    this.isFormOpen.set(true);
  }

  salvarParceiro() {
    if (this.partnerForm.valid) {
      const val = this.partnerForm.value;
      const pEdit = this.editingPartner();

      if (pEdit) {
        this.engine.updateParceiro(pEdit.id, {
          nome: val.nome || '',
          documento: val.documento || '',
          tipo: (val.tipo as Parceiro['tipo']) || 'Cliente',
          localidade: val.localidade || 'São Paulo / SP'
        });
        this.notifications.notify({
          title: 'Parceiro Atualizado',
          message: `O parceiro comercial "${val.nome}" foi atualizado.`,
          type: 'Success'
        });
      } else {
        this.engine.adicionarParceiro({
          nome: val.nome || '',
          documento: val.documento || '',
          tipo: (val.tipo as Parceiro['tipo']) || 'Cliente',
          localidade: val.localidade || 'São Paulo / SP',
          status: 'Ativo'
        });

        this.notifications.notify({
          title: 'Parceiro Comercial Criado',
          message: `O parceiro comercial "${val.nome}" foi cadastrado com sucesso.`,
          type: 'Success'
        });
      }

      this.partnerForm.reset({ tipo: 'Cliente' });
      this.editingPartner.set(null);
      this.isFormOpen.set(false);
    }
  }

  alternarStatus(id: string, currentStatus: 'Ativo' | 'Inativo') {
    const nextStatus = currentStatus === 'Ativo' ? 'Inativo' : 'Ativo';
    this.engine.alterarStatus(id, nextStatus);

    this.notifications.notify({
      title: 'Status de Parceiro',
      message: 'Status comercial atualizado com sucesso no sistema.',
      type: 'Info'
    });
  }

  triggerAction(msg: string) {
    this.notifications.notify({
      title: 'Painel Comercial',
      message: msg,
      type: 'Success'
    });
  }
}

