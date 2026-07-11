import { Injectable, signal, inject } from '@angular/core';
import { LoggerService } from '../core/logger';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

@Injectable({ providedIn: 'root' })
export class IaEngine {
  private logger = inject(LoggerService);
  
  readonly messages = signal<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Olá! Sou seu Co-piloto de Logística. Posso ajudar a analisar rotas, sugerir reduções de custo em manutenção ou verificar o status do seu pátio. Como posso ajudar hoje?',
      timestamp: new Date()
    }
  ]);
  readonly isTyping = signal(false);

  constructor() {
    this.logger.info('IaEngine', 'Inicializado');
  }

  async sendMessage(content: string) {
    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
      timestamp: new Date()
    };
    
    this.messages.update(m => [...m, userMsg]);
    this.isTyping.set(true);

    // Simulate AI thinking and response
    setTimeout(() => {
      let responseContent = 'Desculpe, ainda estou em fase de treinamento para responder a essa solicitação específica.';
      
      const lowerContent = content.toLowerCase();
      if (lowerContent.includes('rota') || lowerContent.includes('roteirização')) {
        responseContent = 'Analisando as rotas atuais, percebo que a rota SP -> RJ (Caminhão XPTO) está com bom desempenho, mas podemos otimizar o horário de partida para evitar trânsito no acesso à Dutra.';
      } else if (lowerContent.includes('custo') || lowerContent.includes('financeiro') || lowerContent.includes('faturamento') || lowerContent.includes('resumo financeiro')) {
        responseContent = 'Seu faturamento bruto está em R$ 32k este mês. Notei que os custos com combustível aumentaram 5% em relação ao mês anterior. Sugiro revisar as rotas ativas.';
      } else if (lowerContent.includes('manutenção') || lowerContent.includes('veículo')) {
        responseContent = 'Existem 2 ordens de manutenção atualmente. A manutenção preventiva do veículo XYZ-1234 já foi concluída, o que reduzirá os riscos de quebra em rota nas próximas viagens.';
      } else if (lowerContent.includes('pátio') || lowerContent.includes('patio')) {
        responseContent = 'Atualmente há 1 veículo aguardando no pátio para descarga. O tempo médio de espera está dentro do SLA de 2 horas.';
      } else {
         responseContent = 'Analisando seus dados logísticos... Percebo que estamos com uma boa taxa de entregas (OTIF 94.5%). Se quiser saber mais detalhes sobre custos, frota ou pátio, basta me perguntar.';
      }

      const assistantMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: responseContent,
        timestamp: new Date()
      };

      this.messages.update(m => [...m, assistantMsg]);
      this.isTyping.set(false);
    }, 1500);
  }
}
