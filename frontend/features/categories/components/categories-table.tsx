"use client";

import { useState } from "react";
import { toast } from "sonner";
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
import { ApiError } from "@/lib/api-client";
import { useAdminCategories, useCreateCategory, useUpdateCategory } from "@/hooks/use-categories";

export function CategoriesTable() {
  const [name, setName] = useState("");
  const query = useAdminCategories();
  const createCategory = useCreateCategory();
  const updateCategory = useUpdateCategory();

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    try {
      await createCategory.mutateAsync(name.trim());
      toast.success("Category created.");
      setName("");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Failed to create category.");
    }
  }

  async function handleToggle(id: string, isEnabled: boolean) {
    try {
      await updateCategory.mutateAsync({ id, isEnabled: !isEnabled });
      toast.success(isEnabled ? "Category disabled." : "Category enabled.");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Failed to update category.");
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <form onSubmit={handleCreate} className="flex max-w-sm gap-2">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New category name…"
        />
        <Button type="submit" disabled={createCategory.isPending}>
          Add
        </Button>
      </form>

      <div className="overflow-hidden rounded-xl ring-1 ring-foreground/10">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="w-32" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {query.data?.map((category) => (
              <TableRow key={category.id}>
                <TableCell className="font-medium">{category.name}</TableCell>
                <TableCell className="text-muted-foreground">{category.slug}</TableCell>
                <TableCell>
                  <Badge variant={category.isEnabled ? "secondary" : "outline"}>
                    {category.isEnabled ? "Enabled" : "Disabled"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={updateCategory.isPending}
                    onClick={() => handleToggle(category.id, category.isEnabled)}
                  >
                    {category.isEnabled ? "Disable" : "Enable"}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
