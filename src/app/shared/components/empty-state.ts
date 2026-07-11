import { Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <div class="flex flex-col items-center justify-center p-12 text-center bg-slate-50/50 border border-slate-200 border-dashed rounded-xl">
      <div class="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-4">
        <mat-icon class="scale-150">{{ icon() }}</mat-icon>
      </div>
      <h3 class="text-lg font-semibold text-slate-900 mb-1">{{ title() }}</h3>
      <p class="text-slate-500 max-w-sm mb-6">{{ description() }}</p>
      
      @if (actionLabel()) {
        <button 
          (click)="action.emit()"
          class="bg-indigo-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-indigo-700 transition-colors inline-flex items-center shadow-sm">
          @if (actionIcon()) {
            <mat-icon class="mr-2">{{ actionIcon() }}</mat-icon>
          }
          {{ actionLabel() }}
        </button>
      }
    </div>
  `
})
export class EmptyStateComponent {
  icon = input.required<string>();
  title = input.required<string>();
  description = input.required<string>();
  actionLabel = input<string>();
  actionIcon = input<string>();
  
  action = output<void>();
}
