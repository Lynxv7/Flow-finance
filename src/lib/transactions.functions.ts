import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const INCOME = ["Salário","Renda Extra","Freelance","Investimentos","Presentes","Reembolso","Outros"];
const EXPENSE = ["Alimentação","Mercado","Transporte","Moradia","Saúde","Estudos","Assinaturas","Lazer","Outros"];
const INCOME_HINTS = ["recebi","salario","salário","freela","freelance","pix recebido","pagamento","bonus","bônus","ganhei","dividendo"];

const LOCAL_KEYWORDS: Array<{ kw: string; category: string; type: "income" | "expense" }> = [
  { kw: "ifood", category: "Alimentação", type: "expense" },
  { kw: "uber", category: "Transporte", type: "expense" },
  { kw: "99", category: "Transporte", type: "expense" },
  { kw: "gasolina", category: "Transporte", type: "expense" },
  { kw: "combustivel", category: "Transporte", type: "expense" },
  { kw: "combustível", category: "Transporte", type: "expense" },
  { kw: "mercado", category: "Mercado", type: "expense" },
  { kw: "supermercado", category: "Mercado", type: "expense" },
  { kw: "restaurante", category: "Alimentação", type: "expense" },
  { kw: "lanche", category: "Alimentação", type: "expense" },
  { kw: "pizza", category: "Alimentação", type: "expense" },
  { kw: "farmacia", category: "Saúde", type: "expense" },
  { kw: "farmácia", category: "Saúde", type: "expense" },
  { kw: "remedio", category: "Saúde", type: "expense" },
  { kw: "remédio", category: "Saúde", type: "expense" },
  { kw: "medico", category: "Saúde", type: "expense" },
  { kw: "médico", category: "Saúde", type: "expense" },
  { kw: "faculdade", category: "Estudos", type: "expense" },
  { kw: "curso", category: "Estudos", type: "expense" },
  { kw: "livro", category: "Estudos", type: "expense" },
  { kw: "netflix", category: "Assinaturas", type: "expense" },
  { kw: "spotify", category: "Assinaturas", type: "expense" },
  { kw: "prime", category: "Assinaturas", type: "expense" },
  { kw: "disney", category: "Assinaturas", type: "expense" },
  { kw: "aluguel", category: "Moradia", type: "expense" },
  { kw: "condominio", category: "Moradia", type: "expense" },
  { kw: "condomínio", category: "Moradia", type: "expense" },
  { kw: "luz", category: "Moradia", type: "expense" },
  { kw: "agua", category: "Moradia", type: "expense" },
  { kw: "água", category: "Moradia", type: "expense" },
  { kw: "internet", category: "Moradia", type: "expense" },
  { kw: "cinema", category: "Lazer", type: "expense" },
  { kw: "bar", category: "Lazer", type: "expense" },
  { kw: "show", category: "Lazer", type: "expense" },
  { kw: "salario", category: "Salário", type: "income" },
  { kw: "salário", category: "Salário", type: "income" },
  { kw: "freela", category: "Freelance", type: "income" },
  { kw: "freelance", category: "Freelance", type: "income" },
  { kw: "dividendo", category: "Investimentos", type: "income" },
  { kw: "rendimento", category: "Investimentos", type: "income" },
  { kw: "presente", category: "Presentes", type: "income" },
  { kw: "reembolso", category: "Reembolso", type: "income" },
];

function extractAmount(text: string): number | null {
  const cleaned = text.replace(/(\d)\.(\d{3}\b)/g, "$1$2");
  const m = cleaned.match(/(\d+(?:[.,]\d{1,2})?)/);
  if (!m) return null;
  const v = parseFloat(m[1].replace(",", "."));
  return isFinite(v) && v > 0 ? v : null;
}


export const parseTransaction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ text: z.string().min(1).max(300) }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const text = data.text.trim();
    const amount = extractAmount(text);
    if (!amount) throw new Error("Não consegui identificar o valor. Tente: 'mercado 120'");

    const lower = text.toLowerCase();

    const { data: rules } = await supabase.from("ai_rules").select("*").eq("user_id", userId);

    let type: "income" | "expense" | null = null;
    let category: string | null = null;
    let subcategory: string | null = null;
    let matchedKeyword: string | null = null;
    let aiDesc: string | undefined;

    for (const r of rules ?? []) {
      if (lower.includes(r.keyword.toLowerCase())) {
        if (r.type) type = r.type as "income" | "expense";
        if (r.category) category = r.category;
        if (r.subcategory) subcategory = r.subcategory;
        matchedKeyword = r.keyword;
        break;
      }
    }
    // 2) Local keyword fallback (avoid calling OpenAI when possible)
    if (!type || !category) {
      for (const k of LOCAL_KEYWORDS) {
        if (lower.includes(k.kw)) {
          type = type ?? k.type;
          category = category ?? k.category;
          matchedKeyword = matchedKeyword ?? k.kw;
          break;
        }
      }
    }

    // 3) OpenAI fallback
    if (!type || !category) {
      const apiKey = process.env.OPENAI_API_KEY;
      if (!apiKey) {
        type = type ?? (INCOME_HINTS.some(h => lower.includes(h)) ? "income" : "expense");
        category = category ?? "Outros";
      } else {
        try {
          const prompt = `Extraia da frase: amount, category, type, description, subcategory.
Categorias: ${[...EXPENSE, ...INCOME].join(", ")}.
Tipos: income, expense.
Retorne SOMENTE JSON.
Texto: ${text}`;
          const res = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
            body: JSON.stringify({
              model: "gpt-4.1-mini",
              temperature: 0,
              response_format: { type: "json_object" },
              messages: [{ role: "user", content: prompt }],
            }),
          });
          if (!res.ok) throw new Error(`OpenAI ${res.status}`);
          const json = await res.json();
          const parsed = JSON.parse(json.choices?.[0]?.message?.content ?? "{}");
          console.log("[parseTransaction] OpenAI parsed:", parsed);
          type = type ?? (parsed.type === "income" ? "income" : "expense");
          if (!category) {
            const list = type === "income" ? INCOME : EXPENSE;
            category = list.includes(parsed.category) ? parsed.category : "Outros";
          }
          subcategory = subcategory ?? (typeof parsed.subcategory === "string" ? parsed.subcategory : null);
          aiDesc = typeof parsed.description === "string" ? parsed.description : undefined;
        } catch (e) {
          console.error("OpenAI error", e);
          type = type ?? (INCOME_HINTS.some(h => lower.includes(h)) ? "income" : "expense");
          category = category ?? "Outros";
        }
      }
    }

    const description =
      (aiDesc && aiDesc.trim()) ||
      text.replace(/\d+(?:[.,]\d{1,2})?/g, "").replace(/\s+/g, " ").trim() ||
      matchedKeyword ||
      category!;

    const parsedData = { user_id: userId, amount, type: type!, category: category!, subcategory, description };
    console.log("[parseTransaction] saving:", parsedData);

    const { data: inserted, error } = await supabase
      .from("transactions")
      .insert(parsedData)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return inserted;
  });

export const deleteTransaction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("transactions").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
