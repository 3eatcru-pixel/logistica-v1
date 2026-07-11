import { Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [MatIconModule, NgClass],
  template: `
    <div class="card relative overflow-hidden group" [ngClass]="customClasses()">
      <div class="flex justify-between items-start mb-4">
        <div>
          <h3 class="metric-label">{{ title() }}</h3>
          <div class="metric-value mt-1" [ngClass]="valueClass()">{{ value() }}</div>
        </div>
        <div class="w-10 h-10 rounded-full flex items-center justify-center shrink-0" 
             [ngClass]="colorClass()">
          <mat-icon>{{ icon() }}</mat-icon>
        </div>
      </div>
      
      @if (trend()) {
        <div class="flex items-center text-sm font-medium mt-auto"
             [class.text-emerald-600]="trendDirection() === 'up'"
             [class.text-rose-600]="trendDirection() === 'down'"
             [class.text-slate-500]="trendDirection() === 'neutral'">
          <mat-icon class="text-[16px] w-[16px] h-[16px] mr-1">
            {{ trendDirection() === 'up' ? 'trending_up' : trendDirection() === 'down' ? 'trending_down' : 'trending_flat' }}
          </mat-icon>
          <span>{{ trend() }}</span>
          @if (trendLabel()) {
            <span class="text-slate-500 ml-1 font-normal">{{ trendLabel() }}</span>
          }
        </div>
      }
      <ng-content></ng-content>
    </div>
  `
})
export class StatCardComponent {
  title = input.required<string>();
  value = input.required<string | number>();
  icon = input.required<string>();
  
  /**
   * Tailwind color classes (e.g. 'bg-indigo-100 text-indigo-600')
   */
  colorClass = input<string>('bg-slate-100 text-slate-600');
  
  trend = input<string>();
  trendLabel = input<string>();
  trendDirection = input<'up' | 'down' | 'neutral'>('neutral');
  
  valueClass = input<string>('');
  customClasses = input<string>('');
}
