import { Component, ChangeDetectionStrategy, inject, signal, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { FleetEngine } from '../../engines/fleet.engine';
import { DriverEngine } from '../../engines/driver.engine';
import { NotificationEngine } from '../../engines/notification.engine';

@Component({
  selector: 'app-upload-fleet-modal',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 animate-fadeIn"
         id="upload-modal-overlay">
      <div class="bg-white rounded-2xl shadow-xl border border-slate-200 w-full max-w-lg overflow-hidden flex flex-col"
           id="upload-modal-content">
        <!-- Header -->
        <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div class="flex items-center gap-2">
            <div class="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
              <mat-icon class="text-sm shrink-0">publish</mat-icon>
            </div>
            <div>
              <h3 class="font-bold text-slate-800 text-sm">Importar Dados de Frota (CSV)</h3>
              <p class="text-[11px] text-slate-500 mt-0.5">Importe múltiplos veículos e motoristas simultaneamente</p>
            </div>
          </div>
          <button (click)="close()" class="text-slate-400 hover:text-slate-600 p-1" id="upload-modal-close-btn">
            <mat-icon class="text-sm">close</mat-icon>
          </button>
        </div>

        <!-- Body -->
        <div class="p-6 flex-1">
          <!-- Step 1: File Selection -->
          @if (step() === 'select') {
            <div 
              (dragover)="onDragOver($event)"
              (dragleave)="onDragLeave($event)"
              (drop)="onDrop($event)"
              [class.border-indigo-400]="isDragging()"
              [class.bg-indigo-50/30]="isDragging()"
              class="border-2 border-dashed border-slate-200 hover:border-indigo-400 rounded-xl p-8 text-center transition-all cursor-pointer flex flex-col items-center justify-center relative group"
              id="csv-drop-zone">
              
              <input type="file" 
                     accept=".csv" 
                     class="absolute inset-0 opacity-0 cursor-pointer" 
                     (change)="onFileSelected($event)"
                     id="csv-file-input">

              <div class="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                <mat-icon class="text-lg">cloud_upload</mat-icon>
              </div>
              <p class="text-xs font-bold text-slate-800">Arraste seu arquivo CSV aqui ou clique para procurar</p>
              <p class="text-[10px] text-slate-400 mt-1">Apenas arquivos .csv com codificação UTF-8 (máximo de 5MB)</p>

              <!-- Example Format Helper -->
              <div class="mt-6 w-full max-w-xs bg-slate-50 border border-slate-100 rounded-lg p-2.5 text-left">
                <p class="text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1">
                  <mat-icon class="text-[10px] text-indigo-500">info</mat-icon>
                  Modelo Esperado:
                </p>
                <code class="text-[9px] text-slate-500 block font-mono bg-white p-1.5 rounded border border-slate-100/60 leading-normal">
                  tipo,identificador,modelo,detalhes<br>
                  VEICULO,KRA-8J92,Volvo FH 460,185000<br>
                  MOTORISTA,Carlos Silva,12345678901,E
                </code>
              </div>
            </div>
          }

          <!-- Step 2: Processing -->
          @if (step() === 'processing') {
            <div class="space-y-6" id="upload-processing-container">
              <div class="flex items-center gap-3">
                <div class="animate-spin text-indigo-600 shrink-0">
                  <mat-icon>sync</mat-icon>
                </div>
                <div class="min-w-0 flex-1">
                  <p class="text-xs font-bold text-slate-800">Processando planilha...</p>
                  <p class="text-[10px] text-slate-500 truncate mt-0.5">Lendo arquivo: <span class="font-mono text-slate-600">{{ fileName() }}</span></p>
                </div>
                <span class="text-xs font-mono font-bold text-indigo-600">{{ progress() }}%</span>
              </div>

              <!-- Progress Bar -->
              <div class="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div class="bg-indigo-600 h-full rounded-full transition-all duration-150" [style.width.%]="progress()"></div>
              </div>

              <!-- Console logs representing live parsing -->
              <div class="bg-slate-900 rounded-xl p-3 font-mono text-[9px] text-indigo-300 space-y-1.5 h-36 overflow-y-auto" id="upload-console">
                @for (log of consoleLogs(); track $index) {
                  <div class="flex items-start gap-1.5">
                    <span class="text-indigo-500 select-none">&gt;</span>
                    <span class="flex-1 text-slate-300">{{ log }}</span>
                  </div>
                }
              </div>
            </div>
          }

          <!-- Step 3: Finished -->
          @if (step() === 'done') {
            <div class="text-center py-4 space-y-5" id="upload-done-container">
              <div class="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-2xs">
                <mat-icon class="text-xl">check_circle</mat-icon>
              </div>

              <div>
                <h4 class="text-sm font-bold text-slate-800">Processamento Concluído com Sucesso!</h4>
                <p class="text-[11px] text-slate-500 mt-1">Os dados do arquivo <span class="font-mono text-slate-600">{{ fileName() }}</span> foram importados.</p>
              </div>

              <div class="grid grid-cols-3 gap-3 max-w-sm mx-auto">
                <div class="bg-slate-50 border border-slate-150 rounded-lg p-2.5 text-center">
                  <p class="text-[10px] text-slate-400 font-medium">Veículos</p>
                  <p class="text-base font-bold text-indigo-600 font-mono mt-0.5">+2</p>
                </div>
                <div class="bg-slate-50 border border-slate-150 rounded-lg p-2.5 text-center">
                  <p class="text-[10px] text-slate-400 font-medium">Motoristas</p>
                  <p class="text-base font-bold text-emerald-600 font-mono mt-0.5">+1</p>
                </div>
                <div class="bg-slate-50 border border-slate-150 rounded-lg p-2.5 text-center">
                  <p class="text-[10px] text-slate-400 font-medium">Erros</p>
                  <p class="text-base font-bold text-rose-500 font-mono mt-0.5">0</p>
                </div>
              </div>

              <div class="bg-indigo-50/50 border border-indigo-100/60 rounded-xl p-3 text-left max-w-sm mx-auto">
                <p class="text-[10px] font-bold text-indigo-800 flex items-center gap-1 mb-1">
                  <mat-icon class="text-[11px]">local_shipping</mat-icon> Novidades da Frota:
                </p>
                <ul class="text-[9.5px] text-slate-600 space-y-1 list-disc list-inside">
                  <li>Veículo <span class="font-mono font-bold">KRA-8J92</span> (Volvo FH 460) foi adicionado</li>
                  <li>Veículo <span class="font-mono font-bold">PTY-3B12</span> (Scania R450) foi adicionado</li>
                  <li>Motorista <span class="font-bold">Carlos Silva</span> (CNH Cat. E) foi cadastrado</li>
                </ul>
              </div>
            </div>
          }
        </div>

        <!-- Footer -->
        <div class="px-6 py-3.5 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-2">
          @if (step() === 'select') {
            <button (click)="close()" class="px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-150 transition-colors bg-white border border-slate-200">
              Cancelar
            </button>
          } @else if (step() === 'processing') {
            <button disabled class="px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-400 bg-slate-100 cursor-not-allowed">
              Aguarde...
            </button>
          } @else if (step() === 'done') {
            <button (click)="close()" class="px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-2xs transition-colors">
              Concluir
            </button>
          }
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class UploadFleetModalComponent {
  private fleetEngine = inject(FleetEngine);
  private driverEngine = inject(DriverEngine);
  private notificationEngine = inject(NotificationEngine);

  closeModal = output<void>();

  step = signal<'select' | 'processing' | 'done'>('select');
  isDragging = signal<boolean>(false);
  fileName = signal<string>('');
  progress = signal<number>(0);
  consoleLogs = signal<string[]>([]);

  close() {
    this.closeModal.emit();
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragging.set(true);
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.isDragging.set(false);
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragging.set(false);
    
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.handleFile(files[0]);
    }
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.handleFile(input.files[0]);
    }
  }

  private handleFile(file: File) {
    // Check if CSV extension
    if (!file.name.toLowerCase().endsWith('.csv')) {
      this.notificationEngine.notify({
        title: 'Arquivo Inválido',
        message: 'Por favor, envie um arquivo com extensão .csv.',
        type: 'Error'
      });
      return;
    }

    this.fileName.set(file.name);
    this.startSimulation();
  }

  private startSimulation() {
    this.step.set('processing');
    this.progress.set(0);
    this.consoleLogs.set([
      'Iniciando leitura do arquivo CSV...',
      'Validando cabeçalho e estrutura das colunas...',
      'Estrutura OK: tipo, identificador, modelo, detalhes.'
    ]);

    const simSteps = [
      { progress: 15, delay: 500, log: 'Analisando registros da linha 2: VEICULO - KRA-8J92' },
      { progress: 30, delay: 1000, log: 'Registro 1 pré-validado. Modelo: Volvo FH 460.' },
      { progress: 50, delay: 1500, log: 'Analisando registros da linha 3: VEICULO - PTY-3B12' },
      { progress: 65, delay: 2000, log: 'Registro 2 pré-validado. Modelo: Scania R450.' },
      { progress: 80, delay: 2500, log: 'Analisando registros da linha 4: MOTORISTA - Carlos Silva' },
      { progress: 90, delay: 3000, log: 'Registro 3 pré-validado. CNH: 12345678901 (Cat. E)' },
      { progress: 100, delay: 3500, log: 'Inserindo novos dados validados no banco de dados da frota...' }
    ];

    simSteps.forEach(step => {
      setTimeout(() => {
        this.progress.set(step.progress);
        this.consoleLogs.update(logs => [...logs, step.log]);
        
        if (step.progress === 100) {
          // Perform insertion of mock data into engines
          this.insertMockData();
          
          setTimeout(() => {
            this.step.set('done');
            this.notificationEngine.notify({
              title: 'Planilha Importada',
              message: '3 novos registros foram incluídos na gestão de frota.',
              type: 'Success'
            });
          }, 600);
        }
      }, step.delay);
    });
  }

  private insertMockData() {
    // Avoid double inserts or collision, check if plates already exist
    const vehicle1Exists = this.fleetEngine.vehicles().some(v => v.plate === 'KRA-8J92');
    if (!vehicle1Exists) {
      this.fleetEngine.addVehicle({
        plate: 'KRA-8J92',
        model: 'Volvo FH 460',
        mileage: 185000,
        status: 'Disponível'
      });
    }

    const vehicle2Exists = this.fleetEngine.vehicles().some(v => v.plate === 'PTY-3B12');
    if (!vehicle2Exists) {
      this.fleetEngine.addVehicle({
        plate: 'PTY-3B12',
        model: 'Scania R450',
        mileage: 220100,
        status: 'Manutenção'
      });
    }

    const driverExists = this.driverEngine.drivers().some(d => d.name === 'Carlos Silva');
    if (!driverExists) {
      this.driverEngine.addDriver({
        name: 'Carlos Silva',
        cnh: '12345678901',
        category: 'E',
        status: 'Disponível'
      });
    }
  }
}
