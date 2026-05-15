import { redirect } from "next/navigation";

// The standalone messages queue is replaced by the unified Inbox.
export default function MessagesQueuePage() {
  redirect("/inbox");
}
