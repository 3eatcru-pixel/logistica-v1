import { Router } from '@angular/router';
import { Component, ChangeDetectionStrategy, signal, inject, computed, HostListener } from '@angular/core';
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
    <div class="h-screen bg-slate-50 flex overflow-hidden relative">
      <!-- Mobile Sidebar Overlay -->
      @if (isMobileSidebarOpen()) {
        <div class="fixed inset-0 bg-slate-900/50 z-20 md:hidden transition-opacity" (click)="closeMobileSidebar()" tabindex="0" (keydown.enter)="closeMobileSidebar()"></div>
      }

      <!-- Sidebar -->
      <aside 
        class="bg-[#0F172A] text-slate-300 flex flex-col transition-all duration-300 z-30 shadow-xl fixed md:relative h-full w-64 md:w-auto"
        [class.-translate-x-full]="!isMobileSidebarOpen()"
        [class.translate-x-0]="isMobileSidebarOpen()"
        [class.md:translate-x-0]="true"
        [class.md:w-64]="isSidebarOpen()"
        [class.md:w-20]="!isSidebarOpen()">
        
        <!-- Logo Area -->
        <div class="h-16 flex items-center justify-between px-4 border-b border-white/5">
          <div class="flex items-center overflow-hidden">
            <div class="w-8 h-8 bg-indigo-500 rounded flex items-center justify-center shrink-0" [class.md:mr-3]="isSidebarOpen()" class="mr-3">
              <mat-icon class="text-white">local_shipping</mat-icon>
            </div>
            <span class="text-white font-bold text-lg tracking-tight whitespace-nowrap transition-opacity duration-300"
                  [class.md:opacity-0]="!isSidebarOpen()"
                  [class.md:w-0]="!isSidebarOpen()">LOGIPRO</span>
          </div>
          <!-- Close button on mobile -->
          <button class="md:hidden text-slate-400 hover:text-white" (click)="closeMobileSidebar()">
            <mat-icon>close</mat-icon>
          </button>
        </div>

        <!-- Navigation -->
        <nav class="flex-1 py-6 px-3 space-y-1 overflow-y-auto overflow-x-hidden">
          @for (item of navItems; track item.path) {
            <a [routerLink]="item.path" routerLinkActive="active font-semibold bg-white/5 text-white" 
               class="flex items-center px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-white/5 hover:text-white transition-colors cursor-pointer text-slate-400 group"
               [title]="!isSidebarOpen() ? item.label : ''"
               (click)="closeMobileSidebar()">
              <mat-icon class="shrink-0 group-hover:scale-110 transition-transform" [class.md:mr-3]="isSidebarOpen()" class="mr-3">{{ item.icon }}</mat-icon>
              <span class="whitespace-nowrap transition-opacity duration-300"
                    [class.md:opacity-0]="!isSidebarOpen()"
                    [class.md:hidden]="!isSidebarOpen()">{{ item.label }}</span>
            </a>
          }
        </nav>

        <!-- System Status -->
        <div class="m-4 p-4 bg-[#1E293B] rounded-lg transition-opacity duration-300"
             [class.md:opacity-0]="!isSidebarOpen()"
             [class.md:hidden]="!isSidebarOpen()">
          <p class="text-xs text-slate-400 mb-2 font-bold">STATUS</p>
          <div class="flex items-center text-xs text-green-400 font-medium">
            <span class="w-2 h-2 rounded-full bg-green-400 mr-2"></span>Ativo
          </div>
        </div>

        <!-- User Profile Area -->
        <div class="p-4 border-t border-white/5">
          <div class="flex items-center" [class.md:px-1]="!isSidebarOpen()">
            <button class="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-medium shrink-0 shadow-sm cursor-pointer hover:bg-indigo-500 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-400" (click)="logout()">
              {{ auth.session().user?.name?.charAt(0) || 'U' }}
            </button>
            <div class="ml-3 flex-1 min-w-0 transition-opacity duration-300"
                 [class.md:opacity-0]="!isSidebarOpen()"
                 [class.md:hidden]="!isSidebarOpen()">
              <p class="text-sm font-medium text-white truncate">{{ auth.session().user?.name || 'Usuário' }}</p>
              <button class="text-xs text-slate-500 truncate cursor-pointer hover:text-white transition-colors focus:outline-none" (click)="logout()">Sair</button>
            </div>
          </div>
        </div>
      </aside>

      <!-- Main Content -->
      <main class="flex-1 flex flex-col min-w-0 relative">
        <!-- Topbar -->
        <header class="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-8 shrink-0 shadow-sm z-10">
          <div class="flex items-center min-w-0">
            <button 
              (click)="toggleSidebar()" 
              class="w-10 h-10 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-colors mr-2 md:mr-4 focus:outline-none shrink-0">
              <mat-icon>menu</mat-icon>
            </button>
            <h1 class="text-lg md:text-xl font-semibold text-slate-800 truncate">Visão Geral Operacional</h1>
          </div>
          
          <div class="flex items-center space-x-2 md:space-x-4 shrink-0">
            <a routerLink="/notas-fiscais" class="hidden md:inline-flex bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium text-sm hover:bg-indigo-700 transition-colors items-center shadow-sm">
              <mat-icon class="text-sm mr-1.5">add</mat-icon> Emitir NF-e
            </a>
            <a routerLink="/notas-fiscais" class="md:hidden bg-indigo-600 text-white w-9 h-9 rounded-lg flex items-center justify-center hover:bg-indigo-700 transition-colors shadow-sm">
              <mat-icon class="text-[20px] w-5 h-5">add</mat-icon>
            </a>
            <button class="relative w-10 h-10 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-500 hover:text-indigo-600 hover:bg-slate-100 transition-colors focus:outline-none" (click)="notifications.markAllAsRead()">
              <mat-icon>notifications</mat-icon>
              @if (unreadCount() > 0) {
                <span class="absolute top-2 right-2.5 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white"></span>
              }
            </button>
          </div>
        </header>

        <!-- Content Area -->
        <div class="flex-1 overflow-auto p-4 md:p-6 lg:p-8">
          <div class="mx-auto w-full max-w-7xl h-full">
            <router-outlet></router-outlet>
          </div>
        </div>
      </main>
    </div>
  `
})
export class LayoutComponent {
  auth = inject(AuthEngine);
  router = inject(Router);
  notifications = inject(NotificationEngine);
  
  isSidebarOpen = signal(true);
  isMobileSidebarOpen = signal(false);

  navItems = [
    { path: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
    { path: '/cargas', icon: 'local_shipping', label: 'Gestão de Cargas' },
    { path: '/recebimento', icon: 'call_received', label: 'Recebimento' },
    { path: '/armazenagem', icon: 'inventory', label: 'Armazenagem' },
    { path: '/estoque', icon: 'inventory_2', label: 'Controle de Estoque' },
    { path: '/frota', icon: 'directions_car', label: 'Controle Frota' },
    { path: '/motoristas', icon: 'badge', label: 'Motoristas' },
    { path: '/ocorrencias', icon: 'warning', label: 'Ocorrências' },
    { path: '/manutencao', icon: 'build', label: 'Manutenção' },
    { path: '/roteirizacao', icon: 'route', label: 'Roteirização' },
    { path: '/patio', icon: 'location_on', label: 'Gestão de Pátio' },
    { path: '/notas-fiscais', icon: 'receipt_long', label: 'Fiscal & NF-e' },
    { path: '/auditoria', icon: 'gavel', label: 'Auditoria & Glosas' },
    { path: '/ia', icon: 'psychology', label: 'Co-piloto IA' },
    { path: '/financeiro', icon: 'payments', label: 'Financeiro' },
    { path: '/crm', icon: 'handshake', label: 'Parceiros & CRM' },
    { path: '/relatorios', icon: 'bar_chart', label: 'Relatórios' },
    { path: '/configuracoes', icon: 'settings', label: 'Configurações' }
  ];
  
  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  unreadCount = computed(() => this.notifications.notifications().filter(n => !n.read).length);

  @HostListener('window:resize')
  onResize() {
    if (window.innerWidth >= 768 && this.isMobileSidebarOpen()) {
      this.isMobileSidebarOpen.set(false);
    }
  }

  toggleSidebar() {
    if (window.innerWidth < 768) {
      this.isMobileSidebarOpen.update(v => !v);
    } else {
      this.isSidebarOpen.update(v => !v);
    }
  }

  closeMobileSidebar() {
    if (window.innerWidth < 768) {
      this.isMobileSidebarOpen.set(false);
    }
  }
}

