import { Injectable, signal, inject } from '@angular/core';
import { LoggerService } from '../core/logger';
import { EventBusService } from '../core/event-bus';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Manager' | 'Operator';
}

@Injectable({
  providedIn: 'root'
})
export class AuthEngine {
  private logger = inject(LoggerService);
  private eventBus = inject(EventBusService);

  private state = signal<{ user: User | null, isAuthenticated: boolean }>({
    user: { id: 'usr_1', name: 'Admin', email: 'admin@logistica.com', role: 'Admin' },
    isAuthenticated: true
  });

  readonly session = this.state.asReadonly();

  login(email: string) {
    this.state.set({
      user: { id: 'usr_1', name: 'Admin', email, role: 'Admin' },
      isAuthenticated: true
    });
    this.logger.info('AuthEngine', 'Usuário autenticado', { email });
    this.eventBus.emit({ type: 'USER_LOGIN', payload: this.state().user });
  }

  logout() {
    this.state.set({ user: null, isAuthenticated: false });
    this.logger.info('AuthEngine', 'Sessão encerrada');
    this.eventBus.emit({ type: 'USER_LOGOUT' });
  }
}
