"use client";

import { EditIcon } from "lucide-react";
import { useRef, useState } from "react";

type Props = {
  preview: string;
  setPreview: React.Dispatch<React.SetStateAction<string>>;
  error?: string;
};

const cropTools = [
  { label: "Square", aspect: 1 },
  { label: "Landscape", aspect: 4 / 3 },
  { label: "Portrait", aspect: 3 / 4 },
  { label: "Wide", aspect: 16 / 9 },
];

type CropRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

const defaultCropRect = {
  x: 10,
  y: 10,
  width: 80,
  height: 80,
};

export default function ImageUpload({ preview, setPreview, error }: Props) {
  const [zoom, setZoom] = useState(1);
  const [open, setOpen] = useState(false);
  const [cropRect, setCropRect] = useState<CropRect>(defaultCropRect);
  const [activeAspect, setActiveAspect] = useState<number | null>(1);
  const imgRef = useRef<HTMLImageElement>(null);
  const cropAreaRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);

  function getPointerPercent(e: React.PointerEvent<HTMLDivElement>) {
    const cropArea = cropAreaRef.current;
    if (!cropArea) return null;

    const rect = cropArea.getBoundingClientRect();

    return {
      x: Math.min(Math.max(((e.clientX - rect.left) / rect.width) * 100, 0), 100),
      y: Math.min(Math.max(((e.clientY - rect.top) / rect.height) * 100, 0), 100),
    };
  }

  function getDisplayedImageRect() {
    const img = imgRef.current;
    const cropArea = cropAreaRef.current;
    if (!img || !cropArea) return null;

    const cropAreaRect = cropArea.getBoundingClientRect();
    const containerWidth = cropAreaRect.width;
    const containerHeight = cropAreaRect.height;
    const imageAspect = img.naturalWidth / img.naturalHeight;
    const containerAspect = containerWidth / containerHeight;

    let width = containerWidth;
    let height = containerHeight;
    let x = 0;
    let y = 0;

    if (containerAspect > imageAspect) {
      width = containerHeight * imageAspect;
      x = (containerWidth - width) / 2;
    } else {
      height = containerWidth / imageAspect;
      y = (containerHeight - height) / 2;
    }

    const scaledWidth = width * zoom;
    const scaledHeight = height * zoom;

    return {
      x: x + (width - scaledWidth) / 2,
      y: y + (height - scaledHeight) / 2,
      width: scaledWidth,
      height: scaledHeight,
      containerWidth,
      containerHeight,
    };
  }

  function selectCropPreset(aspect: number) {
    const baseWidth = aspect >= 1 ? 80 : 80 * aspect;
    const baseHeight = aspect >= 1 ? 80 / aspect : 80;

    setActiveAspect(aspect);
    setCropRect({
      x: (100 - baseWidth) / 2,
      y: (100 - baseHeight) / 2,
      width: baseWidth,
      height: baseHeight,
    });
  }

  function startCropSelection(e: React.PointerEvent<HTMLDivElement>) {
    const point = getPointerPercent(e);
    if (!point) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = point;
    setActiveAspect(null);
    setCropRect({
      x: point.x,
      y: point.y,
      width: 0,
      height: 0,
    });
  }

  function updateCropSelection(e: React.PointerEvent<HTMLDivElement>) {
    const start = dragStartRef.current;
    const point = getPointerPercent(e);
    if (!start || !point) return;

    setCropRect({
      x: Math.min(start.x, point.x),
      y: Math.min(start.y, point.y),
      width: Math.abs(point.x - start.x),
      height: Math.abs(point.y - start.y),
    });
  }

  function endCropSelection(e: React.PointerEvent<HTMLDivElement>) {
    dragStartRef.current = null;

    if (cropRect.width < 2 || cropRect.height < 2) {
      selectCropPreset(1);
    }

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  }

  function imagePreview(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];

    if (file) {
      setZoom(1);
      selectCropPreset(1);
      setPreview(URL.createObjectURL(file));
    }
  }

  function cropImage() {
    const img = imgRef.current;
    const imageRect = getDisplayedImageRect();
    const cropArea = cropAreaRef.current;
    if (!img || !imageRect || !cropArea) return;

    const selectedRect = {
      x: (cropRect.x / 100) * imageRect.containerWidth,
      y: (cropRect.y / 100) * imageRect.containerHeight,
      width: (cropRect.width / 100) * imageRect.containerWidth,
      height: (cropRect.height / 100) * imageRect.containerHeight,
    };

    const selectedLeft = Math.max(selectedRect.x, imageRect.x);
    const selectedTop = Math.max(selectedRect.y, imageRect.y);
    const selectedRight = Math.min(
      selectedRect.x + selectedRect.width,
      imageRect.x + imageRect.width,
    );
    const selectedBottom = Math.min(
      selectedRect.y + selectedRect.height,
      imageRect.y + imageRect.height,
    );

    const selectedWidth = selectedRight - selectedLeft;
    const selectedHeight = selectedBottom - selectedTop;

    if (selectedWidth <= 0 || selectedHeight <= 0) return;

    const canvas = document.createElement("canvas");
    const maxOutputSize = 600;
    const cropAspect = selectedWidth / selectedHeight;
    const outputWidth =
      cropAspect >= 1 ? maxOutputSize : Math.round(maxOutputSize * cropAspect);
    const outputHeight =
      cropAspect >= 1 ? Math.round(maxOutputSize / cropAspect) : maxOutputSize;

    canvas.width = outputWidth;
    canvas.height = outputHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const sx =
      ((selectedLeft - imageRect.x) / imageRect.width) * img.naturalWidth;
    const sy =
      ((selectedTop - imageRect.y) / imageRect.height) * img.naturalHeight;
    const sourceWidth = (selectedWidth / imageRect.width) * img.naturalWidth;
    const sourceHeight =
      (selectedHeight / imageRect.height) * img.naturalHeight;

    ctx.drawImage(
      img,
      sx,
      sy,
      sourceWidth,
      sourceHeight,
      0,
      0,
      outputWidth,
      outputHeight,
    );

    const croppedUrl = canvas.toDataURL("image/png");

    setPreview(croppedUrl);
    setOpen(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center">
        {preview ? (
          <div className="relative avatar">
            {error && <span className="label-text-alt text-error">{error}</span>}
            <img
              src={preview}
              alt="Preview"
              className="w-25 h-25 rounded-sm object-contain"
            />
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="btn btn-sm absolute bg:bg-base-100 bottom-2 right-2"
            >
              <EditIcon size={16} />
            </button>
          </div>
        ) : (
          <div className="avatar avatar-placeholder">
            <div className="bg-neutral text-neutral-content w-23 rounded-md">
              <span className="text-3xl">D</span>
            </div>
          </div>
        )}
        <input
          type="file"
          name="photo"
          accept="image/*"
          onChange={imagePreview}
          className="file-input file-input-neutral mt-3"
        />
      </div>
      {open && (
        <dialog open className="modal">
          <div className="modal-box">
            <h3 className="font-bold text-lg mb-4">Crop Image</h3>

            <div className="flex justify-center">
              <div
                ref={cropAreaRef}
                onPointerDown={startCropSelection}
                onPointerMove={updateCropSelection}
                onPointerUp={endCropSelection}
                onPointerCancel={endCropSelection}
                className="relative h-72 w-full max-w-md cursor-crosshair touch-none select-none overflow-hidden rounded-md border bg-base-200"
              >
                <img
                  ref={imgRef}
                  src={preview}
                  alt="Crop"
                  draggable={false}
                  className="pointer-events-none h-full w-full object-contain"
                  style={{
                    transform: `scale(${zoom})`,
                  }}
                />
                <div
                  className="pointer-events-none absolute border-2 border-primary/90 bg-primary/10 shadow-[0_0_0_999px_rgba(0,0,0,0.35)]"
                  style={{
                    left: `${cropRect.x}%`,
                    top: `${cropRect.y}%`,
                    width: `${cropRect.width}%`,
                    height: `${cropRect.height}%`,
                  }}
                />
              </div>
            </div>

            <div className="join mt-5 flex justify-center">
              {cropTools.map((tool) => (
                <button
                  key={tool.label}
                  type="button"
                  onClick={() => selectCropPreset(tool.aspect)}
                  className={`btn btn-sm join-item ${
                    activeAspect === tool.aspect ? "btn-primary" : ""
                  }`}
                >
                  {tool.label}
                </button>
              ))}
            </div>

            <input
              type="range"
              min="1"
              max="3"
              step="0.1"
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="range range-primary mt-6"
            />

            <div className="modal-action">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="btn"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={cropImage}
                className="btn btn-primary"
              >
                Save Crop
              </button>
            </div>
          </div>
        </dialog>
      )}
    </div>
  );
}
