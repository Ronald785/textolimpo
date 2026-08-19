import { ObjectId } from "mongodb";

import { verifySession } from "@/lib/dal";
import { getDb } from "@/lib/mongodb";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { MODE_LABELS, type Mode } from "@/lib/prompts";

interface CorrectionDoc {
  _id: ObjectId;
  mode: Mode;
  inputText: string;
  resultText: string;
  createdAt: Date;
}

export default async function HistoricoPage() {
  const { userId } = await verifySession();

  const db = await getDb();
  const corrections = (await db
    .collection("corrections")
    .find({ userId: new ObjectId(userId) })
    .sort({ createdAt: -1 })
    .limit(50)
    .toArray()) as unknown as CorrectionDoc[];

  return (
    <main className="flex-1 flex items-start justify-center px-6 py-16">
      <div className="w-full max-w-2xl space-y-4">
        <h1 className="text-xl font-semibold">Histórico</h1>

        {corrections.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nenhuma correção salva ainda.</p>
        ) : (
          corrections.map((correction) => (
            <Card key={correction._id.toString()}>
              <CardHeader className="flex-row items-center justify-between space-y-0">
                <CardTitle className="text-sm font-normal text-muted-foreground">
                  {new Date(correction.createdAt).toLocaleString("pt-BR")}
                </CardTitle>
                <Badge variant="secondary">{MODE_LABELS[correction.mode]}</Badge>
              </CardHeader>
              <Separator />
              <CardContent className="space-y-2 pt-4">
                <p className="line-clamp-2 text-sm text-muted-foreground">
                  {correction.inputText}
                </p>
                <p className="whitespace-pre-wrap text-sm leading-relaxed">
                  {correction.resultText}
                </p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </main>
  );
}
