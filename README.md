# Personal Financial Organizer (Frontend V1)

Frontend Angular 18 para gestão de orçamento pessoal com foco em:

- Teto por categoria
- Calendário mensal com projeção diária (conservador x planejado)
- Lançamento rápido de gastos/entradas
- Recorrências e compras parceladas
- Visão anual e backup local em JSON

## Stack

- Angular 18 (standalone components)
- Signals + serviços de domínio (`budget`, `transactions`, `projection`, `alerts`)
- SCSS com design tokens
- Persistência local (`localStorage`)

## Rotas principais

- `/onboarding`
- `/dashboard/:month`
- `/transactions`
- `/categories`
- `/reports/year/:year`
- `/settings/data`

## Estrutura de código

- `src/app/core/models`: contratos de domínio e export/import
- `src/app/core/data-access`: repositório de estado local
- `src/app/core/stores`: regras de negócio e projeção
- `src/app/features`: páginas de produto
- `src/app/shared/components/month-calendar`: calendário mensal customizado

## Execução

```bash
npm install
npm run start
```

## Validação

```bash
npm run build
npm run test
```
