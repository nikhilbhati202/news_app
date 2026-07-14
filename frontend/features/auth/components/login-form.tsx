"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { ApiError } from "@/lib/api-client";
import { useLogin, useLoginMfa, useMfaEnable } from "@/hooks/use-auth";
import {
  loginSchema,
  mfaEnableSchema,
  mfaVerifySchema,
  type LoginFormValues,
  type MfaEnableFormValues,
  type MfaVerifyFormValues,
} from "@/validations/auth.schema";
import type { PublicUser } from "@/types/auth";

type Step =
  | { kind: "password" }
  | { kind: "mfa"; challengeToken: string }
  | { kind: "mfa_setup"; setupToken: string; qrCodeDataUrl: string; secret: string };

export function LoginForm() {
  const router = useRouter();
  const [step, setStep] = useState<Step>({ kind: "password" });
  const [formError, setFormError] = useState<string | null>(null);

  const login = useLogin();
  const loginMfa = useLoginMfa();
  const mfaEnable = useMfaEnable();

  const passwordForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", rememberMe: false },
  });
  const mfaForm = useForm<MfaVerifyFormValues>({
    resolver: zodResolver(mfaVerifySchema),
    defaultValues: { code: "" },
  });
  const mfaEnableForm = useForm<MfaEnableFormValues>({
    resolver: zodResolver(mfaEnableSchema),
    defaultValues: { code: "" },
  });

  function goToDashboard(user: PublicUser) {
    if (user.mustChangePassword) {
      router.push("/change-password?forced=1");
      return;
    }
    router.push(user.role === "SUPER_ADMIN" ? "/admin" : "/reporter");
    router.refresh();
  }

  async function onPasswordSubmit(values: LoginFormValues) {
    setFormError(null);
    try {
      const result = await login.mutateAsync(values);
      if (result.status === "authenticated") {
        goToDashboard(result.user);
      } else if (result.status === "mfa_required") {
        setStep({ kind: "mfa", challengeToken: result.challengeToken });
      } else {
        setStep({
          kind: "mfa_setup",
          setupToken: result.setupToken,
          qrCodeDataUrl: result.qrCodeDataUrl,
          secret: result.secret,
        });
      }
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : "Login failed.");
    }
  }

  async function onMfaSubmit(values: MfaVerifyFormValues) {
    if (step.kind !== "mfa") return;
    setFormError(null);
    try {
      const result = await loginMfa.mutateAsync({
        challengeToken: step.challengeToken,
        code: values.code,
      });
      if (result.status === "authenticated") {
        goToDashboard(result.user);
      }
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : "Verification failed.");
    }
  }

  async function onMfaEnableSubmit(values: MfaEnableFormValues) {
    if (step.kind !== "mfa_setup") return;
    setFormError(null);
    try {
      const result = await mfaEnable.mutateAsync({
        setupToken: step.setupToken,
        code: values.code,
      });
      if (result.status === "authenticated") {
        goToDashboard(result.user);
      }
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : "Verification failed.");
    }
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>
          {step.kind === "password" && "Sign in"}
          {step.kind === "mfa" && "Two-factor verification"}
          {step.kind === "mfa_setup" && "Set up two-factor authentication"}
        </CardTitle>
        <CardDescription>
          {step.kind === "password" && "Enter your credentials to continue."}
          {step.kind === "mfa" && "Enter the 6-digit code from your authenticator app."}
          {step.kind === "mfa_setup" &&
            "Super Admin accounts require an authenticator app. Scan the code below."}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {formError && (
          <Alert variant="destructive">
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        )}

        {step.kind === "password" && (
          <form
            onSubmit={passwordForm.handleSubmit(onPasswordSubmit)}
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" autoComplete="username" {...passwordForm.register("email")} />
              {passwordForm.formState.errors.email && (
                <p className="text-sm text-destructive">
                  {passwordForm.formState.errors.email.message}
                </p>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                {...passwordForm.register("password")}
              />
              {passwordForm.formState.errors.password && (
                <p className="text-sm text-destructive">
                  {passwordForm.formState.errors.password.message}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <input
                id="rememberMe"
                type="checkbox"
                className="size-4 rounded border-input"
                {...passwordForm.register("rememberMe")}
              />
              <Label htmlFor="rememberMe" className="font-normal">
                Remember me
              </Label>
            </div>
            <Button type="submit" disabled={login.isPending} className="w-full">
              {login.isPending ? "Signing in..." : "Sign in"}
            </Button>
            <a
              href="/forgot-password"
              className="text-center text-sm text-muted-foreground hover:text-foreground"
            >
              Forgot password?
            </a>
          </form>
        )}

        {step.kind === "mfa" && (
          <form onSubmit={mfaForm.handleSubmit(onMfaSubmit)} className="flex flex-col gap-4">
            <div className="flex flex-col items-center gap-2">
              <Controller
                control={mfaForm.control}
                name="code"
                render={({ field }) => (
                  <InputOTP maxLength={6} value={field.value} onChange={field.onChange}>
                    <InputOTPGroup>
                      {Array.from({ length: 6 }).map((_, i) => (
                        <InputOTPSlot key={i} index={i} />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                )}
              />
              {mfaForm.formState.errors.code && (
                <p className="text-sm text-destructive">
                  {mfaForm.formState.errors.code.message}
                </p>
              )}
            </div>
            <Button type="submit" disabled={loginMfa.isPending} className="w-full">
              {loginMfa.isPending ? "Verifying..." : "Verify"}
            </Button>
          </form>
        )}

        {step.kind === "mfa_setup" && (
          <form
            onSubmit={mfaEnableForm.handleSubmit(onMfaEnableSubmit)}
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col items-center gap-2">
              <Image
                src={step.qrCodeDataUrl}
                alt="MFA QR code"
                width={180}
                height={180}
                unoptimized
              />
              <p className="text-xs text-muted-foreground">
                Can&apos;t scan? Enter this code manually:
              </p>
              <code className="rounded bg-muted px-2 py-1 text-xs">{step.secret}</code>
            </div>
            <div className="flex flex-col items-center gap-2">
              <Controller
                control={mfaEnableForm.control}
                name="code"
                render={({ field }) => (
                  <InputOTP maxLength={6} value={field.value} onChange={field.onChange}>
                    <InputOTPGroup>
                      {Array.from({ length: 6 }).map((_, i) => (
                        <InputOTPSlot key={i} index={i} />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>
                )}
              />
              {mfaEnableForm.formState.errors.code && (
                <p className="text-sm text-destructive">
                  {mfaEnableForm.formState.errors.code.message}
                </p>
              )}
            </div>
            <Button type="submit" disabled={mfaEnable.isPending} className="w-full">
              {mfaEnable.isPending ? "Enabling..." : "Enable & sign in"}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
