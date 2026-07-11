# Plano de Ação: Integração e Sincronia do Sistema (TMS / WMS)

## Visão Geral
O sistema logístico possui diversos módulos independentes (Engines) que gerenciam entidades de alto valor: Frota, Motoristas, Cargas, Estoque, CRM, Recebimento, Armazenagem, Pátio e Roteirização.
Atualmente, a arquitetura está baseada em *Single Sources of Truth* (Engines), o que é excelente. Porém, para que o sistema atue como uma plataforma integral, esses módulos precisam **"conversar entre si"**. Grande parte do fluxo ainda ocorre em silos (ex: dar entrada no Recebimento não atualiza o Estoque físico).

Abaixo estão mapeados os principais *gaps* e o plano de ação para interligar as peças.

---

## 1. Integração Frota, Motoristas e Cargas (TMS)
**Situação Atual:** O orquestrador central (`AppState`) realiza o despacho de cargas (`dispatchCargo`) alterando o status do Veículo e da Carga simultaneamente, mas ignora por completo o Motorista. Além disso, o preenchimento de clientes na Carga é feito como texto livre.

**O que falta implementar / corrigir:**
- [x] **Despacho Completo (Carga + Veículo + Motorista):** Modificar a função `dispatchCargo` para exigir também o `driverId`.
- [x] **Sincronia de Status do Motorista:** Atualizar o status do Motorista (no `DriverEngine`) para `Em Viagem` durante o despacho e, na conclusão (`concludeCargo`), retorná-lo para `Disponível`.
- [x] **Consumo de CRM:** O formulário de "Nova Carga" (`CargasComponent`) deve consumir a lista de Clientes do `CrmEngine` (tipo *Cliente*) no campo "Destinatário", garantindo consistência cadastral.

---

## 2. Integração Recebimento, Estoque e Armazenagem (WMS) - **CONCLUÍDO**
**Situação Atual:** Os módulos recém-criados de Recebimento e Armazenagem funcionam como planilhas isoladas. Registrar uma entrada não altera o saldo de itens do Armazém.

**O que falta implementar / corrigir:**
- [x] **Pipeline WMS (Recebimento -> Estoque):** Ao confirmar e validar uma entrada no `Recebimento`, o sistema deve automaticamente adicionar/incrementar o saldo físico correspondente no `InventoryEngine`.
- [x] **Alocação (Recebimento -> Armazenagem):** O item recém-recebido deve gerar uma sugestão de *put-away* (guarda) no `ArmazenagemEngine` com status "Aguardando Posição".
- [x] **Validação com CRM:** O campo de Fornecedor na tela de Recebimento deve puxar os dados diretamente do `CrmEngine` (tipo *Fornecedor*).
- [x] **Unificação de Catálogo de SKUs:** Garantir que o `codProduto` e a `descricao` usados no Recebimento e na Armazenagem correspondam a um cadastro mestre de itens (SKU) válido no módulo de Estoque.

---

## 3. Controle de Pátio (Portaria) - **CONCLUÍDO**
**Situação Atual:** O `PatioEngine` registra placas e motoristas como entradas de texto livre, sem validar com a base da transportadora.

**O que falta implementar / corrigir:**
- [x] **Validação de Cadastro Próprio:** O formulário do Pátio deve ter suporte a *autocomplete* ou validação buscando do `FleetEngine` e `DriverEngine` (caso seja veículo da própria frota).
- [x] **Gatilhos Inter-modulares:** 
  - Ao registrar entrada de um veículo para **Descarga**, notificar via `EventBus` o setor de **Recebimento**, criando um painel de "Veículos no Pátio Aguardando Doca".
  - Ao registrar entrada para **Carga**, notificar o setor de **Expedição/Cargas**.

---

## 4. Roteirização e Vinculação de Cargas - **CONCLUÍDO**
**Situação Atual:** O planejamento de rotas cria registros apenas com "Origem", "Destino" e um "Veículo" em texto.

**O que falta implementar / corrigir:**
- [x] **Vínculo Carga-Rota:** Uma "Rota" deve atuar como uma *Viagem / Romaneio*, permitindo agrupar uma ou mais **Cargas** (do `CargoEngine`) cujo status seja `Aguard. Embarque`.
- [x] **Despacho via Romaneio:** Confirmar a saída de uma Rota deve acionar automaticamente o método `dispatchCargo` para todas as cargas contidas no romaneio.

---

## 5. Aproveitamento da Arquitetura de Eventos (EventBus) - **CONCLUÍDO**
**Situação Atual:** O `EventBusService` já emite eventos vitais (ex: `RECEBIMENTO_ADICIONADO`, `PARCEIRO_ADICIONADO`), mas atualmente nenhum outro serviço está escutando (*subscribing*) essas emissões para disparar reações.

**O que falta implementar / corrigir:**
- [x] **Subscrições no AppState:** Adicionar blocos de escuta no construtor ou inicializador do `AppState` (ou criar um `IntegrationEngine`). 
- Exemplo prático:
  ```typescript
  this.eventBus.events$.pipe(
    filter(e => e.type === 'RECEBIMENTO_ADICIONADO')
  ).subscribe(e => {
    // 1. Procurar item correspondente no Estoque
    // 2. Chamar this.inventoryEngine.updateQuantity(...)
  });
  ```

---

## Próximos Passos Sugeridos (Ordem de Prioridade)
1. Conectar **Cargas + CRM + Motoristas** (Soluciona a parte de Transportes/TMS).
2. Conectar **Recebimento + Estoque** via EventBus (Soluciona o coração do Armazém/WMS).
3. Conectar **Pátio -> Recebimento / Expedição** (Dá visibilidade à operação física).
