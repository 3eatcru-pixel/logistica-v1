import { Component, ChangeDetectionStrategy, signal, inject, computed } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthEngine } from '../engines/auth.engine';
import { NotificationEngine } from '../engines/notification.engine';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="h-screen bg-slate-50 flex overflow-hidden">
      <!-- Sidebar -->
      <aside 
        class="bg-[#0F172A] text-slate-300 flex flex-col transition-all duration-300 relative z-20 shadow-xl"
        [class.w-64]="isSidebarOpen()"
        [class.w-20]="!isSidebarOpen()">
        
        <!-- Logo Area -->
        <div class="h-16 flex items-center justify-between px-4 border-b border-white/5">
          <div class="flex items-center overflow-hidden">
            <div class="w-8 h-8 bg-indigo-500 rounded flex items-center justify-center shrink-0" [class.mr-3]="isSidebarOpen()">
              <mat-icon class="text-white">local_shipping</mat-icon>
            </div>
            @if (isSidebarOpen()) {
              <span class="text-white font-bold text-lg tracking-tight whitespace-nowrap">LOGIPRO ERP</span>
            }
          </div>
        </div>

        <!-- Navigation -->
        <nav class="flex-1 py-6 px-3 space-y-1 overflow-y-auto overflow-x-hidden">
          <a routerLink="/dashboard" routerLinkActive="active font-semibold" 
             class="sidebar-item"
             [title]="!isSidebarOpen() ? 'Dashboard' : ''">
            <mat-icon class="shrink-0" [class.mr-3]="isSidebarOpen()">dashboard</mat-icon>
            @if (isSidebarOpen()) {
              <span class="whitespace-nowrap">Dashboard</span>
            }
          </a>
          
          <a routerLink="/cargas" routerLinkActive="active font-semibold" 
             class="sidebar-item"
             [title]="!isSidebarOpen() ? 'Cargas (TMS)' : ''">
            <mat-icon class="shrink-0" [class.mr-3]="isSidebarOpen()">local_shipping</mat-icon>
            @if (isSidebarOpen()) {
              <span class="whitespace-nowrap">Gestão de Cargas</span>
            }
          </a>
          
          <a routerLink="/estoque" routerLinkActive="active font-semibold" 
             class="sidebar-item"
             [title]="!isSidebarOpen() ? 'Estoque' : ''">
            <mat-icon class="shrink-0" [class.mr-3]="isSidebarOpen()">inventory_2</mat-icon>
            @if (isSidebarOpen()) {
              <span class="whitespace-nowrap">Estoque Pro</span>
            }
          </a>
          
          <a routerLink="/frota" routerLinkActive="active font-semibold" 
             class="sidebar-item"
             [title]="!isSidebarOpen() ? 'Frota' : ''">
            <mat-icon class="shrink-0" [class.mr-3]="isSidebarOpen()">directions_car</mat-icon>
            @if (isSidebarOpen()) {
              <span class="whitespace-nowrap">Controle Frota</span>
            }
          </a>

          <a routerLink="/notas-fiscais" routerLinkActive="active font-semibold" 
             class="sidebar-item"
             [title]="!isSidebarOpen() ? 'Notas Fiscais' : ''">
            <mat-icon class="shrink-0" [class.mr-3]="isSidebarOpen()">receipt_long</mat-icon>
            @if (isSidebarOpen()) {
              <span class="whitespace-nowrap">Fiscal & NF-e</span>
            }
          </a>

          <a routerLink="/financeiro" routerLinkActive="active font-semibold" 
             class="sidebar-item"
             [title]="!isSidebarOpen() ? 'Financeiro' : ''">
            <mat-icon class="shrink-0" [class.mr-3]="isSidebarOpen()">payments</mat-icon>
            @if (isSidebarOpen()) {
              <span class="whitespace-nowrap">Financeiro</span>
            }
          </a>

          <a routerLink="/crm" routerLinkActive="active font-semibold" 
             class="sidebar-item"
             [title]="!isSidebarOpen() ? 'Parceiros' : ''">
            <mat-icon class="shrink-0" [class.mr-3]="isSidebarOpen()">group</mat-icon>
            @if (isSidebarOpen()) {
              <span class="whitespace-nowrap">Parceiros & CRM</span>
            }
          </a>

          <a routerLink="/relatorios" routerLinkActive="active font-semibold" 
             class="sidebar-item"
             [title]="!isSidebarOpen() ? 'Relatórios' : ''">
            <mat-icon class="shrink-0" [class.mr-3]="isSidebarOpen()">bar_chart</mat-icon>
            @if (isSidebarOpen()) {
              <span class="whitespace-nowrap">Relatórios</span>
            }
          </a>

          <a routerLink="/configuracoes" routerLinkActive="active font-semibold" 
             class="sidebar-item"
             [title]="!isSidebarOpen() ? 'Configurações' : ''">
            <mat-icon class="shrink-0" [class.mr-3]="isSidebarOpen()">settings</mat-icon>
            @if (isSidebarOpen()) {
              <span class="whitespace-nowrap">Configurações</span>
            }
          </a>
        </nav>

        <!-- System Status -->
        @if (isSidebarOpen()) {
          <div class="m-4 p-4 bg-[#1E293B] rounded-lg">
            <p class="text-xs text-slate-400 mb-2 font-bold">STATUS DO SISTEMA</p>
            <div class="flex items-center text-xs text-green-400 font-medium">
              <span class="status-dot bg-green-400"></span>Sincronização Ativa
            </div>
          </div>
        }

        <!-- User Profile Area -->
        <div class="p-4 border-t border-white/5">
          <div class="flex items-center" [class.px-1]="!isSidebarOpen()">
            <div class="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-medium shrink-0">
              {{ auth.session().user?.name?.charAt(0) || 'U' }}
            </div>
            @if (isSidebarOpen()) {
              <div class="ml-3 flex-1 min-w-0">
                <p class="text-sm font-medium text-white truncate">{{ auth.session().user?.name || 'Usuário' }}</p>
                <p class="text-xs text-slate-500 truncate">{{ auth.session().user?.email || 'N/A' }}</p>
              </div>
            }
          </div>
        </div>
      </aside>

      <!-- Main Content -->
      <main class="flex-1 flex flex-col min-w-0 relative">
        <!-- Topbar -->
        <header class="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0 shadow-sm z-10">
          <div class="flex items-center">
            <button 
              (click)="toggleSidebar()" 
              class="w-10 h-10 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-colors mr-4 focus:outline-none -ml-4">
              <mat-icon>menu</mat-icon>
            </button>
            <h1 class="text-xl font-semibold text-slate-800">Visão Geral Operacional</h1>
          </div>
          
          <div class="flex items-center space-x-4">
            <button class="bg-indigo-600 text-white px-4 py-2 rounded font-medium text-sm hover:bg-indigo-700 transition-colors">Nova Emissão NF-e</button>
            <button class="relative w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:text-indigo-600 transition-colors focus:outline-none" (click)="notifications.markAllAsRead()">
              <mat-icon>notifications</mat-icon>
              @if (unreadCount() > 0) {
                <span class="absolute top-2 right-2.5 w-2 h-2 bg-rose-500 rounded-full border border-white"></span>
              }
            </button>
            <div class="w-10 h-10 rounded-full bg-slate-200 border-2 border-white shadow-sm flex items-center justify-center text-slate-500">
              <mat-icon>person</mat-icon>
            </div>
          </div>
        </header>

        <!-- Content Area -->
        <div class="flex-1 overflow-auto p-6 md:p-8">
          <div class="mx-auto w-full max-w-7xl">
            <router-outlet></router-outlet>
          </div>
        </div>
      </main>
    </div>
  `
})
export class LayoutComponent {
  auth = inject(AuthEngine);
  notifications = inject(NotificationEngine);
  isSidebarOpen = signal(true);

  unreadCount = computed(() => this.notifications.notifications().filter(n => !n.read).length);

  toggleSidebar() {
    this.isSidebarOpen.update(v => !v);
  }
}
