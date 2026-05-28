import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES } from "@/lib/categories";
import { Plus, Trash2, Brain } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/rules")({
  component: RulesPage,
});

interface Rule {
  id: string;
  keyword: string;
  type: "income" | "expense" | null;
  category: string | null;
  subcategory: string | null;
}

function RulesPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [keyword, setKeyword] = useState("");
  const [type, setType] = useState<"income" | "expense">("expense");
  const [category, setCategory] = useState("");
  const [open, setOpen] = useState(false);

  const { data: rules = [] } = useQuery({
    queryKey: ["rules", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("ai_rules").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Rule[];
    },
  });

  const addMut = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("ai_rules").insert({
        user_id: user!.id, keyword: keyword.trim().toLowerCase(), type, category: category || null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setKeyword(""); setCategory(""); setOpen(false);
      qc.invalidateQueries({ queryKey: ["rules"] });
      toast.success("Regra criada");
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const delMut = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("ai_rules").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["rules"] }),
  });

  const cats = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-3xl">Regras inteligentes</h1>
          <p className="text-muted-foreground text-sm">Ensine a IA do seu jeito.</p>
        </div>
        <Button onClick={() => setOpen((o) => !o)} className="rounded-full"><Plus className="size-4" /> Nova</Button>
      </div>

      {open && (
        <form onSubmit={(e) => { e.preventDefault(); addMut.mutate(); }} className="bg-card border rounded-3xl p-5 shadow-card space-y-3">
          <div>
            <Label htmlFor="kw">Quando o texto contiver</Label>
            <Input id="kw" placeholder="faculdade" value={keyword} onChange={(e) => setKeyword(e.target.value)} required />
          </div>
          <div>
            <Label>Tipo</Label>
            <div className="flex gap-2 mt-1">
              {(["expense","income"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => { setType(t); setCategory(""); }}
                  className={`flex-1 py-2 rounded-full text-sm border transition ${type === t ? "bg-primary text-primary-foreground border-primary" : "bg-card"}`}
                >
                  {t === "income" ? "Entrada" : "Saída"}
                </button>
              ))}
            </div>
          </div>
          <div>
            <Label htmlFor="cat">Categoria</Label>
            <select
              id="cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full mt-1 h-10 rounded-md border bg-background px-3 text-sm"
              required
            >
              <option value="">Selecione…</option>
              {cats.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <Button type="submit" disabled={addMut.isPending} className="rounded-full w-full">Salvar regra</Button>
        </form>
      )}

      {rules.length === 0 ? (
        <div className="bg-card border rounded-3xl p-10 text-center text-muted-foreground shadow-card">
          <Brain className="size-8 mx-auto mb-2 opacity-50" />
          Nenhuma regra ainda. Exemplo: "faculdade" → Estudos.
        </div>
      ) : (
        <ul className="bg-card border rounded-3xl divide-y shadow-card">
          {rules.map((r) => (
            <li key={r.id} className="flex items-center gap-3 p-4">
              <div className="flex-1 text-sm">
                <span className="text-muted-foreground">Se contém</span>{" "}
                <span className="font-medium">"{r.keyword}"</span>
                <span className="text-muted-foreground"> → </span>
                <span className="font-medium">{r.category}</span>
                <span className="text-xs text-muted-foreground ml-1">({r.type === "income" ? "entrada" : "saída"})</span>
              </div>
              <button onClick={() => delMut.mutate(r.id)} className="text-muted-foreground hover:text-destructive p-1.5">
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
