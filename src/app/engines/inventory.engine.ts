import { Injectable, signal, inject } from '@angular/core';
import { LoggerService } from '../core/logger';
import { EventBusService } from '../core/event-bus';

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  location: string;
  quantity: number;
  minQuantity: number;
  status: 'Normal' | 'Baixo' | 'Falta';
}

export interface MaterialRequest {
  id: string;
  requisitante: string;
  codigo: string;
  descricao: string;
  quantidade: string;
  origem: string;
  destino: string;
  dataEntrega: string;
  obs: string;
}

@Injectable({
  providedIn: 'root'
})
export class InventoryEngine {
  private logger = inject(LoggerService);
  private eventBus = inject(EventBusService);

  private state = signal<InventoryItem[]>([
    { id: '1', sku: 'SKU-9942', name: 'Pneu Radial R22.5', category: 'Autopeças', location: 'A12-P04-N02', quantity: 142, minQuantity: 50, status: 'Normal' },
    { id: '2', sku: 'SKU-1123', name: 'Óleo Sintético 5W30 (Tambor)', category: 'Fluidos', location: 'B01-P01-N01', quantity: 12, minQuantity: 20, status: 'Baixo' },
    { id: '3', sku: 'SKU-8854', name: 'Filtro de Ar Cabine SC-1', category: 'Autopeças', location: 'C44-P12-N05', quantity: 0, minQuantity: 10, status: 'Falta' },
    { id: '4', sku: 'SKU-2291', name: 'Bateria 150Ah 12V', category: 'Elétrica', location: 'A02-P01-N01', quantity: 45, minQuantity: 30, status: 'Normal' }
  ]);

  private requestsState = signal<MaterialRequest[]>([
    { 
      id: '1', 
      requisitante: 'GIOVANNY', 
      codigo: '300000066949', 
      descricao: 'CAIXA PAP PARD RETANG 591X382X177MM', 
      quantidade: '3.200 (8 paletes)', 
      origem: 'ARMAZÉM MKM', 
      destino: 'PLANTA PARNAMIRIM', 
      dataEntrega: '13/07/2026', 
      obs: 'NF DE SAÍDA 9854' 
    },
    { 
      id: '2', 
      requisitante: 'GIOVANNY', 
      codigo: '300000066955', 
      descricao: 'CAIXA PAP OND PARD RETANG 550X355X147MM', 
      quantidade: '3.200 (8 paletes)', 
      origem: 'ARMAZÉM MKM', 
      destino: 'PLANTA PARNAMIRIM', 
      dataEntrega: '14/07/2026', 
      obs: 'NF DE SAÍDA 9807' 
    }
  ]);

  readonly items = this.state.asReadonly();
  readonly materialRequests = this.requestsState.asReadonly();


  addItem(item: Omit<InventoryItem, 'id' | 'status'>) {
    const status = item.quantity <= 0 ? 'Falta' : (item.quantity <= item.minQuantity ? 'Baixo' : 'Normal');
    const newItem: InventoryItem = {
      ...item,
      id: Math.random().toString(36).substring(2, 9),
      status: status as InventoryItem['status']
    };

    this.state.update(items => [newItem, ...items]);
    this.logger.info('InventoryEngine', 'Novo item de estoque adicionado', newItem);
    this.eventBus.emit({ type: 'INVENTORY_ITEM_ADDED', payload: newItem });
  }

  updateQuantity(id: string, quantity: number) {
    this.state.update(items => items.map(item => {
      if (item.id === id) {
        const status = quantity <= 0 ? 'Falta' : (quantity <= item.minQuantity ? 'Baixo' : 'Normal');
        const updatedItem = { ...item, quantity, status: status as InventoryItem['status'] };
        this.eventBus.emit({ type: 'INVENTORY_UPDATED', payload: updatedItem });
        return updatedItem;
      }
      return item;
    }));
    this.logger.info('InventoryEngine', `Quantidade atualizada para o item ${id}`);
  }

  reconcileInventory(updates: { id: string; quantity: number }[]) {
    this.state.update(items => items.map(item => {
      const update = updates.find(u => u.id === item.id);
      if (update) {
        const status = update.quantity <= 0 ? 'Falta' : (update.quantity <= item.minQuantity ? 'Baixo' : 'Normal');
        const updatedItem = { ...item, quantity: update.quantity, status: status as InventoryItem['status'] };
        this.eventBus.emit({ type: 'INVENTORY_UPDATED', payload: updatedItem });
        return updatedItem;
      }
      return item;
    }));
    this.logger.info('InventoryEngine', 'Conciliação de inventário físico realizada para múltiplos itens', updates);
  }

  addMaterialRequest(request: Omit<MaterialRequest, 'id'>) {
    const newRequest: MaterialRequest = {
      ...request,
      id: Math.random().toString(36).substring(2, 9)
    };
    this.requestsState.update(reqs => [...reqs, newRequest]);
    this.logger.info('InventoryEngine', 'Nova solicitação de material adicionada', newRequest);
  }

  updateMaterialRequest(request: MaterialRequest) {
    this.requestsState.update(reqs => reqs.map(req => req.id === request.id ? request : req));
    this.logger.info('InventoryEngine', `Solicitação ${request.id} atualizada`, request);
  }
}
