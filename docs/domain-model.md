# Modelo de Domínio e Regras de Cálculo

## Entidades

## 1) AccountSnapshot
Representa ponto de partida do cálculo.
- `id`
- `current_balance`
- `as_of_date`

## 2) IncomeSource
Regra de recorrência de entrada.
- `id`
- `name`
- `amount`
- `start_date`
- `recurrence_type` (`weekly`, `biweekly`, `monthly`, `custom`)
- `custom_rule` (opcional)
- `end_date` (opcional)
- `is_active`

## 3) IncomeOccurrence
Ocorrência concreta de entrada.
- `id`
- `income_source_id` (opcional para entradas pontuais)
- `date`
- `amount`
- `status` (`expected`, `received`, `cancelled`)
- `is_manual_override`

## 4) Debt
Contêiner da dívida.
- `id`
- `name`
- `interest_type` (`with_interest`, `without_interest`)
- `notes`
- `is_active`

## 5) DebtInstallment
Parcela individual (fonte de verdade).
- `id`
- `debt_id`
- `due_date`
- `amount`
- `status` (`pending`, `paid`, `cancelled`)
- `paid_at` (opcional)

## 6) UserSettings
Preferências de alerta.
- `id`
- `minimum_balance_threshold`
- `payment_alert_days_ahead`
- `critical_outflow_daily_threshold`

## 7) TimelineEvent (view/materialização)
Evento normalizado para projeção.
- `id`
- `event_date`
- `type` (`income`, `debt_payment`)
- `amount` (positivo para entradas, negativo para saídas)
- `source_ref`

---

## Regras de negócio

1. Não existe cálculo automático de juros; parcelas são sempre inseridas/ajustadas manualmente.
2. Ocorrências futuras podem ser alteradas individualmente.
3. Projeção usa apenas eventos não cancelados.
4. Parcela paga deixa de ser projeção e entra em histórico.
5. Se usuário reagendar parcela, deve haver rastreabilidade (auditoria/event log).

---

## Cálculos centrais

## A) Saldo projetado por data
Para uma data `D`:
- `saldo(D) = saldo_inicial + Σ(eventos <= D)`

## B) Saldo mínimo no período
Para intervalo `[D1, D2]`:
- calcular saldo acumulado por evento ordenado por data
- retornar menor valor acumulado

## C) Disponível para gastar hoje sem comprometer pagamentos futuros
Uma definição prática de MVP:
- `disponivel_hoje = saldo_atual - max(0, necessidade_caixa_ate_proxima_entrada_principal)`
- onde `necessidade_caixa` é o maior déficit projetado no intervalo analisado

## D) Orçamento mensal (1..31)
Para cada mês `M`:
- `entradas_M = Σ(incomes em M)`
- `obrigacoes_M = Σ(parcelas pendentes em M)`
- `saldo_livre_M = entradas_M - obrigacoes_M`

## E) Total ainda devido
- `total_devido = Σ(parcelas com status = pending)`

## F) Data estimada de quitação total
- última `due_date` entre parcelas pendentes.

---

## Consultas principais (exemplo SQL)

```sql
-- Total devido
SELECT COALESCE(SUM(amount), 0) AS total_due
FROM debt_installments
WHERE status = 'pending';
```

```sql
-- Próxima quitação total
SELECT MAX(due_date) AS payoff_date
FROM debt_installments
WHERE status = 'pending';
```

```sql
-- Obrigações por mês (1..31)
SELECT date_trunc('month', due_date) AS month,
       SUM(amount) AS obligations
FROM debt_installments
WHERE status = 'pending'
GROUP BY 1
ORDER BY 1;
```
