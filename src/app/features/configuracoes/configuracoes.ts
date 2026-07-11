import { Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { SettingsEngine, ConfiguracaoGeral } from '../../engines/settings.engine';
import { NotificationEngine } from '../../engines/notification.engine';
import { PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'app-configuracoes',
  standalone: true,
  imports: [CommonModule, MatIconModule, ReactiveFormsModule, PageHeaderComponent],
  template: `
    <div class="flex flex-col h-full space-y-6">
      <app-page-header title="Configurações" subtitle="Gerencie os dados da empresa e preferências do sistema."></app-page-header>

      <div class="card max-w-4xl">
        <form [formGroup]="configForm" (ngSubmit)="salvar()" class="space-y-6">
          
          <div class="space-y-4 border-b border-slate-100 pb-6">
            <h3 class="font-bold text-slate-800 flex items-center gap-2">
              <mat-icon class="text-indigo-500">domain</mat-icon>
              Dados da Empresa
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="md:col-span-2">
                <label for="nomeEmpresa" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Razão Social</label>
                <input id="nomeEmpresa" type="text" formControlName="nomeEmpresa" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
              </div>
              <div>
                <label for="cnpjEmpresa" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">CNPJ</label>
                <input id="cnpjEmpresa" type="text" formControlName="cnpj" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
              </div>
            </div>
          </div>

          <div class="space-y-4 border-b border-slate-100 pb-6">
            <h3 class="font-bold text-slate-800 flex items-center gap-2">
              <mat-icon class="text-indigo-500">contact_mail</mat-icon>
              Contato Profissional
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label for="emailEmpresa" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">E-mail Principal</label>
                <input id="emailEmpresa" type="email" formControlName="emailContato" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
              </div>
              <div>
                <label for="telEmpresa" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Telefone</label>
                <input id="telEmpresa" type="text" formControlName="telefone" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
              </div>
            </div>
          </div>

          <div class="space-y-4">
            <h3 class="font-bold text-slate-800 flex items-center gap-2">
              <mat-icon class="text-indigo-500">settings_suggest</mat-icon>
              Preferências do Sistema
            </h3>
            
            <div class="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200">
              <div>
                <p class="font-medium text-slate-800">Notificações por E-mail</p>
                <p class="text-xs text-slate-500">Receba alertas de manutenções e estoque crítico no e-mail.</p>
              </div>
              <label class="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" formControlName="notificacoesAtivas" class="sr-only peer">
                <div class="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>

            <div>
              <label for="limiteAlerta" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Limite de Alerta de Estoque (Qtd)</label>
              <input id="limiteAlerta" type="number" formControlName="limiteAlertaEstoque" class="w-32 border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
              <p class="text-xs text-slate-500 mt-1">O sistema avisará quando itens do estoque atingirem esta quantidade.</p>
            </div>
          </div>

          <div class="pt-4 flex justify-end">
            <button type="submit" [disabled]="configForm.invalid || configForm.pristine" class="px-6 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2 shadow-sm">
              <mat-icon class="text-sm">save</mat-icon> Salvar Configurações
            </button>
          </div>
          
        </form>
      </div>
    </div>
  `
})
export class ConfiguracoesComponent {
  engine = inject(SettingsEngine);
  notifications = inject(NotificationEngine);
  private fb = inject(FormBuilder);

  config = computed(() => this.engine.config());

  configForm = this.fb.group({
    nomeEmpresa: [this.config().nomeEmpresa, Validators.required],
    cnpj: [this.config().cnpj, Validators.required],
    emailContato: [this.config().emailContato, [Validators.required, Validators.email]],
    telefone: [this.config().telefone, Validators.required],
    notificacoesAtivas: [this.config().notificacoesAtivas],
    limiteAlertaEstoque: [this.config().limiteAlertaEstoque, [Validators.required, Validators.min(1)]]
  });

  salvar() {
    if (this.configForm.valid) {
      this.engine.atualizarConfig(this.configForm.value as Partial<ConfiguracaoGeral>);
      this.configForm.markAsPristine();
      this.notifications.notify({
        title: 'Sucesso',
        message: 'Configurações atualizadas com sucesso.',
        type: 'Success'
      });
    }
  }
}
