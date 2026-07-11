import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login').then(m => m.LoginComponent)
  },
  {
    path: '',
    canActivate: [authGuard],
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
        path: 'motoristas',
        loadComponent: () => import('./features/motoristas/motoristas').then(m => m.MotoristasComponent)
      },
      {
        path: 'ocorrencias',
        loadComponent: () => import('./features/ocorrencias/ocorrencias').then(m => m.OcorrenciasComponent)
      },
      {
        path: 'notas-fiscais',
        loadComponent: () => import('./features/notas-fiscais/notas-fiscais').then(m => m.NotasFiscaisComponent)
      },
      {
        path: 'auditoria',
        loadComponent: () => import('./features/auditoria/auditoria').then(m => m.AuditoriaComponent)
      },
      {
        path: 'ia',
        loadComponent: () => import('./features/ia/ia').then(m => m.IaComponent)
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
      },
      {
        path: 'manutencao',
        loadComponent: () => import('./features/manutencao/manutencao').then(m => m.ManutencaoComponent)
      },
      {
        path: 'patio',
        loadComponent: () => import('./features/patio/patio').then(m => m.PatioComponent)
      },
      {
        path: 'recebimento',
        loadComponent: () => import('./features/recebimento/recebimento').then(m => m.RecebimentoComponent)
      },
      {
        path: 'armazenagem',
        loadComponent: () => import('./features/armazenagem/armazenagem').then(m => m.ArmazenagemComponent)
      },
      {
        path: 'roteirizacao',
        loadComponent: () => import('./features/roteirizacao/roteirizacao').then(m => m.RoteirizacaoComponent)
      }
    ]
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
