import { Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <div class="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-4 border-b border-slate-200">
      <div>
        <h1 class="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          @if (customIcon()) {
            <mat-icon class="text-indigo-600">{{ customIcon() }}</mat-icon>
          }
          {{ title() }}
        </h1>
        @if (subtitle()) {
          <p class="text-slate-500 mt-1 text-sm">{{ subtitle() }}</p>
        }
      </div>
      
      <div class="flex items-center space-x-3 mt-4 md:mt-0">
        <ng-content></ng-content>
      </div>
    </div>
  `
})
export class PageHeaderComponent {
  title = input.required<string>();
  subtitle = input<string>();
  customIcon = input<string>();
}
