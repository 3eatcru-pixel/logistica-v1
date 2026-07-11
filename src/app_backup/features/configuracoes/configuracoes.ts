import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { SettingsEngine } from '../../engines/settings.engine';

@Component({
  selector: 'app-configuracoes',
  standalone: true,
  imports: [MatIconModule, CommonModule, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col h-full space-y-6">
      <div class="px-2 flex items-center justify-between">
        <div>
          <h2 class="text-2xl font-semibold text-slate-800 tracking-tight">Configurações</h2>
          <p class="text-sm text-slate-500 mt-1">Preferências do sistema, integrações e usuários.</p>
        </div>
      </div>

      <div class="geo-grid flex-1 !p-0 !h-auto">
        
        <div class="card col-span-12 md:col-span-3 !p-0 bg-white border-r border-slate-100 flex flex-col">
          <div class="p-4 border-b border-slate-100">
            <h3 class="font-bold text-slate-800 text-sm uppercase tracking-wider">Menu</h3>
          </div>
          <nav class="flex-1 p-2 space-y-1">
            <a href="javascript:void(0)" class="flex items-center gap-3 px-3 py-2 rounded bg-indigo-50 text-indigo-700 font-medium text-sm">
              <mat-icon class="text-[20px]">business</mat-icon>
              Dados da Empresa
            </a>
            <a href="javascript:void(0)" class="flex items-center gap-3 px-3 py-2 rounded text-slate-600 hover:bg-slate-50 font-medium text-sm transition-colors">
              <mat-icon class="text-[20px]">map</mat-icon>
              Operação e Rotas
            </a>
            <a href="javascript:void(0)" class="flex items-center gap-3 px-3 py-2 rounded text-slate-600 hover:bg-slate-50 font-medium text-sm transition-colors">
              <mat-icon class="text-[20px]">list_alt</mat-icon>
              Tabelas Auxiliares
            </a>
            <a href="javascript:void(0)" class="flex items-center gap-3 px-3 py-2 rounded text-slate-600 hover:bg-slate-50 font-medium text-sm transition-colors">
              <mat-icon class="text-[20px]">group</mat-icon>
              Usuários e Permissões
            </a>
            <a href="javascript:void(0)" class="flex items-center gap-3 px-3 py-2 rounded text-slate-600 hover:bg-slate-50 font-medium text-sm transition-colors">
              <mat-icon class="text-[20px]">api</mat-icon>
              Integrações (APIs)
            </a>
            <a href="javascript:void(0)" class="flex items-center gap-3 px-3 py-2 rounded text-slate-600 hover:bg-slate-50 font-medium text-sm transition-colors">
              <mat-icon class="text-[20px]">notifications</mat-icon>
              Notificações
            </a>
            <a href="javascript:void(0)" class="flex items-center gap-3 px-3 py-2 rounded text-slate-600 hover:bg-slate-50 font-medium text-sm transition-colors">
              <mat-icon class="text-[20px]">security</mat-icon>
              Segurança e Logs
            </a>
          </nav>
        </div>

        <div class="card col-span-12 md:col-span-9 bg-white">
          <div class="max-w-2xl">
            <h3 class="text-lg font-bold text-slate-800 mb-6">Dados da Empresa</h3>
            
            <form [formGroup]="form" (ngSubmit)="salvar()" class="space-y-5">
              <div class="grid grid-cols-2 gap-5">
                <div class="col-span-2">
                  <label for="razaoSocial" class="block text-sm font-medium text-slate-700 mb-1">Razão Social</label>
                  <input type="text" id="razaoSocial" formControlName="razaoSocial" class="w-full border border-slate-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500">
                </div>
                
                <div>
                  <label for="cnpj" class="block text-sm font-medium text-slate-700 mb-1">CNPJ</label>
                  <input type="text" id="cnpj" formControlName="cnpj" class="w-full border border-slate-200 rounded-md px-3 py-2 text-sm font-mono focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500">
                </div>

                <div>
                  <label for="inscricaoEstadual" class="block text-sm font-medium text-slate-700 mb-1">Inscrição Estadual</label>
                  <input type="text" id="inscricaoEstadual" formControlName="inscricaoEstadual" class="w-full border border-slate-200 rounded-md px-3 py-2 text-sm font-mono focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500">
                </div>

                <div class="col-span-2">
                  <label for="endereco" class="block text-sm font-medium text-slate-700 mb-1">Endereço Principal</label>
                  <input type="text" id="endereco" formControlName="endereco" class="w-full border border-slate-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500">
                </div>
              </div>

              <div class="pt-5 mt-5 border-t border-slate-100 flex justify-end gap-3">
                <button type="button" (click)="resetForm()" class="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                  Cancelar
                </button>
                <button type="submit" class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 border border-transparent rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                  Salvar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>

      </div>
    </div>
  `
})
export class ConfiguracoesComponent {
  private fb = inject(FormBuilder);
  private engine = inject(SettingsEngine);

  form: FormGroup = this.fb.group({
    razaoSocial: [this.engine.config().razaoSocial],
    cnpj: [this.engine.config().cnpj],
    inscricaoEstadual: [this.engine.config().inscricaoEstadual],
    endereco: [this.engine.config().endereco]
  });

  salvar() {
    if (this.form.valid) {
      this.engine.updateConfig(this.form.value);
    }
  }

  resetForm() {
    this.form.patchValue(this.engine.config());
  }
}
