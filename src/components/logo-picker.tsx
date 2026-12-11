"use client";

import { useRef, useState } from "react";
import { ImagePlus, Trash2, UploadCloud } from "lucide-react";

export function LogoPicker() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState("");
  const [fileName, setFileName] = useState("");

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) {
      setPreview(URL.createObjectURL(file));
      setFileName(file.name);
    } else {
      setPreview("");
      setFileName("");
    }
  }

  function clearFile() {
    setPreview("");
    setFileName("");
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <div className="space-y-1.5">
      <span className="block text-sm font-medium text-foreground">Organization logo</span>
      <div className="flex items-center gap-3">
        <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-input bg-muted/40">
          {preview ? (
            <img src={preview} alt="Logo preview" className="h-full w-full object-cover" />
          ) : (
            <ImagePlus className="h-5 w-5 text-muted-foreground/60" />
          )}
        </div>
        <div className="flex flex-col items-start gap-1.5">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-input bg-card px-3 text-xs font-medium text-foreground shadow-sm transition-colors hover:bg-muted"
          >
            <UploadCloud className="h-3.5 w-3.5" />
            {fileName ? "Replace logo" : "Upload logo"}
          </button>
          {fileName && (
            <button
              type="button"
              onClick={clearFile}
              className="inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium text-danger transition-colors hover:bg-danger-soft"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </button>
          )}
          <p className="text-xs text-muted-foreground">JPG, PNG, WEBP or GIF up to 5 MB</p>
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        name="logoFile"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}
