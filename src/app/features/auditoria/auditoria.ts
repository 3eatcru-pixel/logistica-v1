import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AuditoriaEngine, FaturaFrete } from '../../engines/auditoria.engine';
import { NotificationEngine } from '../../engines/notification.engine';
import { PageHeaderComponent, StatCardComponent } from '../../shared/components';

@Component({
  selector: 'app-auditoria',
  standalone: true,
  imports: [CommonModule, MatIconModule, ReactiveFormsModule, PageHeaderComponent, StatCardComponent],
  template: `
    <div class="flex flex-col h-full space-y-6">
      <app-page-header title="Auditoria e Glosas" subtitle="Conferência de faturas de frete e aplicação de glosas.">
      </app-page-header>

      <div class="geo-grid flex-1 !p-0 !h-auto">
        <app-stat-card class="col-span-12 md:col-span-4"
          title="Pendentes de Análise"
          [value]="faturasEmAnalise().length"
          icon="hourglass_empty"
          colorClass="bg-amber-100 text-amber-600"
          trend="Aguardando conferência"
          trendDirection="neutral">
        </app-stat-card>

        <app-stat-card class="col-span-12 md:col-span-4"
          title="Glosadas"
          [value]="faturasGlosadas().length"
          icon="gavel"
          colorClass="bg-rose-100 text-rose-600"
          valueClass="text-rose-600"
          trend="Com divergências"
          trendDirection="neutral">
        </app-stat-card>

        <app-stat-card class="col-span-12 md:col-span-4"
          title="Aprovadas"
          [value]="faturasAprovadas().length"
          icon="check_circle"
          colorClass="bg-emerald-100 text-emerald-600"
          trend="Valores corretos"
          trendDirection="neutral">
        </app-stat-card>
      </div>

      @if (faturaSelecionada()) {
        <div class="bg-white border border-rose-200 rounded-xl p-6 shadow-sm">
          <div class="flex items-center justify-between mb-4 border-b border-slate-100 pb-4">
            <h3 class="font-bold text-slate-800 flex items-center gap-2">
              <mat-icon class="text-rose-500">gavel</mat-icon>
              Aplicar Glosa: {{ faturaSelecionada()?.conhecimento }}
            </h3>
            <button (click)="faturaSelecionada.set(null)" class="text-slate-400 hover:text-slate-600">
              <mat-icon>close</mat-icon>
            </button>
          </div>
          
          <div class="mb-4 text-sm text-slate-600">
            <p><strong>Valor Previsto:</strong> {{ faturaSelecionada()?.valorPrevisto | currency:'BRL' }}</p>
            <p><strong>Valor Cobrado:</strong> <span class="text-rose-600 font-bold">{{ faturaSelecionada()?.valorCobrado | currency:'BRL' }}</span></p>
            <p class="mt-2 text-xs text-slate-500">Diferença de {{ (faturaSelecionada()?.valorCobrado || 0) - (faturaSelecionada()?.valorPrevisto || 0) | currency:'BRL' }}</p>
          </div>

          <form [formGroup]="glosaForm" (ngSubmit)="confirmarGlosa()" class="space-y-4">
            <div>
              <label for="motivoGlosa" class="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Motivo da Glosa</label>
              <textarea id="motivoGlosa" formControlName="motivo" rows="3" class="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500" placeholder="Ex: Cobrança indevida de estadia..."></textarea>
            </div>
            
            <div class="flex justify-end gap-2 pt-2">
              <button type="button" (click)="faturaSelecionada.set(null)" class="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50">Cancelar</button>
              <button type="submit" [disabled]="glosaForm.invalid" class="px-4 py-2 text-sm font-medium text-white bg-rose-600 rounded-lg hover:bg-rose-700 disabled:opacity-50">
                Confirmar Glosa
              </button>
            </div>
          </form>
        </div>
      }

      <div class="card !p-0 overflow-hidden">
        <div class="p-5 border-b border-slate-100 flex justify-between items-center bg-white">
          <h3 class="font-bold text-slate-800">Faturas e Conhecimentos</h3>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-left text-sm bg-white">
            <thead class="text-xs text-slate-400 uppercase font-bold border-b bg-slate-50">
              <tr class="h-10">
                <th class="px-4">Documento</th>
                <th>Transportadora</th>
                <th>Previsto</th>
                <th>Cobrado</th>
                <th class="text-center">Status</th>
                <th class="text-right px-4">Ações</th>
              </tr>
            </thead>
            <tbody>
              @for (f of faturas(); track f.id) {
                <tr class="border-b h-14 text-slate-600 hover:bg-slate-50" [class.bg-rose-50]="f.status === 'Glosada'">
                  <td class="px-4 font-mono font-medium text-indigo-600">{{ f.conhecimento }}</td>
                  <td>{{ f.transportadora }}</td>
                  <td>{{ f.valorPrevisto | currency:'BRL' }}</td>
                  <td [class.text-rose-600]="f.valorCobrado > f.valorPrevisto && f.status !== 'Glosada'" 
                      [class.font-bold]="f.valorCobrado > f.valorPrevisto">
                    {{ f.valorCobrado | currency:'BRL' }}
                  </td>
                  <td class="text-center">
                    <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider"
                          [class.bg-amber-100]="f.status === 'Em Análise'"
                          [class.text-amber-700]="f.status === 'Em Análise'"
                          [class.bg-emerald-100]="f.status === 'Aprovada'"
                          [class.text-emerald-700]="f.status === 'Aprovada'"
                          [class.bg-rose-100]="f.status === 'Glosada'"
                          [class.text-rose-700]="f.status === 'Glosada'">
                      {{ f.status }}
                    </span>
                  </td>
                  <td class="text-right px-4">
                    @if (f.status === 'Em Análise') {
                      <div class="flex items-center justify-end gap-2">
                        <button (click)="aprovar(f.id)" class="text-emerald-600 hover:bg-emerald-50 p-1.5 rounded" title="Aprovar">
                          <mat-icon class="text-sm">check_circle</mat-icon>
                        </button>
                        <button (click)="abrirGlosa(f)" class="text-rose-600 hover:bg-rose-50 p-1.5 rounded" title="Glosar">
                          <mat-icon class="text-sm">gavel</mat-icon>
                        </button>
                      </div>
                    } @else if (f.status === 'Glosada') {
                       <button class="text-slate-400 hover:text-slate-600" [title]="f.motivoGlosa">
                         <mat-icon class="text-sm">info</mat-icon>
                       </button>
                    }
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="6" class="text-center py-8 text-slate-400">Nenhuma fatura registrada.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class AuditoriaComponent {
  engine = inject(AuditoriaEngine);
  notifications = inject(NotificationEngine);
  private fb = inject(FormBuilder);

  faturas = computed(() => this.engine.faturas());
  faturasEmAnalise = computed(() => this.faturas().filter(f => f.status === 'Em Análise'));
  faturasGlosadas = computed(() => this.faturas().filter(f => f.status === 'Glosada'));
  faturasAprovadas = computed(() => this.faturas().filter(f => f.status === 'Aprovada'));

  faturaSelecionada = signal<FaturaFrete | null>(null);

  glosaForm = this.fb.group({
    motivo: ['', [Validators.required, Validators.minLength(10)]]
  });

  aprovar(id: string) {
    this.engine.aprovarFatura(id);
    this.notifications.notify({
      title: 'Fatura Aprovada',
      message: 'A fatura foi aprovada e liberada para pagamento.',
      type: 'Success'
    });
  }

  abrirGlosa(fatura: FaturaFrete) {
    this.faturaSelecionada.set(fatura);
    this.glosaForm.reset();
  }

  confirmarGlosa() {
    if (this.glosaForm.valid && this.faturaSelecionada()) {
      const id = this.faturaSelecionada()!.id;
      const motivo = this.glosaForm.value.motivo || '';
      
      this.engine.aplicarGlosa(id, motivo);
      this.notifications.notify({
        title: 'Glosa Aplicada',
        message: 'A fatura foi glosada com sucesso.',
        type: 'Success'
      });
      this.faturaSelecionada.set(null);
    }
  }
}
