import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";
import { parseTransaction, deleteTransaction } from "@/lib/transactions.functions";
import { useAuth } from "@/hooks/use-auth";
import { CATEGORY_EMOJI, formatBRL } from "@/lib/categories";
import { Loader2, Trash2, Send, ArrowUpRight, ArrowDownRight, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

export const Route = createFileRoute("/app/")({
  component: Dashboard,
});

interface Tx {
  id: string;
  amount: number;
  type: "income" | "expense";
  category: string;
  subcategory: string | null;
  description: string | null;
  created_at: string;
}

function Dashboard() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const parseFn = useServerFn(parseTransaction);
  const delFn = useServerFn(deleteTransaction);
  const [text, setText] = useState("");

  const { data: txs = [], isLoading } = useQuery({
    queryKey: ["transactions", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Tx[];
    },
  });

  const addMut = useMutation({
    mutationFn: (t: string) => parseFn({ data: { text: t } }),
    onSuccess: () => {
      setText("");
      qc.invalidateQueries({ queryKey: ["transactions"] });
      toast.success("Transação adicionada");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const delMut = useMutation({
    mutationFn: (id: string) => delFn({ data: { id } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["transactions"] }),
  });

  const now = new Date();
  const monthTxs = txs.filter((t) => {
    const d = new Date(t.created_at);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });
  const income = monthTxs.filter(t => t.type === "income").reduce((a, b) => a + Number(b.amount), 0);
  const expense = monthTxs.filter(t => t.type === "expense").reduce((a, b) => a + Number(b.amount), 0);
  const balance = income - expense;

  const byCat = new Map<string, number>();
  monthTxs.filter(t => t.type === "expense").forEach(t => {
    byCat.set(t.category, (byCat.get(t.category) ?? 0) + Number(t.amount));
  });
  const chartData = Array.from(byCat.entries()).map(([name, value]) => ({ name, value }));
  const colors = ["var(--chart-1)","var(--chart-2)","var(--chart-3)","var(--chart-4)","var(--chart-5)"];

  const insights = buildInsights(monthTxs);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl md:text-4xl">Olá 👋</h1>
        <p className="text-muted-foreground text-sm">Conta o que rolou hoje.</p>
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => { e.preventDefault(); if (text.trim()) addMut.mutate(text); }}
        className="bg-card border rounded-3xl p-4 shadow-card flex items-center gap-2"
      >
        <Sparkles className="size-4 text-primary shrink-0 ml-1" />
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Conta aí onde foi o dinheiro 👀"
          className="flex-1 bg-transparent outline-none text-[15px] placeholder:text-muted-foreground py-2"
          disabled={addMut.isPending}
        />
        <button
          type="submit"
          disabled={addMut.isPending || !text.trim()}
          className="size-10 grid place-items-center rounded-full bg-primary text-primary-foreground disabled:opacity-40 transition"
        >
          {addMut.isPending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
        </button>
      </form>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <StatCard label="Saldo do mês" value={formatBRL(balance)} accent={balance >= 0 ? "success" : "destructive"} />
        <StatCard label="Entradas" value={formatBRL(income)} icon={<ArrowUpRight className="size-4 text-[color:var(--success)]" />} />
        <StatCard label="Saídas" value={formatBRL(expense)} icon={<ArrowDownRight className="size-4 text-destructive" />} />
      </div>

      {/* Insights */}
      {insights.length > 0 && (
        <div className="space-y-2">
          {insights.map((i, idx) => (
            <div key={idx} className="text-sm bg-accent/40 border rounded-2xl px-4 py-3">{i}</div>
          ))}
        </div>
      )}

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="bg-card border rounded-3xl p-6 shadow-card">
          <div className="font-medium mb-4">Gastos por categoria</div>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="w-44 h-44">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={chartData} dataKey="value" innerRadius={45} outerRadius={75} paddingAngle={2}>
                    {chartData.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v: number) => formatBRL(v)} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex-1 w-full space-y-1.5">
              {chartData.map((c, i) => (
                <div key={c.name} className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <span className="size-2.5 rounded-full" style={{ background: colors[i % colors.length] }} />
                    {CATEGORY_EMOJI[c.name] ?? "•"} {c.name}
                  </span>
                  <span className="text-muted-foreground">{formatBRL(c.value)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Transactions */}
      <div className="bg-card border rounded-3xl p-4 md:p-6 shadow-card">
        <div className="font-medium mb-3 px-2">Últimas transações</div>
        {isLoading ? (
          <div className="text-sm text-muted-foreground p-4">Carregando…</div>
        ) : txs.length === 0 ? (
          <div className="text-sm text-muted-foreground p-4">Nada por aqui ainda. Digite acima ☝️</div>
        ) : (
          <ul className="divide-y">
            {txs.slice(0, 20).map((t) => (
              <li key={t.id} className="flex items-center gap-3 py-3 px-2 group">
                <div className="size-10 rounded-xl bg-secondary grid place-items-center text-lg shrink-0">
                  {CATEGORY_EMOJI[t.category] ?? "📦"}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">{t.description || t.category}</div>
                  <div className="text-xs text-muted-foreground">{t.category}{t.subcategory ? ` · ${t.subcategory}` : ""}</div>
                </div>
                <div className={`text-sm font-semibold ${t.type === "income" ? "text-[color:var(--success)]" : "text-foreground"}`}>
                  {t.type === "income" ? "+" : "−"}{formatBRL(Number(t.amount))}
                </div>
                <button
                  onClick={() => delMut.mutate(t.id)}
                  className="opacity-0 group-hover:opacity-100 transition text-muted-foreground hover:text-destructive p-2"
                  aria-label="Excluir"
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, accent, icon }: { label: string; value: string; accent?: "success" | "destructive"; icon?: React.ReactNode }) {
  const color = accent === "success" ? "text-[color:var(--success)]" : accent === "destructive" ? "text-destructive" : "";
  return (
    <div className="bg-card border rounded-2xl p-4 shadow-card">
      <div className="text-xs text-muted-foreground flex items-center gap-1.5">{icon}{label}</div>
      <div className={`font-display text-2xl mt-1 ${color}`}>{value}</div>
    </div>
  );
}

function buildInsights(txs: Tx[]): string[] {
  if (txs.length < 3) return [];
  const out: string[] = [];
  const byCat = new Map<string, number>();
  txs.filter(t => t.type === "expense").forEach(t => byCat.set(t.category, (byCat.get(t.category) ?? 0) + Number(t.amount)));
  const top = [...byCat.entries()].sort((a, b) => b[1] - a[1])[0];
  if (top) out.push(`💸 Sua maior despesa foi com ${top[0]} (${formatBRL(top[1])}).`);
  const income = txs.filter(t => t.type === "income").reduce((a, b) => a + Number(b.amount), 0);
  const expense = txs.filter(t => t.type === "expense").reduce((a, b) => a + Number(b.amount), 0);
  if (income > 0 && expense > 0) {
    const saved = ((income - expense) / income) * 100;
    if (saved >= 20) out.push(`✨ Você está economizando ${saved.toFixed(0)}% do que recebeu esse mês. Mandou bem!`);
    else if (saved < 0) out.push(`⚠️ Seus gastos passaram suas entradas em ${formatBRL(expense - income)}.`);
  }
  return out;
}
