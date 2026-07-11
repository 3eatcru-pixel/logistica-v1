import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { DriverEngine, Driver } from '../../engines/driver.engine';
import { NotificationEngine } from '../../engines/notification.engine';
import { PageHeaderComponent, StatCardComponent } from '../../shared/components';

@Component({
  selector: 'app-motoristas',
  standalone: true,
  imports: [CommonModule, MatIconModule, ReactiveFormsModule, PageHeaderComponent, StatCardComponent],
  template: `
    <div class="flex flex-col h-full space-y-6">
      <app-page-header title="Motoristas" subtitle="Gestão de equipe de condutores e habilitações.">
        <button (click)="isFormOpen.set(true)" class="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium text-sm hover:bg-indigo-700 transition-colors inline-flex items-center gap-2">
          <mat-icon class="text-sm">person_add</mat-icon> Novo Motorista
        </button>
      </app-page-header>

      @if (isFormOpen()) {
        <div class="bg-white border border-indigo-100 rounded-xl p-6 shadow-sm mb-6">
          <div class="flex items-center justify-between mb-4 border-b border-slate-100 pb-4">
            <h3 class="font-bold text-slate-800 flex items-center gap-2">
              <mat-icon class="text-indigo-500">badge</mat-icon>
              Cadastro de Motorista
            </h3>
            <button (click)="isFormOpen.set(false)" class="text-slate-400 hover:text-slate-600">
              <mat-icon>close</mat-icon>
            </button>
          </div>
          <form [formGroup]="driverForm" (ngSubmit)="salvar()" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div class="md:col-span-2">
                <label for="name" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Nome Completo</label>
                <input id="name" type="text" formControlName="name" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
              </div>
              <div>
                <label for="cnh" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">CNH</label>
                <input id="cnh" type="text" formControlName="cnh" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500">
              </div>
              <div>
                <label for="category" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Categoria CNH</label>
                <select id="category" formControlName="category" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 bg-white">
                  <option value="B">B</option>
                  <option value="C">C</option>
                  <option value="D">D</option>
                  <option value="E">E</option>
                </select>
              </div>
            </div>
            <div class="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button type="button" (click)="isFormOpen.set(false)" class="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50">
                Cancelar
              </button>
              <button type="submit" [disabled]="driverForm.invalid" class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50">
                Salvar Motorista
              </button>
            </div>
          </form>
        </div>
      }

      <div class="geo-grid flex-1 !p-0 !h-auto">
        <app-stat-card class="col-span-12 md:col-span-4"
          title="Total de Motoristas"
          [value]="drivers().length"
          icon="group"
          colorClass="bg-indigo-100 text-indigo-600"
          trend="Cadastrados no sistema"
          trendDirection="neutral">
        </app-stat-card>

        <app-stat-card class="col-span-12 md:col-span-4"
          title="Disponíveis"
          [value]="driversDisponiveis().length"
          icon="check_circle"
          colorClass="bg-emerald-100 text-emerald-600"
          valueClass="text-emerald-600"
          trend="Prontos para alocação"
          trendDirection="neutral">
        </app-stat-card>

        <app-stat-card class="col-span-12 md:col-span-4"
          title="Em Viagem"
          [value]="driversEmViagem().length"
          icon="local_shipping"
          colorClass="bg-amber-100 text-amber-600"
          trend="Atualmente em rota"
          trendDirection="neutral">
        </app-stat-card>
      </div>

      <div class="card !p-0 overflow-hidden">
        <div class="p-5 border-b border-slate-100 flex justify-between items-center bg-white">
          <h3 class="font-bold text-slate-800">Equipe</h3>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm bg-white">
            <thead class="text-xs text-slate-400 uppercase font-bold border-b bg-slate-50">
              <tr class="h-10">
                <th class="px-4">Nome</th>
                <th>CNH</th>
                <th>Categoria</th>
                <th class="text-center">Status</th>
                <th class="text-right px-4">Ações</th>
              </tr>
            </thead>
            <tbody>
              @for (d of drivers(); track d.id) {
                <tr class="border-b h-14 text-slate-600 hover:bg-slate-50 transition-colors">
                  <td class="px-4 font-medium text-slate-900 flex items-center gap-3">
                    <div class="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs">
                      {{ d.name.charAt(0) }}
                    </div>
                    {{ d.name }}
                  </td>
                  <td class="font-mono text-xs">{{ d.cnh }}</td>
                  <td><span class="px-2 py-1 bg-slate-100 text-slate-700 rounded font-bold">{{ d.category }}</span></td>
                  <td class="text-center">
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"
                          [class.bg-emerald-100]="d.status === 'Disponível'"
                          [class.text-emerald-700]="d.status === 'Disponível'"
                          [class.bg-amber-100]="d.status === 'Em Viagem'"
                          [class.text-amber-700]="d.status === 'Em Viagem'"
                          [class.bg-slate-100]="d.status === 'Férias/Afastado'"
                          [class.text-slate-700]="d.status === 'Férias/Afastado'">
                      {{ d.status }}
                    </span>
                  </td>
                  <td class="text-right px-4">
                    <select (change)="updateStatus(d.id, $event)" class="text-xs border border-slate-200 rounded p-1 focus:outline-none focus:border-indigo-500 bg-white">
                      <option value="Disponível" [selected]="d.status === 'Disponível'">Disponível</option>
                      <option value="Em Viagem" [selected]="d.status === 'Em Viagem'">Em Viagem</option>
                      <option value="Férias/Afastado" [selected]="d.status === 'Férias/Afastado'">Férias</option>
                    </select>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="5" class="text-center py-8 text-slate-400">Nenhum motorista registrado.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class MotoristasComponent {
  engine = inject(DriverEngine);
  notifications = inject(NotificationEngine);
  private fb = inject(FormBuilder);

  isFormOpen = signal(false);

  driverForm = this.fb.group({
    name: ['', Validators.required],
    cnh: ['', Validators.required],
    category: ['E', Validators.required]
  });

  drivers = computed(() => this.engine.drivers());
  driversDisponiveis = computed(() => this.drivers().filter(d => d.status === 'Disponível'));
  driversEmViagem = computed(() => this.drivers().filter(d => d.status === 'Em Viagem'));

  salvar() {
    if (this.driverForm.valid) {
      this.engine.addDriver({
        name: this.driverForm.value.name || '',
        cnh: this.driverForm.value.cnh || '',
        category: this.driverForm.value.category || 'E',
        status: 'Disponível'
      });
      this.notifications.notify({
        title: 'Sucesso',
        message: 'Motorista cadastrado com sucesso.',
        type: 'Success'
      });
      this.driverForm.reset({ category: 'E' });
      this.isFormOpen.set(false);
    }
  }

  updateStatus(id: string, event: Event) {
    const status = (event.target as HTMLSelectElement).value as Driver['status'];
    this.engine.updateStatus(id, status);
    this.notifications.notify({
      title: 'Status Atualizado',
      message: 'O status do motorista foi atualizado.',
      type: 'Info'
    });
  }
}
