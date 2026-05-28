import { createFileRoute, Outlet, useNavigate, Link, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Sparkles, LayoutDashboard, Target, Brain, LogOut } from "lucide-react";

export const Route = createFileRoute("/app")({
  component: AppLayout,
});

const NAV = [
  { to: "/app", label: "Início", icon: LayoutDashboard },
  { to: "/app/goals", label: "Metas", icon: Target },
  { to: "/app/rules", label: "Regras", icon: Brain },
] as const;

function AppLayout() {
  const { user, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/login" });
  }, [user, loading, navigate]);

  if (loading || !user) {
    return <div className="min-h-screen grid place-items-center text-muted-foreground text-sm">Carregando…</div>;
  }

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0 md:pl-60">
      {/* Sidebar (desktop) */}
      <aside className="hidden md:flex fixed left-0 top-0 h-screen w-60 border-r bg-card/40 backdrop-blur flex-col p-6">
        <Link to="/" className="flex items-center gap-2 mb-10">
          <div className="size-8 rounded-xl bg-primary/15 grid place-items-center text-primary">
            <Sparkles className="size-4" />
          </div>
          <span className="font-display text-lg">flow finance</span>
        </Link>
        <nav className="flex flex-col gap-1 flex-1">
          {NAV.map((n) => {
            const active = pathname === n.to;
            return (
              <Link
                key={n.to}
                to={n.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition ${
                  active ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground hover:bg-accent/40"
                }`}
              >
                <n.icon className="size-4" /> {n.label}
              </Link>
            );
          })}
        </nav>
        <button
          onClick={signOut}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground px-3 py-2 rounded-xl"
        >
          <LogOut className="size-4" /> Sair
        </button>
      </aside>

      <main className="max-w-3xl mx-auto px-5 md:px-10 py-8">
        <Outlet />
      </main>

      {/* Bottom nav (mobile) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur border-t flex items-center justify-around py-2 z-10">
        {NAV.map((n) => {
          const active = pathname === n.to;
          return (
            <Link key={n.to} to={n.to} className={`flex flex-col items-center gap-0.5 px-4 py-2 text-xs ${active ? "text-primary" : "text-muted-foreground"}`}>
              <n.icon className="size-5" />
              {n.label}
            </Link>
          );
        })}
        <button onClick={signOut} className="flex flex-col items-center gap-0.5 px-4 py-2 text-xs text-muted-foreground">
          <LogOut className="size-5" />
          Sair
        </button>
      </nav>
    </div>
  );
}
