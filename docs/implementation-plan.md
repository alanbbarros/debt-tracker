# Plano de Implementação Incremental

## Fase 1 — Base de dados e projeção
- Estruturar entidades de saldo inicial, receitas, dívidas e parcelas.
- Implementar motor de timeline de eventos.
- Disponibilizar endpoint de saldo projetado por data.

**Critério de pronto:** responder “quanto terei na data X?” com precisão.

## Fase 2 — Gestão operacional
- CRUD completo de receitas e dívidas.
- Edição/deleção/reagendamento por ocorrência/parcela.
- Marcação de parcelas pagas e histórico.

**Critério de pronto:** refletir recálculos reais do banco sem atrito.

## Fase 3 — Visões de acompanhamento
- Dashboard com KPIs centrais.
- Orçamento mensal e evolução do comprometimento.
- Timeline com saldo acumulado e destaque de risco.

**Critério de pronto:** identificar rapidamente meses/dias críticos.

## Fase 4 — Alertas e disponível
- Alertas de excesso de compromissos.
- Alerta de saldo abaixo do limite mínimo.
- Indicadores “disponível até próximo salário” e “disponível no mês”.

**Critério de pronto:** usuário sabe quanto pode gastar sem risco.

## Fase 5 — Projeção de quitação total
- Data de quitação por dívida.
- Data de quitação total consolidada.
- Linha de tendência de redução de comprometimento.

**Critério de pronto:** clareza sobre “quando estarei livre das dívidas?”.
