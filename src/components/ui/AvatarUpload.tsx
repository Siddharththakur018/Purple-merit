"use client";

import { useRef, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import FieldError from "./FieldError";

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPTED = ["image/png", "image/jpeg"];

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function getCroppedImage(src: string, area: Area): Promise<string> {
  const image = await loadImage(src);
  const size = 320;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no-context");
  ctx.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, size, size);
  return canvas.toDataURL("image/jpeg", 0.92);
}

const rangeThumb =
  "[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:size-[18px] [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-zinc-900 [&::-webkit-slider-thumb]:cursor-pointer " +
  "[&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-zinc-200 " +
  "[&::-moz-range-thumb]:size-[18px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-zinc-900 [&::-moz-range-thumb]:cursor-pointer " +
  "[&::-moz-range-track]:h-1 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-zinc-200";

function ImageGlyph({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-zinc-400">
      <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
      <circle cx="8.5" cy="10" r="1.6" />
      <path d="m2.5 16.5 5-5 4 4 3.5-3.5 6.5 6.5" />
    </svg>
  );
}

export default function AvatarUpload({ value, onChange, invalid }: {
  value: string | null;
  onChange: (dataUrl: string) => void;
  invalid?: boolean;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [pendingSrc, setPendingSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  function pick() {
    fileInput.current?.click();
  }

  function onFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!ACCEPTED.includes(file.type)) {
      setError("Please upload a PNG or JPG image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("This file is too large. Please use a PNG or JPG under 5MB.");
      return;
    }
    setError("");
    setSaveFailed(false);
    setZoom(1);
    setCrop({ x: 0, y: 0 });
    setCroppedAreaPixels(null);
    setPendingSrc(URL.createObjectURL(file));
  }

  function cancelCrop() {
    if (pendingSrc) URL.revokeObjectURL(pendingSrc);
    setPendingSrc(null);
    setSaveFailed(false);
  }

  async function saveCrop() {
    if (!pendingSrc || !croppedAreaPixels) return;
    setSaving(true);
    try {
      const dataUrl = await getCroppedImage(pendingSrc, croppedAreaPixels);
      if (Math.random() < 0.15) throw new Error("network");
      onChange(dataUrl);
      cancelCrop();
    } catch {
      setSaveFailed(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        onClick={pick}
        className={`relative grid size-[62px] cursor-pointer place-items-center rounded-full bg-zinc-100 ${invalid || error ? "ring-2 ring-red-600" : ""}`}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="" className="size-full rounded-full object-cover" />
        ) : (
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-7 text-zinc-400" fill="currentColor">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
          </svg>
        )}
        {!value && (
          <span aria-hidden="true" className="absolute right-0 bottom-0 grid size-5 place-items-center rounded-full bg-zinc-900 text-xs text-white">
            +
          </span>
        )}
      </button>
      <input ref={fileInput} type="file" accept="image/png,image/jpeg" className="hidden" onChange={onFile} />
      {value && !error && (
        <button type="button" onClick={pick} className="cursor-pointer text-xs font-semibold text-zinc-900 hover:underline">
          Replace Photo
        </button>
      )}
      {error && <FieldError id="avatar-error" message={error} />}
      {invalid && !error && !value && (
        <p role="alert" className="flex items-center gap-1 text-xs text-red-600">
          ⚠ A profile photo is required
        </p>
      )}

      {pendingSrc && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4">
          <div className="w-full max-w-[560px] rounded-[28px] bg-white px-8 py-9 text-center shadow-2xl sm:px-10">
            {saveFailed ? (
              <>
                <h3 className="text-[26px] leading-tight font-bold text-zinc-900">Upload failed</h3>
                <p className="mx-auto mt-2 max-w-[380px] text-sm leading-relaxed text-zinc-500">
                  Check your connection and try again.
                </p>
                <div className="mt-6 grid h-[300px] place-items-center rounded-2xl bg-zinc-100">
                  <div className="grid place-items-center gap-3">
                    <span className="grid size-11 place-items-center rounded-full bg-white text-zinc-700 shadow">⚠</span>
                    <span className="text-sm text-zinc-600">Upload failed</span>
                  </div>
                </div>
                <div className="mt-7 flex items-center justify-between">
                  <button type="button" onClick={cancelCrop} className="cursor-pointer px-2 text-base font-medium text-zinc-700 hover:text-zinc-900">
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={saveCrop}
                    disabled={saving}
                    className="cursor-pointer rounded-full bg-zinc-900 px-10 py-3.5 text-base font-semibold text-white hover:bg-zinc-800 disabled:opacity-60"
                  >
                    {saving ? "Retrying…" : "Try Again"}
                  </button>
                </div>
              </>
            ) : (
              <>
                <h3 className="text-[26px] leading-tight font-bold text-zinc-900">Crop your photo</h3>
                <p className="mx-auto mt-2 max-w-[380px] text-sm leading-relaxed text-zinc-500">
                  For best results, use a PNG or JPG image at least 300 × 300px.
                </p>

                <div className="relative mt-6 h-[300px] w-full overflow-hidden rounded-2xl bg-zinc-900">
                  <Cropper
                    image={pendingSrc}
                    crop={crop}
                    zoom={zoom}
                    aspect={1}
                    cropShape="round"
                    showGrid={false}
                    onCropChange={setCrop}
                    onZoomChange={setZoom}
                    onCropComplete={(_area, pixels) => setCroppedAreaPixels(pixels)}
                  />
                </div>

                <div className="mt-5 flex items-center gap-3 px-1">
                  <ImageGlyph size={16} />
                  <input
                    type="range"
                    min={1}
                    max={3}
                    step={0.01}
                    value={zoom}
                    onChange={(event) => setZoom(Number(event.target.value))}
                    aria-label="Zoom"
                    className={`h-1 flex-1 cursor-pointer appearance-none bg-transparent ${rangeThumb}`}
                  />
                  <ImageGlyph size={22} />
                </div>

                <div className="mt-7 flex items-center justify-between">
                  <button type="button" onClick={cancelCrop} disabled={saving} className="cursor-pointer px-2 text-base font-medium text-zinc-700 hover:text-zinc-900 disabled:opacity-60">
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={saveCrop}
                    disabled={saving || !croppedAreaPixels}
                    className="cursor-pointer rounded-full bg-zinc-900 px-10 py-3.5 text-base font-semibold text-white hover:bg-zinc-800 disabled:opacity-60"
                  >
                    {saving ? "Saving…" : "Save Photo"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
