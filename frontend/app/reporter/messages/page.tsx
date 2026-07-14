import { redirect } from "next/navigation";
import { ReporterChatPage } from "@/features/messaging/components/reporter-chat-page";
import { getCurrentUser } from "@/lib/session.server";

export const metadata = { title: "Messages" };

export default async function ReporterMessagesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="flex flex-1 flex-col gap-4 p-8">
      <div>
        <h1 className="text-2xl font-semibold">Messages</h1>
        <p className="text-muted-foreground">Direct line to the editorial team.</p>
      </div>
      <div className="flex h-[70vh] overflow-hidden rounded-xl ring-1 ring-foreground/10">
        <ReporterChatPage currentUserId={user.id} />
      </div>
    </div>
  );
}
