import Link from "next/link";
import { Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { getCurrentUser } from "@/lib/dal";
import { logout } from "@/lib/actions/auth";

export async function SiteHeader() {
  const user = await getCurrentUser();

  return (
    <header className="border-b">
      <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-2 px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Sparkles className="size-4" />
          </div>
          <div>
            <h1 className="text-xl font-semibold leading-none">TextoLimpo</h1>
            <p className="text-sm text-muted-foreground">Revisão de texto com IA</p>
          </div>
        </Link>

        <nav className="flex items-center gap-2">
          {user && (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/historico">Histórico</Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/chat">Chat</Link>
              </Button>
            </>
          )}
          <ThemeToggle />
          {user ? (
            <form action={logout}>
              <Button variant="outline" size="sm" type="submit">
                Sair
              </Button>
            </form>
          ) : (
            <Button variant="outline" size="sm" asChild>
              <Link href="/login">Entrar</Link>
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}
