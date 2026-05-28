# Flow finance

Um app minimalista de finanças pessoais com IA.

O objetivo do projeto é tornar o controle financeiro extremamente simples, rápido e agradável de usar.

Ao invés de preencher formulários complicados, o usuário apenas escreve naturalmente:

```bash
mercado 120
uber 18
ifood 42
recebi salário 3500
freela 800
```

A IA interpreta automaticamente:

* valor
* categoria
* entrada ou saída
* descrição
* subcategoria

---

# ✨ Features

## 🧠 Categorização automática com IA

O usuário escreve normalmente e o sistema interpreta a transação automaticamente usando OpenAI.

Exemplo:

```bash
faculdade 900
```

Resultado:

```json
{
  "amount": 900,
  "category": "Estudos",
  "type": "expense",
  "description": "Faculdade"
}
```

---

## ⚙️ Regras inteligentes personalizadas

O usuário pode ensinar o app.

Exemplos:

* “faculdade entra como estudos”
* “freela entra como renda extra”
* “uber entra como transporte”

Essas regras são aplicadas antes da IA para:

* reduzir custos
* aumentar velocidade
* melhorar precisão

---

## 💰 Dashboard financeiro

Resumo simples e bonito:

* saldo atual
* entradas
* saídas
* economia mensal
* categorias
* últimas transações

---

## 🎯 Metas financeiras

Crie metas como:

* viagem
* notebook
* carro
* reserva de emergência

Com:

* barra de progresso
* porcentagem
* acompanhamento visual

---

## 📈 Insights automáticos

O sistema gera insights automaticamente:

* “Você gastou mais com delivery esse mês 👀”
* “Transporte foi sua maior despesa”
* “Você recebeu mais renda extra este mês”

---

# 🎨 Design

Visual inspirado em:

* Linear
* Notion
* Monarch Money

Paleta:

* bege/off-white
* laranja suave
* creme claro

Objetivo visual:

* clean
* moderno
* acolhedor
* minimalista

---

# 🛠️ Stack

* React
* TypeScript
* Tailwind CSS
* shadcn/ui
* Supabase
* React Query
* Recharts
* OpenAI API

---

# 🔐 Autenticação

Autenticação completa usando Supabase:

* login
* cadastro
* logout
* persistência de sessão

---

# 🧠 IA

O app utiliza OpenAI para interpretar transações financeiras em linguagem natural.

Modelo recomendado:

```bash
gpt-4.1-mini
```

A IA recebe prompts curtos para economizar tokens e melhorar performance.

---

# 🗄️ Banco de Dados

## profiles

```sql
id
name
created_at
```

## transactions

```sql
id
user_id
amount
type
category
subcategory
description
created_at
is_recurring
```

## goals

```sql
id
user_id
title
target_amount
current_amount
created_at
```

## ai_rules

```sql
id
user_id
keyword
category
type
subcategory
created_at
```

---

# 📱 Responsividade

Aplicação totalmente mobile-first.

Desktop:

* sidebar minimalista

Mobile:

* navegação inferior

---

# 🚀 Rodando o projeto

## Instalar dependências

```bash
npm install
```

---

## Rodar projeto

```bash
npm run dev
```

---

# 🔑 Variáveis de ambiente

Criar arquivo `.env`:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_OPENAI_API_KEY=
```

---

# 🎯 Objetivo do projeto

Esse projeto foi criado como:

* projeto de portfólio
* estudo de UX moderna
* experimento com IA aplicada
* ferramenta pessoal

O foco principal não é contabilidade complexa.

O foco é:
controle financeiro sem fricção.
