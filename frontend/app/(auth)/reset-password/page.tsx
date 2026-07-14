import { ResetPasswordForm } from "@/features/auth/components/reset-password-form";
import { Alert, AlertDescription } from "@/components/ui/alert";

export const metadata = { title: "Reset password" };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  if (!token) {
    return (
      <Alert variant="destructive" className="w-full max-w-sm">
        <AlertDescription>
          This reset link is missing its token. Request a new one from the forgot password page.
        </AlertDescription>
      </Alert>
    );
  }

  return <ResetPasswordForm token={token} />;
}
