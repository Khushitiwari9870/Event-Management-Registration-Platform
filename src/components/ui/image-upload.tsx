"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2, UploadCloud } from "lucide-react";
import { cn } from "@/lib/utils";
import { FieldError } from "./form";

type ImageUploadProps = {
  name?: string;
  defaultValue?: string | null;
  value?: string;
  onChange?: (url: string) => void;
  folder?: "logos" | "banners" | "events";
  label?: string;
  aspect?: "square" | "wide" | "auto";
  className?: string;
  compact?: boolean;
};

export function ImageUpload({
  name,
  defaultValue,
  value,
  onChange,
  folder = "events",
  label,
  aspect = "auto",
  className,
  compact,
}: ImageUploadProps) {
  const [internalUrl, setInternalUrl] = useState(defaultValue ?? "");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const url = onChange ? (value ?? "") : internalUrl;
  const setUrl = onChange ?? setInternalUrl;

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);
      const response = await fetch("/api/upload", { method: "POST", body: formData });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) {
        setError(data.error ?? "Upload failed, please try again");
      } else {
        setUrl(data.url);
      }
    } catch {
      setError("Upload failed, please check your connection");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const aspectClass =
    aspect === "square" ? "aspect-square w-24" : aspect === "wide" ? "aspect-[3/1] w-full" : "w-full h-28";

  return (
    <div className={cn("space-y-1.5", className)}>
      {label && <span className="block text-sm font-medium text-foreground">{label}</span>}
      {name && <input type="hidden" name={name} value={url} />}
      <div className={cn("flex gap-3", compact ? "items-center" : "items-stretch")}>
        <div
          className={cn(
            "relative shrink-0 overflow-hidden rounded-lg border border-dashed border-input bg-muted/40",
            aspectClass
          )}
        >
          {url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt="Uploaded image preview" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <ImagePlus className="h-5 w-5 text-muted-foreground/60" />
            </div>
          )}
          {uploading && (
            <div className="absolute inset-0 flex items-center justify-center bg-navy/40">
              <Loader2 className="h-5 w-5 animate-spin text-white" />
            </div>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-input bg-card px-3 text-xs font-medium text-foreground shadow-sm transition-colors hover:bg-muted disabled:opacity-60"
          >
            <UploadCloud className="h-3.5 w-3.5" />
            {url ? "Replace image" : "Upload image"}
          </button>
          {url && (
            <button
              type="button"
              onClick={() => setUrl("")}
              className="inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium text-danger transition-colors hover:bg-danger-soft"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </button>
          )}
          {!compact && !url && (
            <p className="text-xs text-muted-foreground">JPG, PNG, WEBP or GIF up to 5 MB</p>
          )}
        </div>
      </div>
      <FieldError message={error} />
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={handleFileChange} />
    </div>
  );
}
