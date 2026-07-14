"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useReporters } from "@/hooks/use-reporters";
import { ProvisionReporterDialog } from "./provision-reporter-dialog";
import { ReporterRowActions } from "./reporter-row-actions";

const PAGE_SIZE = 10;

export function ReportersTable() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const query = useReporters({ page, limit: PAGE_SIZE, search: search || undefined });
  const data = query.data;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <Input
          placeholder="Search by email…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="max-w-xs"
        />
        <ProvisionReporterDialog />
      </div>

      <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Email</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {query.isLoading && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  Loading…
                </TableCell>
              </TableRow>
            )}
            {!query.isLoading && data?.items.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  No reporters yet.
                </TableCell>
              </TableRow>
            )}
            {data?.items.map((reporter) => (
              <TableRow key={reporter.id}>
                <TableCell className="font-medium">{reporter.email}</TableCell>
                <TableCell className="text-muted-foreground">
                  {reporter.profileData.displayName ?? "—"}
                </TableCell>
                <TableCell>
                  {reporter.lockedUntil && new Date(reporter.lockedUntil) > new Date() ? (
                    <Badge variant="destructive">Locked</Badge>
                  ) : reporter.isActive ? (
                    <Badge variant="secondary">Active</Badge>
                  ) : (
                    <Badge variant="outline">Disabled</Badge>
                  )}
                  {reporter.mustChangePassword && (
                    <Badge variant="outline" className="ml-1.5">
                      Pending setup
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {new Date(reporter.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <ReporterRowActions reporter={reporter} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Page {data.page} of {data.totalPages} ({data.total} total)
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= data.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
