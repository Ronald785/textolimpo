import { verifySession } from "@/lib/dal";
import { ChatPanel } from "@/components/chat-panel";

export default async function ChatPage() {
  await verifySession();

  return (
    <main className="flex-1 flex items-start justify-center px-6 py-16">
      <div className="w-full max-w-2xl">
        <ChatPanel />
      </div>
    </main>
  );
}
