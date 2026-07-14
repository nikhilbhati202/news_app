"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ApiError } from "@/lib/api-client";
import { ImageUploadField } from "@/features/articles/components/image-upload-field";
import { useCreateAdvertisement, useUpdateAdvertisement } from "@/hooks/use-advertisements";
import type { Advertisement } from "@/types/advertisement";
import {
  advertisementFormSchema,
  type AdvertisementFormValues,
} from "@/validations/advertisement.schema";

const PLACEMENT_LABELS: Record<AdvertisementFormValues["placementType"], string> = {
  BANNER: "Banner",
  SIDEBAR: "Sidebar",
  POPUP: "Popup",
};

function toDatetimeLocal(iso?: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  const offsetMs = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

export function AdvertisementFormDialog({ advertisement }: { advertisement?: Advertisement }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        {advertisement ? "Edit" : "New advertisement"}
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{advertisement ? "Edit advertisement" : "New advertisement"}</DialogTitle>
          <DialogDescription>
            Banner, sidebar, and popup placements are scheduled by absolute start/end time.
          </DialogDescription>
        </DialogHeader>
        {/* Keyed so each open re-mounts with fresh defaults instead of resetting via effect. */}
        {open && (
          <AdvertisementForm
            key={advertisement?.id ?? "new"}
            advertisement={advertisement}
            onDone={() => setOpen(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function AdvertisementForm({
  advertisement,
  onDone,
}: {
  advertisement?: Advertisement;
  onDone: () => void;
}) {
  const [formError, setFormError] = useState<string | null>(null);
  const createAd = useCreateAdvertisement();
  const updateAd = useUpdateAdvertisement();

  const form = useForm<AdvertisementFormValues>({
    resolver: zodResolver(advertisementFormSchema),
    defaultValues: {
      placementType: advertisement?.placementType ?? "BANNER",
      assetUrl: advertisement?.assetUrl ?? "",
      targetRedirectUrl: advertisement?.targetRedirectUrl ?? "",
      scheduleStart: toDatetimeLocal(advertisement?.scheduleStart),
      scheduleEnd: toDatetimeLocal(advertisement?.scheduleEnd),
    },
  });

  async function onSubmit(values: AdvertisementFormValues) {
    setFormError(null);
    const payload = {
      ...values,
      scheduleStart: new Date(values.scheduleStart).toISOString(),
      scheduleEnd: new Date(values.scheduleEnd).toISOString(),
    };
    try {
      if (advertisement) {
        await updateAd.mutateAsync({ id: advertisement.id, ...payload });
        toast.success("Advertisement updated.");
      } else {
        await createAd.mutateAsync(payload);
        toast.success("Advertisement created.");
      }
      onDone();
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : "Failed to save advertisement.");
    }
  }

  const busy = createAd.isPending || updateAd.isPending;

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
      {formError && (
        <Alert variant="destructive">
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-1.5">
        <Label>Placement</Label>
        <Controller
          control={form.control}
          name="placementType"
          render={({ field }) => (
            <Select value={field.value} onValueChange={field.onChange}>
              <SelectTrigger>
                <SelectValue>
                  {(value: AdvertisementFormValues["placementType"]) => PLACEMENT_LABELS[value]}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {Object.entries(PLACEMENT_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Creative</Label>
        <Controller
          control={form.control}
          name="assetUrl"
          render={({ field }) => <ImageUploadField value={field.value} onChange={field.onChange} />}
        />
        {form.formState.errors.assetUrl && (
          <p className="text-sm text-destructive">{form.formState.errors.assetUrl.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="targetRedirectUrl">Redirect URL</Label>
        <Input
          id="targetRedirectUrl"
          placeholder="https://example.com/promo"
          {...form.register("targetRedirectUrl")}
        />
        {form.formState.errors.targetRedirectUrl && (
          <p className="text-sm text-destructive">
            {form.formState.errors.targetRedirectUrl.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="scheduleStart">Start</Label>
          <Input id="scheduleStart" type="datetime-local" {...form.register("scheduleStart")} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="scheduleEnd">End</Label>
          <Input id="scheduleEnd" type="datetime-local" {...form.register("scheduleEnd")} />
          {form.formState.errors.scheduleEnd && (
            <p className="text-sm text-destructive">{form.formState.errors.scheduleEnd.message}</p>
          )}
        </div>
      </div>

      <DialogFooter>
        <Button type="submit" disabled={busy}>
          {advertisement ? "Save changes" : "Create advertisement"}
        </Button>
      </DialogFooter>
    </form>
  );
}
