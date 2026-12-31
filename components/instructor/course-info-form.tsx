"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Loader2, Save, Image as ImageIcon } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CourseInfoFormProps {
  course: {
    id: string;
    title: string;
    description: string | null;
    price: number | null;
    salePrice: number | null;
    thumbnail: string | null;
    published: boolean;
    language: string;
    level: string;
    outcomes: string[];
    isBestseller: boolean;
    categoryId: string | null;
  };
  categories: {
    id: string;
    name: string;
  }[];
  publishBlockers: string[];
}

export function CourseInfoForm({ course, categories, publishBlockers }: CourseInfoFormProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: course.title,
    description: course.description || "",
    price: course.price || 0,
    salePrice: course.salePrice || 0,
    thumbnail: course.thumbnail || "",
    categoryId: course.categoryId || "",
    language: course.language,
    level: course.level,
    outcomes: course.outcomes.join("\n"),
    isBestseller: course.isBestseller,
    published: course.published,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: id === "price" || id === "salePrice" ? parseFloat(value) || 0 : value,
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/courses/${course.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          outcomes: formData.outcomes
            .split("\n")
            .map((outcome) => outcome.trim())
            .filter(Boolean),
        }),
      });

      if (response.status === 403) {
        toast.error("Account Pending Approval", {
          description: "You cannot update course details until your account is approved by an administrator."
        });
        return;
      }

      if (response.status === 400) {
        const payload = await response.json().catch(() => null);
        const blockers = Array.isArray(payload?.blockers) ? payload.blockers : [];
        toast.error(payload?.error || "Course is not ready to publish", {
          description: blockers[0] || "Review the publishing requirements and try again.",
        });
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to update course");
      }

      toast.success("Course updated successfully");
      router.refresh();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-end">
        <Button onClick={handleSubmit} disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Save Changes
            </>
          )}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="grid gap-2">
            <Label htmlFor="title">Course Title</Label>
            <Input id="title" value={formData.title} onChange={handleChange} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea 
              id="description" 
              className="h-32" 
              value={formData.description} 
              onChange={handleChange} 
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="language">Language</Label>
              <Input id="language" value={formData.language} onChange={handleChange} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="level">Level</Label>
              <Input id="level" value={formData.level} onChange={handleChange} />
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="category">Category</Label>
            <Select
              value={formData.categoryId}
              onValueChange={(value) =>
                setFormData((prev) => ({ ...prev, categoryId: value }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="price">Price ($)</Label>
              <Input 
                id="price" 
                type="number" 
                min="0"
                step="0.01"
                value={formData.price} 
                onChange={handleChange} 
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="salePrice">Sale Price ($)</Label>
              <Input 
                id="salePrice" 
                type="number" 
                min="0"
                step="0.01"
                value={formData.salePrice} 
                onChange={handleChange} 
              />
              <p className="text-xs text-muted-foreground">Optional discounted price</p>
            </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="outcomes">Learning Outcomes</Label>
            <Textarea
              id="outcomes"
              className="h-32"
              value={formData.outcomes}
              onChange={handleChange}
              placeholder={"One outcome per line\nBuild secure course flows\nTrack learner progress"}
            />
            <p className="text-xs text-muted-foreground">
              Add one concrete outcome per line. These appear on the public course page.
            </p>
          </div>
        </div>
        <div className="space-y-6">
          <div className="grid gap-2">
            <Label>Course Thumbnail</Label>
            <div className="aspect-video bg-muted rounded-lg border-2 border-dashed border-border/50 flex items-center justify-center relative overflow-hidden group">
              {formData.thumbnail ? (
                <Image src={formData.thumbnail} alt="Thumbnail" fill className="object-cover" />
              ) : (
                <div className="text-center p-4">
                  <ImageIcon className="h-10 w-10 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No thumbnail uploaded</p>
                </div>
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Button variant="secondary" size="sm" type="button">
                  Change Image
                </Button>
              </div>
            </div>
            <p className="text-xs text-muted-foreground text-center">
              Image upload functionality coming soon.
            </p>
          </div>
          <div className="space-y-4 rounded-lg border border-border/50 p-4">
            {publishBlockers.length > 0 && !course.published && (
              <div className="rounded-md border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-900">
                <p className="font-medium">Publishing requirements</p>
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {publishBlockers.map((blocker) => (
                    <li key={blocker}>{blocker}</li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex items-center justify-between gap-4">
              <div>
                <Label htmlFor="published" className="text-base">
                  Published
                </Label>
                <p className="text-sm text-muted-foreground">
                  Published courses appear in the public catalog.
                </p>
              </div>
              <Switch
                id="published"
                checked={formData.published}
                onCheckedChange={(checked) =>
                  setFormData((prev) => ({ ...prev, published: checked }))
                }
                disabled={publishBlockers.length > 0 && !course.published}
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <Label htmlFor="isBestseller" className="text-base">
                  Bestseller
                </Label>
                <p className="text-sm text-muted-foreground">
                  Highlights this course in public course metadata.
                </p>
              </div>
              <Switch
                id="isBestseller"
                checked={formData.isBestseller}
                onCheckedChange={(checked) =>
                  setFormData((prev) => ({ ...prev, isBestseller: checked }))
                }
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
