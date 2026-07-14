"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ApiError } from "@/lib/api-client";
import { usePublicCategories } from "@/hooks/use-categories";
import { useCreateArticle, useSubmitArticle, useUpdateArticle } from "@/hooks/use-articles";
import { articleFormSchema, type ArticleFormValues } from "@/validations/article.schema";
import type { Article } from "@/types/article";
import { ImageUploadField } from "./image-upload-field";
import { RichTextEditor } from "./rich-text-editor";
import { TagInput } from "./tag-input";

function toFormValues(article?: Article): ArticleFormValues {
  return {
    headline: article?.headline ?? "",
    shortDescription: article?.shortDescription ?? "",
    contentRich: article?.contentRich ?? "",
    featuredImageUrl: article?.featuredImageUrl ?? "",
    mediaUrls: article?.mediaUrls ?? [],
    categoryId: article?.categoryId ?? "",
    tags: article?.tags.map((t) => t.tag.name) ?? [],
    location: article?.location ?? "",
    seoMeta: {
      title: article?.seoMeta.title ?? "",
      description: article?.seoMeta.description ?? "",
      keywords: article?.seoMeta.keywords ?? [],
    },
  };
}

export function ArticleForm({ article }: { article?: Article }) {
  const router = useRouter();
  const [currentId, setCurrentId] = useState<string | undefined>(article?.id);
  const [formError, setFormError] = useState<string | null>(null);
  const isEditable = !article || article.status === "DRAFT" || article.status === "REJECTED";

  const categories = usePublicCategories();
  const createArticle = useCreateArticle();
  const updateArticle = useUpdateArticle(currentId ?? "");
  const submitArticle = useSubmitArticle();

  const form = useForm<ArticleFormValues>({
    resolver: zodResolver(articleFormSchema),
    defaultValues: toFormValues(article),
  });

  async function onSave(values: ArticleFormValues) {
    setFormError(null);
    try {
      if (currentId) {
        await updateArticle.mutateAsync(values);
        toast.success("Draft saved.");
      } else {
        const created = await createArticle.mutateAsync(values);
        setCurrentId(created.id);
        toast.success("Draft created.");
        router.replace(`/reporter/articles/${created.id}/edit`);
      }
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : "Failed to save article.");
    }
  }

  async function onSubmitForReview() {
    if (!currentId) return;
    setFormError(null);
    try {
      await form.handleSubmit(async (values) => {
        if (currentId) await updateArticle.mutateAsync(values);
      })();
      await submitArticle.mutateAsync(currentId);
      toast.success("Submitted for review.");
      router.push("/reporter/articles");
    } catch (error) {
      setFormError(error instanceof ApiError ? error.message : "Failed to submit article.");
    }
  }

  const busy = createArticle.isPending || updateArticle.isPending || submitArticle.isPending;

  return (
    <form onSubmit={form.handleSubmit(onSave)} className="flex flex-col gap-6">
      {formError && (
        <Alert variant="destructive">
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      )}

      {article?.status === "REJECTED" && article.feedbackNote && (
        <Alert variant="destructive">
          <AlertDescription>
            <strong>Editorial feedback:</strong> {article.feedbackNote}
          </AlertDescription>
        </Alert>
      )}

      {!isEditable && (
        <Alert>
          <AlertDescription>
            This article is {article?.status.toLowerCase().replace("_", " ")} and can no longer
            be edited.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Content</CardTitle>
          <CardDescription>The headline, summary, and body of the article.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="headline">Headline</Label>
            <Input id="headline" disabled={!isEditable} {...form.register("headline")} />
            {form.formState.errors.headline && (
              <p className="text-sm text-destructive">{form.formState.errors.headline.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="shortDescription">Short description</Label>
            <Textarea
              id="shortDescription"
              rows={2}
              disabled={!isEditable}
              {...form.register("shortDescription")}
            />
            {form.formState.errors.shortDescription && (
              <p className="text-sm text-destructive">
                {form.formState.errors.shortDescription.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Featured image</Label>
            <Controller
              control={form.control}
              name="featuredImageUrl"
              render={({ field }) =>
                isEditable ? (
                  <ImageUploadField value={field.value} onChange={field.onChange} />
                ) : (
                  <p className="text-sm text-muted-foreground">{field.value}</p>
                )
              }
            />
            {form.formState.errors.featuredImageUrl && (
              <p className="text-sm text-destructive">
                {form.formState.errors.featuredImageUrl.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Article body</Label>
            <Controller
              control={form.control}
              name="contentRich"
              render={({ field }) => (
                <RichTextEditor content={field.value} onChange={field.onChange} />
              )}
            />
            {form.formState.errors.contentRich && (
              <p className="text-sm text-destructive">{form.formState.errors.contentRich.message}</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Metadata</CardTitle>
          <CardDescription>Category, tags, and location.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label>Category</Label>
            <Controller
              control={form.control}
              name="categoryId"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange} disabled={!isEditable}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category">
                      {(value: string) =>
                        categories.data?.find((category) => category.id === value)?.name ??
                        "Select a category"
                      }
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {categories.data?.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {form.formState.errors.categoryId && (
              <p className="text-sm text-destructive">{form.formState.errors.categoryId.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Tags</Label>
            <Controller
              control={form.control}
              name="tags"
              render={({ field }) => (
                <TagInput value={field.value ?? []} onChange={field.onChange} />
              )}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="location">Location (optional)</Label>
            <Input id="location" disabled={!isEditable} {...form.register("location")} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>SEO</CardTitle>
          <CardDescription>
            Auto-generated from the headline/description if left blank.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="seoTitle">Meta title</Label>
            <Input id="seoTitle" disabled={!isEditable} {...form.register("seoMeta.title")} />
            {form.formState.errors.seoMeta?.title && (
              <p className="text-sm text-destructive">
                {form.formState.errors.seoMeta.title.message}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="seoDescription">Meta description</Label>
            <Textarea
              id="seoDescription"
              rows={2}
              disabled={!isEditable}
              {...form.register("seoMeta.description")}
            />
            <p className="text-xs text-muted-foreground">
              If provided, must be 50-160 characters.
            </p>
            {form.formState.errors.seoMeta?.description && (
              <p className="text-sm text-destructive">
                {form.formState.errors.seoMeta.description.message}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {isEditable && (
        <div className="flex justify-end gap-2">
          <Button type="submit" variant="outline" disabled={busy}>
            Save draft
          </Button>
          <Button type="button" disabled={busy || !currentId} onClick={onSubmitForReview}>
            Submit for review
          </Button>
        </div>
      )}
    </form>
  );
}
