export const INCOME_CATEGORIES = [
  "Salário",
  "Renda Extra",
  "Freelance",
  "Investimentos",
  "Presentes",
  "Reembolso",
  "Outros",
] as const;

export const EXPENSE_CATEGORIES = [
  "Alimentação",
  "Mercado",
  "Transporte",
  "Moradia",
  "Saúde",
  "Estudos",
  "Assinaturas",
  "Lazer",
  "Outros",
] as const;

export const CATEGORY_EMOJI: Record<string, string> = {
  Salário: "💼",
  "Renda Extra": "✨",
  Freelance: "💻",
  Investimentos: "📈",
  Presentes: "🎁",
  Reembolso: "↩️",
  Alimentação: "🍔",
  Mercado: "🛒",
  Transporte: "🚗",
  Moradia: "🏠",
  Saúde: "🩺",
  Estudos: "📚",
  Assinaturas: "📺",
  Lazer: "🎉",
  Outros: "📦",
};

export function formatBRL(n: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(n);
}
