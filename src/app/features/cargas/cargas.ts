import { Component, ChangeDetectionStrategy, inject, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ReactiveFormsModule, FormsModule, FormBuilder, Validators } from '@angular/forms';
import { Cargo } from '../../engines/cargo.engine';
import { AppState } from '../../core/app-state';
import { CrmEngine } from '../../engines/crm.engine';
import { NotificationEngine } from '../../engines/notification.engine';
import { PageHeaderComponent, StatCardComponent } from '../../shared/components';

@Component({
  selector: 'app-cargas',
  standalone: true,
  imports: [MatIconModule, CommonModule, ReactiveFormsModule, FormsModule, PageHeaderComponent, StatCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col h-full space-y-6">
      <app-page-header title="Gestão de Cargas (TMS)" subtitle="Controle de fretes, roteirização, rastreamento e despachos.">
        <div class="flex flex-wrap gap-2">
          <button (click)="openNewForm()" class="bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium text-sm hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-sm">
            <mat-icon class="text-sm">add</mat-icon> Nova Carga
          </button>
        </div>
      </app-page-header>

      <!-- Form for New/Edit Cargo -->
      @if (isFormOpen()) {
        <div class="card p-6 bg-white border border-slate-200 rounded-xl shadow-md max-w-3xl animate-fadeIn">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-bold text-slate-800 flex items-center gap-2">
              <mat-icon class="text-indigo-600">local_shipping</mat-icon> {{ editingCargo() ? 'Editar Carga' : 'Cadastrar Nova Carga para Transporte' }}
            </h3>
            <button (click)="isFormOpen.set(false)" class="text-slate-400 hover:text-slate-600">
              <mat-icon>close</mat-icon>
            </button>
          </div>
          <form [formGroup]="cargoForm" (ngSubmit)="salvarCarga()" class="space-y-4">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="col-span-2">
                <label for="cargo-client" class="block text-sm font-medium text-slate-700 mb-1">Cliente / Destinatário</label>
                <select id="cargo-client" formControlName="client" 
                       class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-white">
                  <option value="">Selecione um cliente (CRM)...</option>
                  @for (client of clients(); track client.id) {
                    <option [value]="client.nome">{{ client.nome }} ({{ client.documento }})</option>
                  }
                </select>
                @if (cargoForm.get('client')?.touched && cargoForm.get('client')?.invalid) {
                  <p class="text-xs text-rose-500 mt-1">O cliente é obrigatório.</p>
                }
              </div>
              
              <div>
                <label for="cargo-origin" class="block text-sm font-medium text-slate-700 mb-1">Origem (UF)</label>
                <input id="cargo-origin" type="text" formControlName="origin" placeholder="Ex: SP" maxLength="2"
                       class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm uppercase focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500">
                @if (cargoForm.get('origin')?.touched && cargoForm.get('origin')?.invalid) {
                  <p class="text-xs text-rose-500 mt-1">Origem com 2 caracteres obrigatória.</p>
                }
              </div>

              <div>
                <label for="cargo-destination" class="block text-sm font-medium text-slate-700 mb-1">Destino (UF)</label>
                <input id="cargo-destination" type="text" formControlName="destination" placeholder="Ex: RJ" maxLength="2"
                       class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm uppercase focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500">
                @if (cargoForm.get('destination')?.touched && cargoForm.get('destination')?.invalid) {
                  <p class="text-xs text-rose-500 mt-1">Destino com 2 caracteres obrigatória.</p>
                }
              </div>

              <div>
                <label for="cargo-value" class="block text-sm font-medium text-slate-700 mb-1">Valor do Frete (R$)</label>
                <input id="cargo-value" type="number" formControlName="value" placeholder="Ex: 4500" 
                       class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500">
                @if (cargoForm.get('value')?.touched && cargoForm.get('value')?.invalid) {
                  <p class="text-xs text-rose-500 mt-1">Valor do frete deve ser maior que R$ 0.</p>
                }
              </div>
            </div>

            <div class="flex justify-end gap-2 pt-4 border-t border-slate-100">
              <button type="button" (click)="isFormOpen.set(false)" class="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                Cancelar
              </button>
              <button type="submit" [disabled]="cargoForm.invalid" class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                {{ editingCargo() ? 'Salvar Alterações' : 'Confirmar Cadastro' }}
              </button>
            </div>
          </form>
        </div>
      }

      <!-- Form for Dispatching Cargo -->
      @if (dispatchingCargo()) {
        <div class="card p-6 bg-white border border-slate-200 rounded-xl shadow-md max-w-xl animate-fadeIn">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-bold text-slate-800 flex items-center gap-2">
              <mat-icon class="text-indigo-600">send</mat-icon> Despachar Carga {{ dispatchingCargo()?.orderNumber }}
            </h3>
            <button (click)="dispatchingCargo.set(null)" class="text-slate-400 hover:text-slate-600">
              <mat-icon>close</mat-icon>
            </button>
          </div>
          <form [formGroup]="dispatchForm" (ngSubmit)="confirmDispatch()" class="space-y-4">
            <div>
              <label for="dispatch-vehicle" class="block text-sm font-medium text-slate-700 mb-1">Veículo Escalado</label>
              <select id="dispatch-vehicle" formControlName="vehiclePlate" 
                     class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-white">
                <option value="">Selecione um veículo disponível...</option>
                @for (v of availableVehicles(); track v.id) {
                  <option [value]="v.plate">{{ v.plate }} - {{ v.model }} (KM: {{ v.mileage }})</option>
                }
              </select>
            </div>
            
            <div>
              <label for="dispatch-driver" class="block text-sm font-medium text-slate-700 mb-1">Motorista Responsável</label>
              <select id="dispatch-driver" formControlName="driverId" 
                     class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-white">
                <option value="">Selecione um motorista disponível...</option>
                @for (d of availableDrivers(); track d.id) {
                  <option [value]="d.id">{{ d.name }} (CNH: {{ d.category }})</option>
                }
              </select>
            </div>

            <div class="flex justify-end gap-2 pt-4 border-t border-slate-100">
              <button type="button" (click)="dispatchingCargo.set(null)" class="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                Cancelar
              </button>
              <button type="submit" [disabled]="dispatchForm.invalid" class="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
                Despachar Carga
              </button>
            </div>
          </form>
        </div>
      }

      <div class="geo-grid flex-1 !p-0 !h-auto">
        <app-stat-card class="col-span-12 md:col-span-4"
          title="Entregas no Prazo (OTIF)"
          value="94.2%"
          icon="verified"
          colorClass="bg-indigo-100 text-indigo-600"
          trend="+1.1% vs mês passado"
          trendDirection="up">
        </app-stat-card>

        <app-stat-card class="col-span-12 md:col-span-4"
          title="Cargas Ativas"
          [value]="totalCargas()"
          icon="inventory_2"
          colorClass="bg-blue-100 text-blue-600"
          trend="Sendo rastreadas em tempo real"
          trendDirection="neutral">
        </app-stat-card>

        <app-stat-card class="col-span-12 md:col-span-4"
          title="Ocorrências de Transporte"
          [value]="atrasadas()"
          icon="warning"
          colorClass="bg-amber-100 text-amber-600"
          trend="Avarias, devoluções, atrasos"
          trendDirection="down">
        </app-stat-card>

        <div class="card col-span-12 !p-0 overflow-hidden">
          <div class="p-5 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white">
            <h3 class="font-bold text-slate-800">Cargas e Viagens Ativas</h3>
            <div class="flex w-full md:w-auto gap-2">
              <div class="relative w-full md:w-[320px]">
                <span class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                  <mat-icon class="text-sm">search</mat-icon>
                </span>
                <input type="text" [value]="searchQuery()" (input)="searchQuery.set($any($event.target).value)" 
                       placeholder="Buscar CT-e, Cliente, Rota ou Placa..." 
                       class="w-full border border-slate-200 rounded-lg pl-9 pr-3 py-1.5 text-sm focus:outline-none focus:border-indigo-500">
              </div>
            </div>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-sm bg-white">
              <thead class="text-xs text-slate-400 uppercase font-bold border-b bg-slate-50">
                <tr class="h-10">
                  <th class="px-4">ID / CT-e</th>
                  <th>Cliente</th>
                  <th>Origem &rarr; Destino</th>
                  <th>Valor Frete</th>
                  <th>Veículo / Despacho</th>
                  <th class="text-center px-4">Status / Rastreio</th>
                  <th class="text-right px-4">Ações</th>
                </tr>
              </thead>
              <tbody>
                @for (cargo of filteredCargas(); track cargo.id) {
                  <tr class="border-b h-14 text-slate-600 hover:bg-slate-50">
                    <td class="px-4 font-mono font-medium text-slate-900">{{ cargo.orderNumber }}</td>
                    <td class="font-medium">{{ cargo.client }}</td>
                    <td>
                      <span class="font-semibold text-slate-700">{{ cargo.origin }}</span> 
                      <span class="text-slate-400">&rarr;</span> 
                      <span class="font-semibold text-slate-700">{{ cargo.destination }}</span>
                    </td>
                    <td>{{ cargo.value | currency:'BRL':'symbol':'1.2-2' }}</td>
                    <td>
                      @if (cargo.vehiclePlate) {
                        <div class="flex flex-col gap-1">
                          <span class="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2.5 py-1 rounded-lg w-fit">
                            {{ cargo.vehiclePlate }}
                          </span>
                        </div>
                      } @else {
                        <button (click)="openDispatchForm(cargo)" class="text-xs font-semibold text-indigo-600 bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-colors flex items-center gap-1">
                          <mat-icon class="text-[14px]">send</mat-icon> Despachar
                        </button>
                      }
                    </td>
                    <td class="text-center px-4">
                      <div class="flex items-center justify-center gap-2">
                        @switch (cargo.status) {
                          @case ('Em Rota') {
                            <span class="px-2 py-1 bg-blue-100 text-blue-700 rounded text-[10px] font-bold uppercase tracking-wider">Em Rota</span>
                          }
                          @case ('Atrasado') {
                            <span class="px-2 py-1 bg-rose-100 text-rose-700 rounded text-[10px] font-bold uppercase tracking-wider">Atrasado</span>
                          }
                          @case ('Aguard. Embarque') {
                            <span class="px-2 py-1 bg-slate-100 text-slate-600 rounded text-[10px] font-bold uppercase tracking-wider">Aguard. Embarque</span>
                          }
                          @case ('Entregue') {
                            <span class="px-2 py-1 bg-green-100 text-green-700 rounded text-[10px] font-bold uppercase tracking-wider">Entregue</span>
                          }
                        }
                        @if (cargo.status === 'Em Rota') {
                          <mat-icon class="text-indigo-500 text-[16px] animate-pulse">gps_fixed</mat-icon>
                        }
                      </div>
                    </td>
                    <td class="text-right px-4">
                      <div class="flex items-center justify-end gap-1">
                        <button (click)="openEditForm(cargo)" class="text-slate-400 hover:text-indigo-600 p-1 rounded hover:bg-slate-100 transition-colors" title="Editar">
                          <mat-icon class="text-sm">edit</mat-icon>
                        </button>
                        @if (cargo.status !== 'Entregue' && cargo.status !== 'Aguard. Embarque') {
                          <button (click)="concludeCargo(cargo)" class="text-slate-400 hover:text-green-600 p-1 rounded hover:bg-slate-100 transition-colors" title="Confirmar Entrega">
                            <mat-icon class="text-sm">check_circle</mat-icon>
                          </button>
                        }
                        @if (cargo.status === 'Em Rota') {
                          <button (click)="registerIncident(cargo)" class="text-slate-400 hover:text-rose-600 p-1 rounded hover:bg-slate-100 transition-colors" title="Registrar Atraso">
                            <mat-icon class="text-sm">report_problem</mat-icon>
                          </button>
                        }
                      </div>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="7" class="text-center py-8 text-slate-400">Nenhuma carga encontrada para os critérios de pesquisa.</td>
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
export class CargasComponent {
  appState = inject(AppState);
  crmEngine = inject(CrmEngine);
  notifications = inject(NotificationEngine);
  private fb = inject(FormBuilder);

  isFormOpen = signal(false);
  editingCargo = signal<Cargo | null>(null);
  searchQuery = signal('');

  dispatchingCargo = signal<Cargo | null>(null);

  cargoForm = this.fb.group({
    client: ['', Validators.required],
    origin: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(2)]],
    destination: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(2)]],
    value: [1500, [Validators.required, Validators.min(1)]]
  });

  dispatchForm = this.fb.group({
    vehiclePlate: ['', Validators.required],
    driverId: ['', Validators.required]
  });

  totalCargas = computed(() => this.appState.totalCargoes());
  atrasadas = computed(() => this.appState.delayedCargoes().length);

  availableVehicles = computed(() => 
    this.appState.availableVehicles()
  );

  availableDrivers = computed(() => 
    this.appState.drivers().filter(d => d.status === 'Disponível')
  );

  clients = computed(() => 
    this.crmEngine.parceiros().filter(p => p.tipo === 'Cliente')
  );

  filteredCargas = computed(() => {
    const query = this.searchQuery().toLowerCase().trim();
    const list = this.appState.cargas();
    if (!query) return list;
    return list.filter(c => 
      c.orderNumber.toLowerCase().includes(query) ||
      c.client.toLowerCase().includes(query) ||
      c.origin.toLowerCase().includes(query) ||
      c.destination.toLowerCase().includes(query) ||
      (c.vehiclePlate && c.vehiclePlate.toLowerCase().includes(query))
    );
  });

  openNewForm() {
    this.editingCargo.set(null);
    this.cargoForm.reset({ value: 1500 });
    this.isFormOpen.set(true);
  }

  openEditForm(cargo: Cargo) {
    this.editingCargo.set(cargo);
    this.cargoForm.patchValue({
      client: cargo.client,
      origin: cargo.origin,
      destination: cargo.destination,
      value: cargo.value
    });
    this.isFormOpen.set(true);
  }

  salvarCarga() {
    if (this.cargoForm.valid) {
      const rawVal = this.cargoForm.value;
      const cargoEditing = this.editingCargo();
      if (cargoEditing) {
        this.appState.updateCargo(cargoEditing.id, {
          client: rawVal.client || 'Sem Nome',
          origin: (rawVal.origin || 'SP').toUpperCase(),
          destination: (rawVal.destination || 'RJ').toUpperCase(),
          value: rawVal.value || 0
        });
        this.notifications.notify({
          title: 'Carga Atualizada',
          message: 'As informações da carga foram atualizadas.',
          type: 'Success'
        });
      } else {
        this.appState.addCargo({
          client: rawVal.client || 'Sem Nome',
          origin: (rawVal.origin || 'SP').toUpperCase(),
          destination: (rawVal.destination || 'RJ').toUpperCase(),
          status: 'Aguard. Embarque',
          value: rawVal.value || 0
        });
        this.notifications.notify({
          title: 'Carga Cadastrada',
          message: 'Nova carga cadastrada com sucesso e aguardando embarque.',
          type: 'Success'
        });
      }
      this.cargoForm.reset({ value: 1500 });
      this.editingCargo.set(null);
      this.isFormOpen.set(false);
    }
  }

  openDispatchForm(cargo: Cargo) {
    this.dispatchingCargo.set(cargo);
    this.dispatchForm.reset();
  }

  confirmDispatch() {
    if (this.dispatchForm.valid) {
      const cargo = this.dispatchingCargo();
      if (!cargo) return;

      const { vehiclePlate, driverId } = this.dispatchForm.value;
      if (vehiclePlate && driverId) {
        this.appState.dispatchCargo(cargo.id, vehiclePlate, driverId);

        this.notifications.notify({
          title: 'Carga Despachada',
          message: `Carga vinculada à placa ${vehiclePlate} e iniciada em rota de transporte.`,
          type: 'Info'
        });

        this.dispatchingCargo.set(null);
      }
    }
  }

  registerIncident(cargo: Cargo) {
    this.appState.registerCargoIncident(cargo.id);
    this.notifications.notify({
      title: 'Alerta de Atraso',
      message: `A carga ${cargo.orderNumber} para ${cargo.destination} foi marcada como ATRASADA.`,
      type: 'Warning'
    });
  }

  concludeCargo(cargo: Cargo) {
    this.appState.concludeCargo(cargo.id);

    this.notifications.notify({
      title: 'Entrega Confirmada',
      message: `Viagem do pedido ${cargo.orderNumber} concluída com sucesso. Veículo liberado.`,
      type: 'Success'
    });
  }
}

