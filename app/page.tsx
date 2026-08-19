"use client";

import { useState } from "react";
import { Check, Copy, Loader2, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/theme-toggle";

import type { Mode } from "@/lib/prompts";
import { MODE_LABELS, MODES } from "@/lib/prompts";

const MODE_DESCRIPTIONS: Record<Mode, string> = {
  polir: "Corrige ortografia, acentuação, concordância e pontuação.",
  sintetizar: "Resume o texto mantendo os pontos essenciais.",
  elevar: "Reescreve em tom mais formal e profissional.",
};

const MAX_LENGTH = 8000;

export default function Home() {
  const [text, setText] = useState("");
  const [mode, setMode] = useState<Mode>("polir");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function handleSubmit() {
    if (!text.trim() || loading) return;

    setLoading(true);
    setError("");
    setResult("");
    setCopied(false);

    try {
      const response = await fetch("/api/correct", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, mode }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Algo deu errado");
        return;
      }

      setResult(data.result);
    } catch {
      setError("Não foi possível conectar ao servidor");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    if (!result) return;
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <main className="flex-1 flex items-start justify-center px-6 py-16">
      <div className="w-full max-w-2xl space-y-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Sparkles className="size-4" />
            </div>
            <div>
              <h1 className="text-xl font-semibold leading-none">TextoLimpo</h1>
              <p className="text-sm text-muted-foreground">Revisão de texto com IA</p>
            </div>
          </div>
          <ThemeToggle />
        </div>

        <Card>
          <CardHeader className="gap-3">
            <div>
              <CardTitle>Escolha um modo</CardTitle>
              <CardDescription>{MODE_DESCRIPTIONS[mode]}</CardDescription>
            </div>
            <Tabs value={mode} onValueChange={(value) => setMode(value as Mode)}>
              <TabsList className="w-full">
                {MODES.map((m) => (
                  <TabsTrigger key={m} value={m} className="flex-1">
                    {MODE_LABELS[m]}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </CardHeader>

          <CardContent className="space-y-3">
            <Textarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Cole o seu texto aqui"
              rows={10}
              maxLength={MAX_LENGTH}
              className="resize-y text-base"
            />
            <div className="flex items-center justify-between">
              <Badge variant="secondary" className="font-normal text-muted-foreground">
                {text.length} / {MAX_LENGTH}
              </Badge>
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
          </CardContent>

          <CardFooter>
            <Button onClick={handleSubmit} disabled={loading || !text.trim()} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="animate-spin" />
                  Processando
                </>
              ) : (
                "Enviar"
              )}
            </Button>
          </CardFooter>
        </Card>

        {result && (
          <Card>
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm text-muted-foreground font-normal">
                Resultado · {MODE_LABELS[mode]}
              </CardTitle>
              <Button variant="ghost" size="sm" onClick={handleCopy}>
                {copied ? <Check /> : <Copy />}
                {copied ? "Copiado" : "Copiar"}
              </Button>
            </CardHeader>
            <Separator />
            <CardContent>
              <p className="whitespace-pre-wrap text-base leading-relaxed">{result}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  );
}
