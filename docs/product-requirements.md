# Requisitos de Produto (MVP)

## 1. Configuração inicial

### RF-001 — Saldo inicial
**Descrição:** usuário informa saldo atual em conta.  
**Regra:** esse valor é a base da projeção de saldo futuro.

### RF-002 — Cadastro inicial
**Descrição:** usuário cadastra fontes de renda e dívidas existentes por formulário simples.

---

## 2. Entradas de dinheiro

### RF-010 — Receitas recorrentes
**Descrição:** cadastrar receita com:
- nome
- valor
- data base
- recorrência: mensal, quinzenal, semanal ou personalizada
- data de término opcional

### RF-011 — Receitas pontuais
**Descrição:** cadastrar entradas extras sem recorrência (freela, bônus etc.).

### RF-012 — Edição por ocorrência
**Descrição:** editar ou excluir ocorrência futura individual, sem alterar a regra original inteira.

---

## 3. Dívidas e obrigações

### RF-020 — Cadastro de dívida
**Descrição:** cadastrar dívida com nome e tipo:
- com juros
- sem juros

> Observação: o sistema **não** calcula juros/IOF/CET. Os valores inseridos manualmente são a fonte de verdade.

### RF-021 — Parcelas individuais
**Descrição:** cada dívida possui parcelas futuras com:
- data de vencimento
- valor
- status (pendente/paga)

### RF-022 — Marcar pagamento
**Descrição:** permitir marcar parcela como paga.

### RF-023 — Ajuste livre de parcelas
**Descrição:** editar, deletar ou reagendar parcelas individualmente a qualquer momento.

---

## 4. Orçamento mensal (ciclo fixo)

### RF-030 — Fechamento mensal 1..31
**Descrição:** visão por mês (do dia 1 ao 31) com:
- total de entradas previstas
- total comprometido com parcelas
- saldo livre real

### RF-031 — Evolução do comprometimento
**Descrição:** mostrar redução do comprometimento mensal conforme parcelas terminam.

---

## 5. Calendário / Timeline

### RF-040 — Eventos por data
**Descrição:** exibir entradas e saídas previstas por data.

### RF-041 — Saldo acumulado projetado
**Descrição:** após cada evento, exibir saldo projetado acumulado.

### RF-042 — Destacar períodos críticos
**Descrição:** destaque visual para dias/meses com alto volume de saídas.

---

## 6. Projeção de saldo futuro

### RF-050 — Saldo projetado para qualquer data
**Fórmula:** `saldo_futuro = saldo_atual + entradas - saídas`.

### RF-051 — Saldo mínimo futuro
**Descrição:** identificar menor saldo projetado no período selecionado.

### RF-052 — Datas negativas
**Descrição:** destacar visualmente quando o saldo projetado ficar abaixo de zero.

---

## 7. Indicador de dinheiro disponível

### RF-060 — Disponível até próximo salário
**Descrição:** calcular quanto pode ser gasto sem comprometer obrigações até a próxima entrada principal.

### RF-061 — Disponível do mês atual
**Descrição:** mostrar valor disponível no mês corrente após obrigações previstas.

---

## 8. Alertas de risco

### RF-070 — Excesso de compromissos mensais
**Descrição:** alertar quando obrigações do mês excedem receita prevista do mês.

### RF-071 — Limite mínimo configurável
**Descrição:** alertar quando saldo projetado cair abaixo de um limite mínimo definido pelo usuário.

### RF-072 — Pagamentos próximos
**Descrição:** alertar quando pagamentos relevantes estiverem próximos (janela configurável).

---

## 9. Dashboard

### RF-080 — KPIs principais
Exibir:
- saldo atual
- próximas entradas
- próximos pagamentos
- saldo mínimo projetado
- total geral ainda devido
- previsão da data da última quitação

---

## 10. Detalhamento da dívida

### RF-090 — Visão de dívida
Exibir para cada dívida:
- valor total restante estimado
- parcelas restantes
- próximas datas de vencimento
- histórico de pagamentos

### RF-091 — Ajuste manual
Permitir ajuste manual livre em qualquer momento.

---

## 11. Projeção até quitação total

### RF-100 — Linha do tempo de encerramento por dívida
Mostrar quando cada dívida termina.

### RF-101 — Data de quitação completa
Mostrar data estimada em que todas as dívidas estarão quitadas.

### RF-102 — Evolução de comprometimento
Exibir tendência de redução do comprometimento ao longo dos meses.

---

## Requisitos não funcionais (MVP)

### RNF-001 — Confiabilidade do cálculo
- Cálculos determinísticos e reproduzíveis para mesmo conjunto de dados.

### RNF-002 — Transparência
- Todas as projeções devem ser auditáveis por evento (entrada/saída que compõe o saldo).

### RNF-003 — Usabilidade
- Resposta às perguntas-chave deve ocorrer em até 2 interações na UI.

### RNF-004 — Performance
- Timeline de 24 meses com até 5.000 eventos em < 1s no backend para agregações principais.
