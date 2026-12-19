"use client";

import { useCallback, useRef, useState } from "react";
import {
  OCR_MAX_DIMENSION_PX,
  OCR_TIMEOUT_MS,
  cleanOcrExtractedText,
  validateOcrImageFile,
} from "@/lib/ocr";

/**
 * 1600px'i aşan görselleri EXIF yönünü koruyarak canvas ile küçültür.
 */
async function preprocessImageForOcr(file: File): Promise<File | Blob> {
  if (typeof createImageBitmap !== "function") {
    return file;
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    bitmap = await createImageBitmap(file);
  }

  try {
    const longestSide = Math.max(bitmap.width, bitmap.height);
    if (longestSide <= OCR_MAX_DIMENSION_PX) {
      return file;
    }

    const scale = OCR_MAX_DIMENSION_PX / longestSide;
    const targetWidth = Math.max(1, Math.round(bitmap.width * scale));
    const targetHeight = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return file;
    }
    ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.92)
    );
    return blob ?? file;
  } finally {
    bitmap.close();
  }
}

interface UseOcrOptions {
  onBeforeStart?: () => void;
  onExtracted: (cleanedText: string, fileName: string) => void;
}

export function useOcr({ onBeforeStart, onExtracted }: UseOcrOptions) {
  const [ocrRunning, setOcrRunning] = useState<boolean>(false);
  const [ocrProgress, setOcrProgress] = useState<number>(0);
  const [ocrStatusText, setOcrStatusText] = useState<string>("");
  const [ocrError, setOcrError] = useState<string | null>(null);

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const clearOcrError = useCallback(() => {
    setOcrError(null);
  }, []);

  const handlePhotoSelect = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const validationError = validateOcrImageFile(file);
    if (validationError) {
      onBeforeStart?.();
      setOcrError(validationError);
      return;
    }

    setOcrError(null);
    onBeforeStart?.();
    setOcrRunning(true);
    setOcrProgress(5);
    setOcrStatusText("Görsel hazırlanıyor...");

    const workerRef: {
      current: {
        recognize: (
          image: File | Blob
        ) => Promise<{ data: { text?: string } }>;
        terminate: () => Promise<unknown>;
      } | null;
    } = { current: null };
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let timedOut = false;

    try {
      const imageInput = await preprocessImageForOcr(file);
      setOcrStatusText("OCR motoru hazırlanıyor...");

      const Tesseract = await import("tesseract.js");

      const runRecognition = async () => {
        const createdWorker = await Tesseract.createWorker("eng", 1, {
          logger: (message) => {
            if (message.status === "recognizing text") {
              const pct = Math.min(
                99,
                Math.max(15, Math.round(message.progress * 85 + 15))
              );
              setOcrProgress(pct);
              setOcrStatusText(`Etiket metni okunuyor... %${pct}`);
            } else if (typeof message.progress === "number") {
              const warmup = Math.min(
                15,
                Math.max(5, Math.round(message.progress * 15))
              );
              setOcrProgress(warmup);
              setOcrStatusText("Dil modeli yükleniyor...");
            }
          },
        });

        if (timedOut) {
          await createdWorker.terminate().catch(() => {});
          throw new Error("OCR_TIMEOUT");
        }

        workerRef.current = createdWorker;
        return createdWorker.recognize(imageInput);
      };

      const timeoutPromise = new Promise<never>((_, reject) => {
        timeoutId = setTimeout(() => {
          timedOut = true;
          if (workerRef.current) {
            void workerRef.current.terminate().catch(() => {});
          }
          reject(new Error("OCR_TIMEOUT"));
        }, OCR_TIMEOUT_MS);
      });

      const result = await Promise.race([runRecognition(), timeoutPromise]);

      setOcrProgress(100);
      const cleanedText = cleanOcrExtractedText(result.data.text ?? "");

      if (!cleanedText || cleanedText.length < 3) {
        setOcrError(
          "Fotoğraftaki içindekiler listesi okunamadı. Etiketi parlamayan ışıkta daha yakından çekip tekrar deneyin veya INCI Yapıştır sekmesinden metni girin."
        );
        return;
      }

      onExtracted(cleanedText, file.name);
    } catch (error) {
      if (error instanceof Error && error.message === "OCR_TIMEOUT") {
        setOcrError(
          "Etiket okuma işlemi 60 saniyeyi aştı. Daha küçük veya daha net bir fotoğrafla tekrar deneyin ya da INCI Yapıştır sekmesini kullanın."
        );
      } else {
        setOcrError(
          "Etiket görseli işlenemedi. Daha net bir fotoğrafla tekrar deneyebilir, INCI Yapıştır sekmesini kullanabilir veya ürünü arayabilirsiniz."
        );
      }
    } finally {
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
      }
      if (workerRef.current) {
        await workerRef.current.terminate().catch(() => {});
      }
      setOcrRunning(false);
    }
  };

  return {
    ocrRunning,
    ocrProgress,
    ocrStatusText,
    ocrError,
    clearOcrError,
    cameraInputRef,
    galleryInputRef,
    handlePhotoSelect,
  };
}
