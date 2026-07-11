import {Routes} from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./layout/layout').then(m => m.LayoutComponent),
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard').then(m => m.DashboardComponent)
      },
      {
        path: 'cargas',
        loadComponent: () => import('./features/cargas/cargas').then(m => m.CargasComponent)
      },
      {
        path: 'estoque',
        loadComponent: () => import('./features/estoque/estoque').then(m => m.EstoqueComponent)
      },
      {
        path: 'frota',
        loadComponent: () => import('./features/frota/frota').then(m => m.FrotaComponent)
      },
      {
        path: 'notas-fiscais',
        loadComponent: () => import('./features/notas-fiscais/notas-fiscais').then(m => m.NotasFiscaisComponent)
      },
      {
        path: 'financeiro',
        loadComponent: () => import('./features/financeiro/financeiro').then(m => m.FinanceiroComponent)
      },
      {
        path: 'crm',
        loadComponent: () => import('./features/crm/crm').then(m => m.CrmComponent)
      },
      {
        path: 'relatorios',
        loadComponent: () => import('./features/relatorios/relatorios').then(m => m.RelatoriosComponent)
      },
      {
        path: 'configuracoes',
        loadComponent: () => import('./features/configuracoes/configuracoes').then(m => m.ConfiguracoesComponent)
      }
    ]
  }
];
