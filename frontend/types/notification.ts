export type NotificationType =
  | "REPORTER_PROVISIONED"
  | "ARTICLE_SUBMITTED"
  | "ARTICLE_APPROVED"
  | "ARTICLE_REJECTED"
  | "ARTICLE_PUBLISHED"
  | "CHAT_MESSAGE"
  | "AD_EXPIRING_SOON"
  | "PASSWORD_CHANGED"
  | "CONCURRENT_SESSION_DETECTED";

export interface AppNotification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}
