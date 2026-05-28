import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  createRootRouteWithContext,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";

import appCss from "../styles.css?url";
import { AuthProvider } from "@/hooks/use-auth";
import { Toaster } from "@/components/ui/sonner";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Flow Finance — Controle financeiro simples" },
      { name: "description", content: "Anote seus gastos em linguagem natural. A IA organiza tudo pra você." },
      { property: "og:title", content: "Flow Finance — Controle financeiro simples" },
      { name: "twitter:title", content: "Flow Finance — Controle financeiro simples" },
      { property: "og:description", content: "Anote seus gastos em linguagem natural. A IA organiza tudo pra você." },
      { name: "twitter:description", content: "Anote seus gastos em linguagem natural. A IA organiza tudo pra você." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/3fa4dcc8-ab1a-41b9-9e1b-7941ac6402f1/id-preview-0077c6e0--6a876c75-16a6-4d3a-8305-23fed2e645e6.lovable.app-1780000077490.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/3fa4dcc8-ab1a-41b9-9e1b-7941ac6402f1/id-preview-0077c6e0--6a876c75-16a6-4d3a-8305-23fed2e645e6.lovable.app-1780000077490.png" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:type", content: "website" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head><HeadContent /></head>
      <body>{children}<Scripts /></body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Outlet />
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  );
}
