import { Component, computed, inject, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { IaEngine } from '../../engines/ia.engine';
import { PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'app-ia',
  standalone: true,
  imports: [CommonModule, MatIconModule, FormsModule, PageHeaderComponent],
  template: `
    <div class="flex flex-col h-[calc(100vh-64px-3rem)] space-y-4">
      <app-page-header title="Co-piloto IA" subtitle="Assistente virtual inteligente para operações logísticas." [customIcon]="'psychology'"></app-page-header>

      <div class="flex-1 card !p-0 overflow-hidden flex flex-col bg-slate-50 border border-slate-200 shadow-sm relative">
        <div class="flex-1 overflow-y-auto p-4 md:p-6 space-y-6" #scrollContainer>
          @for (msg of messages(); track msg.id) {
            <div class="flex gap-3 md:gap-4" [class.flex-row-reverse]="msg.role === 'user'">
              <div class="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-1"
                   [class.bg-indigo-600]="msg.role === 'assistant'" [class.text-white]="msg.role === 'assistant'"
                   [class.bg-slate-200]="msg.role === 'user'" [class.text-slate-600]="msg.role === 'user'">
                <mat-icon class="text-[18px] w-[18px] h-[18px]">{{ msg.role === 'assistant' ? 'smart_toy' : 'person' }}</mat-icon>
              </div>
              <div class="max-w-[85%] md:max-w-[75%] rounded-2xl p-4 shadow-sm"
                   [class.bg-white]="msg.role === 'assistant'" [class.border]="msg.role === 'assistant'" [class.border-slate-200]="msg.role === 'assistant'" [class.text-slate-700]="msg.role === 'assistant'"
                   [class.bg-indigo-100]="msg.role === 'user'" [class.text-indigo-900]="msg.role === 'user'">
                <p class="text-sm whitespace-pre-wrap leading-relaxed">{{ msg.content }}</p>
                <span class="text-[10px] opacity-60 mt-2 block font-medium" [class.text-right]="msg.role === 'user'">{{ msg.timestamp | date:'shortTime' }}</span>
              </div>
            </div>
          }
          
          @if (isTyping()) {
            <div class="flex gap-3 md:gap-4">
              <div class="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0 mt-1">
                <mat-icon class="text-[18px] w-[18px] h-[18px]">smart_toy</mat-icon>
              </div>
              <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center gap-2">
                <div class="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style="animation-delay: 0ms"></div>
                <div class="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style="animation-delay: 150ms"></div>
                <div class="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style="animation-delay: 300ms"></div>
              </div>
            </div>
          }
        </div>
        
        <div class="p-4 bg-white border-t border-slate-200 shrink-0">
          <form (ngSubmit)="enviarMensagem()" class="relative flex items-center">
            <input type="text" [(ngModel)]="prompt" name="prompt"
                   placeholder="Pergunte sobre rotas, custos, manutenções..." 
                   class="w-full bg-slate-50 border border-slate-200 rounded-full pl-5 pr-14 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner"
                   [disabled]="isTyping()" autocomplete="off">
            <button type="submit" [disabled]="!prompt.trim() || isTyping()" 
                    class="absolute right-2 w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:bg-slate-300 focus:outline-none">
              <mat-icon class="text-[20px] w-[20px] h-[20px] ml-1">send</mat-icon>
            </button>
          </form>
          <div class="mt-4 flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <button type="button" (click)="usarSugestao('Resumo do faturamento do mês')" class="shrink-0 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-full text-xs font-medium text-slate-600 transition-colors border border-slate-200 whitespace-nowrap">Resumo financeiro</button>
            <button type="button" (click)="usarSugestao('Qual o status do pátio?')" class="shrink-0 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-full text-xs font-medium text-slate-600 transition-colors border border-slate-200 whitespace-nowrap">Status do Pátio</button>
            <button type="button" (click)="usarSugestao('Temos veículos em manutenção?')" class="shrink-0 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-full text-xs font-medium text-slate-600 transition-colors border border-slate-200 whitespace-nowrap">Verificar manutenções</button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class IaComponent implements AfterViewChecked {
  engine = inject(IaEngine);
  
  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;
  
  messages = computed(() => this.engine.messages());
  isTyping = computed(() => this.engine.isTyping());
  prompt = '';

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  private scrollToBottom(): void {
    try {
      if (this.scrollContainer) {
        this.scrollContainer.nativeElement.scrollTop = this.scrollContainer.nativeElement.scrollHeight;
      }
    } catch { /* ignore */ }
  }

  enviarMensagem() {
    if (this.prompt.trim() && !this.isTyping()) {
      const msg = this.prompt;
      this.prompt = '';
      this.engine.sendMessage(msg);
    }
  }

  usarSugestao(texto: string) {
    this.prompt = texto;
    this.enviarMensagem();
  }
}
