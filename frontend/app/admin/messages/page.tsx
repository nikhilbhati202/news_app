import { redirect } from "next/navigation";
import { AdminChatPage } from "@/features/messaging/components/admin-chat-page";
import { getCurrentUser } from "@/lib/session.server";

export const metadata = { title: "Messages" };

export default async function AdminMessagesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="flex flex-1 flex-col gap-4 p-8">
      <div>
        <h1 className="text-2xl font-semibold">Messages</h1>
        <p className="text-muted-foreground">Conversations with field reporters.</p>
      </div>
      <AdminChatPage currentUserId={user.id} />
    </div>
  );
}
