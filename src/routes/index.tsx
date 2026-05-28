import { createFileRoute, redirect } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useNavigate } from "@tanstack/react-router";
import { Sparkles, TrendingUp, Brain } from "lucide-react";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Flow Finance — Controle financeiro simples e inteligente" },
      { name: "description", content: "Escreva 'mercado 120' e pronto. A IA organiza suas finanças automaticamente." },
    ],
  }),
  component: Landing,
});

function Landing() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (!loading && user) navigate({ to: "/app" });
  }, [user, loading, navigate]);

  return (
    <div className="min-h-screen bg-background">
      <header className="px-6 py-5 flex items-center justify-between max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="size-8 rounded-xl bg-primary/15 grid place-items-center text-primary">
            <Sparkles className="size-4" />
          </div>
          <span className="font-display text-xl">flow finance</span>
        </div>
        <Link to="/login" className="text-sm font-medium px-4 py-2 rounded-full bg-foreground text-background hover:opacity-90 transition">
          Entrar
        </Link>
      </header>

      <main className="max-w-3xl mx-auto px-6 pt-20 pb-32 text-center">
        <div className="inline-flex items-center gap-2 text-xs px-3 py-1.5 rounded-full bg-accent/50 text-accent-foreground mb-8">
          <Sparkles className="size-3" /> Controle financeiro com IA
        </div>
        <h1 className="text-5xl md:text-7xl font-display leading-[1.05] mb-6">
          Seu dinheiro,<br/><em className="text-primary not-italic">organizado sozinho.</em>
        </h1>
        <p className="text-lg text-muted-foreground max-w-xl mx-auto mb-10">
          Digite "ifood 42" ou "recebi salário 3500". A gente entende, categoriza e mostra pra onde seu dinheiro tá indo.
        </p>
        <Link to="/login" className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-primary text-primary-foreground font-medium hover:opacity-90 transition shadow-soft">
          Começar grátis
        </Link>

        <div className="grid md:grid-cols-3 gap-4 mt-24 text-left">
          {[
            { icon: Brain, t: "IA que aprende com você", d: "Crie regras: 'faculdade = estudo', 'uber = transporte'." },
            { icon: TrendingUp, t: "Dashboard claro", d: "Saldo, entradas, saídas e gráficos em segundos." },
            { icon: Sparkles, t: "Metas reais", d: "Junte pra viagem, notebook, reserva. Acompanhe o progresso." },
          ].map((f) => (
            <div key={f.t} className="p-6 rounded-2xl bg-card border shadow-card">
              <f.icon className="size-5 text-primary mb-3" />
              <div className="font-semibold mb-1">{f.t}</div>
              <div className="text-sm text-muted-foreground">{f.d}</div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
