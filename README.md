# Debt Payoff & Cash Forecast App

Aplicação Angular para projetar fluxo de caixa futuro e acelerar a quitação de dívidas com visibilidade completa de entradas, saídas e momentos críticos.

## Stack
- Angular 18 (standalone components)
- TypeScript + SCSS
- Arquitetura componentizada para dashboard financeiro

## Estrutura da UI inicial
- **Header:** resumo da proposta e ações rápidas de cadastro
- **KPIs:** saldo atual, saldo mínimo projetado, total devido e data de quitação
- **Timeline de caixa:** entradas/saídas por data com saldo acumulado
- **Comprometimento mensal:** visão 1..31 por mês
- **Dívidas:** valor restante, parcelas e tipo de juros
- **Alertas de risco:** compromissos críticos e limites de caixa
- **Indicador de disponível:** gasto seguro até próximo salário e no mês

## Como executar
```bash
npm install
npm run start
```

## Como validar
```bash
npm run build
npm run test
```

## Artefatos de produto
- Requisitos funcionais: `docs/product-requirements.md`
- Modelo de domínio e regras de cálculo: `docs/domain-model.md`
- Plano de implementação incremental: `docs/implementation-plan.md`
