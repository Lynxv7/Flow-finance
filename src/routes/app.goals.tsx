import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatBRL } from "@/lib/categories";
import { Plus, Trash2, Target } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/app/goals")({
  component: GoalsPage,
});

interface Goal {
  id: string;
  title: string;
  target_amount: number;
  current_amount: number;
}

function GoalsPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("");
  const [open, setOpen] = useState(false);

  const { data: goals = [] } = useQuery({
    queryKey: ["goals", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("goals").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Goal[];
    },
  });

  const addMut = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("goals").insert({
        user_id: user!.id, title, target_amount: parseFloat(target), current_amount: 0,
      });
      if (error) throw error;
    },
    onSuccess: () => { setTitle(""); setTarget(""); setOpen(false); qc.invalidateQueries({ queryKey: ["goals"] }); },
    onError: (e: Error) => toast.error(e.message),
  });

  const updateMut = useMutation({
    mutationFn: async ({ id, amount }: { id: string; amount: number }) => {
      const { error } = await supabase.from("goals").update({ current_amount: amount }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["goals"] }),
  });

  const delMut = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("goals").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["goals"] }),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-3xl">Metas</h1>
          <p className="text-muted-foreground text-sm">Pra onde você quer chegar?</p>
        </div>
        <Button onClick={() => setOpen((o) => !o)} className="rounded-full"><Plus className="size-4" /> Nova</Button>
      </div>

      {open && (
        <form
          onSubmit={(e) => { e.preventDefault(); addMut.mutate(); }}
          className="bg-card border rounded-3xl p-5 shadow-card space-y-3"
        >
          <div>
            <Label htmlFor="t">O que é a meta?</Label>
            <Input id="t" placeholder="Viagem pro Japão" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div>
            <Label htmlFor="a">Valor alvo (R$)</Label>
            <Input id="a" type="number" step="0.01" min="1" value={target} onChange={(e) => setTarget(e.target.value)} required />
          </div>
          <Button type="submit" disabled={addMut.isPending} className="rounded-full w-full">Criar meta</Button>
        </form>
      )}

      {goals.length === 0 ? (
        <div className="bg-card border rounded-3xl p-10 text-center text-muted-foreground shadow-card">
          <Target className="size-8 mx-auto mb-2 opacity-50" />
          Nenhuma meta ainda.
        </div>
      ) : (
        <div className="grid gap-3">
          {goals.map((g) => {
            const pct = Math.min(100, (Number(g.current_amount) / Number(g.target_amount)) * 100);
            return (
              <div key={g.id} className="bg-card border rounded-3xl p-5 shadow-card">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="font-medium">{g.title}</div>
                    <div className="text-sm text-muted-foreground">{formatBRL(Number(g.current_amount))} de {formatBRL(Number(g.target_amount))}</div>
                  </div>
                  <button onClick={() => delMut.mutate(g.id)} className="text-muted-foreground hover:text-destructive p-1">
                    <Trash2 className="size-4" />
                  </button>
                </div>
                <div className="h-2.5 rounded-full bg-secondary overflow-hidden">
                  <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
                </div>
                <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
                  <span>{pct.toFixed(0)}% atingido</span>
                  <button
                    onClick={() => {
                      const v = prompt("Quanto adicionar?");
                      const n = v ? parseFloat(v.replace(",", ".")) : NaN;
                      if (isFinite(n) && n > 0) updateMut.mutate({ id: g.id, amount: Number(g.current_amount) + n });
                    }}
                    className="text-primary font-medium hover:underline"
                  >
                    + Adicionar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
