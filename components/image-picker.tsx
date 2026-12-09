"use client";

import { useRef, useState } from "react";
import { EVENT_IMAGE_MAX_BYTES } from "@/lib/events";

const MAX_SIDE = 1600;

// Shrinks a photo in the browser so phone pictures upload quickly.
async function shrink(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.85),
  );
  if (!blob) throw new Error("Could not encode the picture.");
  return new File([blob], "event.jpg", { type: "image/jpeg" });
}

// An optional picture field with a preview. Submits one field: image.
export function ImagePicker() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  function show(file: File | null) {
    setPreview((old) => {
      if (old) URL.revokeObjectURL(old);
      return file ? URL.createObjectURL(file) : null;
    });
  }

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const file = input.files?.[0];
    setProblem(null);
    if (!file) return show(null);

    try {
      const small = await shrink(file);
      const transfer = new DataTransfer();
      transfer.items.add(small);
      input.files = transfer.files;
      show(small);
    } catch {
      // The browser could not read it; send the original if it is small enough.
      if (file.size > EVENT_IMAGE_MAX_BYTES) {
        input.value = "";
        show(null);
        setProblem("That picture is too large. Choose one under 4 MB.");
      } else {
        show(file);
      }
    }
  }

  function remove() {
    if (inputRef.current) inputRef.current.value = "";
    show(null);
    setProblem(null);
  }

  return (
    <div className="space-y-2">
      <label className="field">
        <span>Picture (optional)</span>
        <input
          ref={inputRef}
          className="input file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-slate-800 file:px-3 file:py-1 file:text-sm file:font-medium file:text-slate-200"
          type="file"
          name="image"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={onChange}
        />
      </label>
      {problem && <p className="form-error">{problem}</p>}
      {preview && (
        <div className="space-y-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={preview}
            alt="Preview of the event picture"
            className="max-h-56 w-full rounded-lg border border-slate-800 object-cover"
          />
          <button type="button" className="btn-secondary" onClick={remove}>
            Remove picture
          </button>
        </div>
      )}
    </div>
  );
}
