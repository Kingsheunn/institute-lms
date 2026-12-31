"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { File, Loader2, Save, Upload, X } from "lucide-react";
import { toast } from "sonner";
import type { Lesson, LessonAttachment } from "./curriculum-editor";

type LessonEditorProps = {
  courseId: string;
  lesson: Lesson | null;
  isApproved: boolean;
  onLessonUpdated: (lesson: Lesson) => void;
};

export function LessonEditor({
  courseId,
  lesson,
  isApproved,
  onLessonUpdated,
}: LessonEditorProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [isAttachmentSaving, setIsAttachmentSaving] = useState(false);
  const [attachments, setAttachments] = useState<LessonAttachment[]>([]);
  const [newAttachment, setNewAttachment] = useState({ name: "", url: "" });
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    videoUrl: "",
    pdfUrl: "",
    durationSeconds: 0,
    isFree: false,
  });

  useEffect(() => {
    setAttachments(lesson?.attachments ?? []);
    setNewAttachment({ name: "", url: "" });
    setFormData({
      title: lesson?.title ?? "",
      content: lesson?.content ?? "",
      videoUrl: lesson?.videoUrl ?? "",
      pdfUrl: lesson?.pdfUrl ?? "",
      durationSeconds: lesson?.durationSeconds ?? 0,
      isFree: lesson?.isFree ?? false,
    });
  }, [lesson]);

  if (!lesson) {
    return (
      <div className="rounded-lg border border-dashed p-6 text-sm text-muted-foreground">
        Select a lesson from the curriculum to edit its title, notes, media URLs, preview status, and resources.
      </div>
    );
  }

  const selectedLesson = lesson;

  async function handleSave() {
    if (!isApproved) {
      toast.error("Account Pending Approval", {
        description: "You cannot save lesson changes until your account is approved.",
      });
      return;
    }

    if (!formData.title.trim()) {
      toast.error("Lesson title is required");
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch(`/api/courses/${courseId}/lessons/${selectedLesson.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.title.trim(),
          content: formData.content,
          videoUrl: formData.videoUrl.trim() || null,
          pdfUrl: formData.pdfUrl.trim() || null,
          durationSeconds: formData.durationSeconds,
          isFree: formData.isFree,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update lesson");
      }

      const updatedLesson = await response.json();
      onLessonUpdated(updatedLesson);
      toast.success("Lesson saved");
    } catch {
      toast.error("Could not save lesson");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleAddAttachment() {
    if (!isApproved) {
      toast.error("Account Pending Approval", {
        description: "You cannot upload resources until your account is approved.",
      });
      return;
    }

    if (!newAttachment.name.trim() || !newAttachment.url.trim()) {
      toast.error("Please provide attachment name and URL");
      return;
    }

    setIsAttachmentSaving(true);
    try {
      const response = await fetch(`/api/courses/${courseId}/lessons/${selectedLesson.id}/attachments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newAttachment.name.trim(),
          url: newAttachment.url.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add attachment");
      }

      const attachment = await response.json();
      const nextAttachments = [...attachments, attachment];
      setAttachments(nextAttachments);
      onLessonUpdated({ ...selectedLesson, attachments: nextAttachments });
      setNewAttachment({ name: "", url: "" });
      toast.success("Attachment added");
    } catch {
      toast.error("Could not add attachment");
    } finally {
      setIsAttachmentSaving(false);
    }
  }

  async function handleRemoveAttachment(attachmentId: string) {
    if (!isApproved) {
      toast.error("Account Pending Approval", {
        description: "You cannot remove resources until your account is approved.",
      });
      return;
    }

    setIsAttachmentSaving(true);
    try {
      const response = await fetch(
        `/api/courses/${courseId}/lessons/${selectedLesson.id}/attachments/${attachmentId}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        throw new Error("Failed to remove attachment");
      }

      const nextAttachments = attachments.filter((attachment) => attachment.id !== attachmentId);
      setAttachments(nextAttachments);
      onLessonUpdated({ ...selectedLesson, attachments: nextAttachments });
      toast.success("Attachment removed");
    } catch {
      toast.error("Could not remove attachment");
    } finally {
      setIsAttachmentSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {!isApproved && (
        <div className="border-l-4 border-yellow-400 bg-yellow-50 p-4 text-sm text-yellow-800">
          Your account is pending approval. You cannot upload resources or save changes.
        </div>
      )}

      <div className="space-y-4">
        <div className="grid gap-2">
          <Label htmlFor="lesson-title">Lesson Title</Label>
          <Input
            id="lesson-title"
            value={formData.title}
            onChange={(event) =>
              setFormData((current) => ({ ...current, title: event.target.value }))
            }
            disabled={!isApproved || isSaving}
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="lesson-content">Lesson Notes</Label>
          <Textarea
            id="lesson-content"
            className="min-h-32"
            value={formData.content}
            onChange={(event) =>
              setFormData((current) => ({ ...current, content: event.target.value }))
            }
            disabled={!isApproved || isSaving}
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="lesson-video-url">Video URL</Label>
          <Input
            id="lesson-video-url"
            value={formData.videoUrl}
            onChange={(event) =>
              setFormData((current) => ({ ...current, videoUrl: event.target.value }))
            }
            disabled={!isApproved || isSaving}
            placeholder="https://example.com/video.mp4"
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="lesson-pdf-url">PDF URL</Label>
          <Input
            id="lesson-pdf-url"
            value={formData.pdfUrl}
            onChange={(event) =>
              setFormData((current) => ({ ...current, pdfUrl: event.target.value }))
            }
            disabled={!isApproved || isSaving}
            placeholder="https://example.com/slides.pdf"
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="lesson-duration">Duration (seconds)</Label>
          <Input
            id="lesson-duration"
            type="number"
            min="0"
            value={formData.durationSeconds}
            onChange={(event) =>
              setFormData((current) => ({
                ...current,
                durationSeconds: Math.max(0, Number(event.target.value) || 0),
              }))
            }
            disabled={!isApproved || isSaving}
          />
        </div>

        <div className="flex items-center justify-between gap-4 rounded-lg border border-border/50 p-4">
          <div className="space-y-0.5">
            <Label htmlFor="lesson-is-free" className="text-base">
              Free Preview
            </Label>
            <p className="text-sm text-muted-foreground">
              Allow students to watch this lesson without enrolling.
            </p>
          </div>
          <Switch
            id="lesson-is-free"
            checked={formData.isFree}
            onCheckedChange={(checked) =>
              setFormData((current) => ({ ...current, isFree: checked }))
            }
            disabled={!isApproved || isSaving}
          />
        </div>
      </div>

      <div className="grid gap-2">
        <Label>Attachments</Label>
        <div className="space-y-4 rounded-lg border border-border/50 p-4">
          {attachments.length === 0 ? (
            <p className="rounded-md border border-dashed p-3 text-sm text-muted-foreground">
              No resources added yet.
            </p>
          ) : (
            <div className="space-y-2">
              {attachments.map((attachment) => (
                <div
                  key={attachment.id}
                  className="flex items-center justify-between gap-2 rounded-md bg-muted/50 p-2"
                >
                  <a
                    href={attachment.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex min-w-0 items-center gap-2 text-sm hover:underline"
                  >
                    <File className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <span className="truncate">{attachment.name}</span>
                  </a>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => handleRemoveAttachment(attachment.id)}
                    disabled={!isApproved || isAttachmentSaving}
                  >
                    <X className="h-4 w-4" />
                    <span className="sr-only">Remove attachment</span>
                  </Button>
                </div>
              ))}
            </div>
          )}

          <div className="space-y-2">
            <Input
              placeholder="Attachment name"
              value={newAttachment.name}
              onChange={(event) =>
                setNewAttachment((current) => ({ ...current, name: event.target.value }))
              }
              disabled={!isApproved || isAttachmentSaving}
            />
            <Input
              placeholder="https://example.com/file.pdf"
              value={newAttachment.url}
              onChange={(event) =>
                setNewAttachment((current) => ({ ...current, url: event.target.value }))
              }
              disabled={!isApproved || isAttachmentSaving}
            />
            <Button
              variant="outline"
              size="sm"
              className="w-full"
              onClick={handleAddAttachment}
              disabled={!isApproved || isAttachmentSaving}
            >
              {isAttachmentSaving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Upload className="mr-2 h-4 w-4" />
              )}
              Add Attachment
            </Button>
          </div>
        </div>
      </div>

      <Button onClick={handleSave} disabled={!isApproved || isSaving} className="w-full">
        {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
        Save Lesson
      </Button>
    </div>
  );
}
