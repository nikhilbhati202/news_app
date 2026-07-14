"use client";

import { useState } from "react";
import { MoreHorizontalIcon } from "lucide-react";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ApiError } from "@/lib/api-client";
import { useDeleteReporter, useUpdateReporterStatus } from "@/hooks/use-reporters";
import type { Reporter } from "@/types/reporter";

export function ReporterRowActions({ reporter }: { reporter: Reporter }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const updateStatus = useUpdateReporterStatus();
  const deleteReporter = useDeleteReporter();

  async function toggleStatus() {
    try {
      await updateStatus.mutateAsync({ id: reporter.id, isActive: !reporter.isActive });
      toast.success(reporter.isActive ? "Reporter disabled." : "Reporter enabled.");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Failed to update status.");
    }
  }

  async function handleDelete() {
    try {
      await deleteReporter.mutateAsync(reporter.id);
      toast.success("Reporter deleted.");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Failed to delete reporter.");
    } finally {
      setConfirmDelete(false);
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
          <MoreHorizontalIcon />
          <span className="sr-only">Actions</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={toggleStatus} disabled={updateStatus.isPending}>
            {reporter.isActive ? "Disable" : "Enable"}
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onClick={() => setConfirmDelete(true)}>
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {reporter.email}?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the account. This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={deleteReporter.isPending}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
