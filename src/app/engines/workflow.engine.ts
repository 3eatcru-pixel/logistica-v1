import { Injectable, inject } from '@angular/core';
import { LoggerService } from '../core/logger';
import { EventBusService } from '../core/event-bus';

export type WorkflowStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';

export interface WorkflowTask {
  id: string;
  name: string;
  status: WorkflowStatus;
  data: Record<string, unknown>;
}

@Injectable({
  providedIn: 'root'
})
export class WorkflowEngine {
  private logger = inject(LoggerService);
  private eventBus = inject(EventBusService);

  constructor() {
    this.logger.info('WorkflowEngine', 'Inicializado - Motor de fluxos ativo.');
  }

  startWorkflow(name: string, initialData: Record<string, unknown>): WorkflowTask {
    const task: WorkflowTask = {
      id: `wf_${Math.random().toString(36).substring(2, 9)}`,
      name,
      status: 'IN_PROGRESS',
      data: initialData
    };
    
    this.logger.info('WorkflowEngine', `Workflow iniciado: ${name} [${task.id}]`);
    this.eventBus.emit({ type: 'WORKFLOW_STARTED', payload: task });
    return task;
  }

  updateTaskStatus(taskId: string, status: WorkflowStatus) {
    this.logger.info('WorkflowEngine', `Workflow [${taskId}] atualizado para: ${status}`);
    this.eventBus.emit({ type: 'WORKFLOW_UPDATED', payload: { taskId, status } });
  }
}
