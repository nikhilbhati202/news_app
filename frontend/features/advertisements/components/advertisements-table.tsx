"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ApiError } from "@/lib/api-client";
import {
  useAdvertisements,
  useDeleteAdvertisement,
  useUpdateAdvertisement,
} from "@/hooks/use-advertisements";
import type { AdPlacement } from "@/types/advertisement";
import { AdvertisementFormDialog } from "./advertisement-form-dialog";
import { AdvertisementStatusBadge } from "./advertisement-status-badge";

const PLACEMENT_OPTIONS: { label: string; value: AdPlacement | "ALL" }[] = [
  { label: "All placements", value: "ALL" },
  { label: "Banner", value: "BANNER" },
  { label: "Sidebar", value: "SIDEBAR" },
  { label: "Popup", value: "POPUP" },
];

export function AdvertisementsTable() {
  const [placement, setPlacement] = useState<AdPlacement | "ALL">("ALL");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const query = useAdvertisements({
    placementType: placement === "ALL" ? undefined : placement,
    limit: 20,
  });
  const updateAd = useUpdateAdvertisement();
  const deleteAd = useDeleteAdvertisement();
  const data = query.data;

  async function handleToggle(id: string, isActive: boolean) {
    try {
      await updateAd.mutateAsync({ id, isActive: !isActive });
      toast.success(isActive ? "Advertisement disabled." : "Advertisement enabled.");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Failed to update.");
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    try {
      await deleteAd.mutateAsync(deleteId);
      toast.success("Advertisement deleted.");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Failed to delete.");
    } finally {
      setDeleteId(null);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <Select value={placement} onValueChange={(v) => setPlacement(v as AdPlacement | "ALL")}>
          <SelectTrigger className="w-48">
            <SelectValue>
              {(value: AdPlacement | "ALL") =>
                PLACEMENT_OPTIONS.find((o) => o.value === value)?.label
              }
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {PLACEMENT_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <AdvertisementFormDialog />
      </div>

      <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Placement</TableHead>
              <TableHead>Schedule</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Impressions</TableHead>
              <TableHead>Clicks</TableHead>
              <TableHead className="w-48" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {!query.isLoading && data?.items.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground">
                  No advertisements yet.
                </TableCell>
              </TableRow>
            )}
            {data?.items.map((ad) => (
              <TableRow key={ad.id}>
                <TableCell className="font-medium">{ad.placementType}</TableCell>
                <TableCell className="text-muted-foreground">
                  {new Date(ad.scheduleStart).toLocaleString()} –{" "}
                  {new Date(ad.scheduleEnd).toLocaleString()}
                </TableCell>
                <TableCell>
                  <AdvertisementStatusBadge ad={ad} />
                </TableCell>
                <TableCell>{ad.telemetry.impressions}</TableCell>
                <TableCell>{ad.telemetry.clicks}</TableCell>
                <TableCell className="flex justify-end gap-1">
                  <AdvertisementFormDialog advertisement={ad} />
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={updateAd.isPending}
                    onClick={() => handleToggle(ad.id, ad.isActive)}
                  >
                    {ad.isActive ? "Disable" : "Enable"}
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setDeleteId(ad.id)}>
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={Boolean(deleteId)} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this advertisement?</AlertDialogTitle>
            <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
