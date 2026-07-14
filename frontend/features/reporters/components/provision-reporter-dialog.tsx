"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ApiError } from "@/lib/api-client";
import { useProvisionReporter } from "@/hooks/use-reporters";
import {
  provisionReporterSchema,
  type ProvisionReporterFormValues,
} from "@/validations/reporter.schema";

export function ProvisionReporterDialog() {
  const [open, setOpen] = useState(false);
  const [onboardingLink, setOnboardingLink] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const provision = useProvisionReporter();

  const form = useForm<ProvisionReporterFormValues>({
    resolver: zodResolver(provisionReporterSchema),
    defaultValues: { email: "", displayName: "", bio: "" },
  });

  async function onSubmit(values: ProvisionReporterFormValues) {
    setFormError(null);
    try {
      const result = await provision.mutateAsync({
        email: values.email,
        displayName: values.displayName || undefined,
        bio: values.bio || undefined,
      });
      toast.success(`Reporter account created for ${values.email}`);
      setOnboardingLink(
        `${window.location.origin}/reset-password?token=${result.onboardingToken}`,
      );
      form.reset();
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : "Failed to create reporter.");
    }
  }

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) {
      setOnboardingLink(null);
      setFormError(null);
      form.reset();
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button />}>Add reporter</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Provision a reporter account</DialogTitle>
          <DialogDescription>
            Creates a News Reporter identity. They set their own password via the
            onboarding link below (no email delivery yet — Phase 8).
          </DialogDescription>
        </DialogHeader>

        {onboardingLink ? (
          <div className="flex flex-col gap-3">
            <Alert>
              <AlertDescription>
                Account created. Share this one-time onboarding link with the reporter
                (expires in 1 hour):
              </AlertDescription>
            </Alert>
            <code className="break-all rounded bg-muted px-2 py-1.5 text-xs">
              {onboardingLink}
            </code>
            <DialogFooter>
              <Button onClick={() => handleOpenChange(false)}>Done</Button>
            </DialogFooter>
          </div>
        ) : (
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
            {formError && (
              <Alert variant="destructive">
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            )}
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" {...form.register("email")} />
              {form.formState.errors.email && (
                <p className="text-sm text-destructive">{form.formState.errors.email.message}</p>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="displayName">Display name (optional)</Label>
              <Input id="displayName" {...form.register("displayName")} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="bio">Bio (optional)</Label>
              <Textarea id="bio" rows={3} {...form.register("bio")} />
            </div>
            <DialogFooter>
              <Button type="submit" disabled={provision.isPending}>
                {provision.isPending ? "Creating..." : "Create reporter"}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
