import { Injectable, signal, inject } from '@angular/core';
import { LoggerService } from '../core/logger';
import { EventBusService } from '../core/event-bus';

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'Info' | 'Warning' | 'Error' | 'Success';
  read: boolean;
  timestamp: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationEngine {
  private logger = inject(LoggerService);
  private eventBus = inject(EventBusService);

  private state = signal<Notification[]>([
    { id: '1', title: 'Manutenção Agendada', message: 'Veículo AB-3321 requer revisão.', type: 'Warning', read: false, timestamp: new Date().toISOString() },
    { id: '2', title: 'Carga Entregue', message: 'Viagem SP-RJ concluída com sucesso.', type: 'Success', read: false, timestamp: new Date().toISOString() }
  ]);

  readonly notifications = this.state.asReadonly();

  notify(notification: Omit<Notification, 'id' | 'read' | 'timestamp'>) {
    const newNotification: Notification = {
      ...notification,
      id: Math.random().toString(36).substring(2, 9),
      read: false,
      timestamp: new Date().toISOString()
    };

    this.state.update(n => [newNotification, ...n]);
    this.logger.info('NotificationEngine', 'Nova notificação gerada', newNotification);
    this.eventBus.emit({ type: 'NEW_NOTIFICATION', payload: newNotification });
  }

  markAsRead(id: string) {
    this.state.update(n => n.map(item => item.id === id ? { ...item, read: true } : item));
    this.logger.info('NotificationEngine', `Notificação ${id} marcada como lida`);
  }

  markAllAsRead() {
    this.state.update(n => n.map(item => ({ ...item, read: true })));
    this.logger.info('NotificationEngine', 'Todas notificações marcadas como lidas');
  }
}
