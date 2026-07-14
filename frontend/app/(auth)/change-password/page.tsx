import { ChangePasswordForm } from "@/features/auth/components/change-password-form";

export const metadata = { title: "Change password" };

export default async function ChangePasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ forced?: string }>;
}) {
  const { forced } = await searchParams;
  return <ChangePasswordForm forced={forced === "1"} />;
}
