import { describe, expect, it } from "vitest";
import {
  OCR_MAX_FILE_BYTES,
  cleanOcrExtractedText,
  validateOcrImageFile,
} from "@/lib/ocr";

describe("cleanOcrExtractedText", () => {
  it("strips header keyword when followed by colon or whitespace", () => {
    expect(cleanOcrExtractedText("Brand Name\nIngredients: Aqua, Glycerin")).toBe(
      "Aqua, Glycerin"
    );
    expect(cleanOcrExtractedText("İÇİNDEKİLER Aqua, Glycerin")).toBe(
      "Aqua, Glycerin"
    );
    expect(cleanOcrExtractedText("INCI: Aqua, Glycerin")).toBe(
      "Aqua, Glycerin"
    );
  });

  it("does not match inci inside unrelated words", () => {
    expect(cleanOcrExtractedText("Vincristine, Aqua, Glycerin")).toBe(
      "Vincristine, Aqua, Glycerin"
    );
    expect(cleanOcrExtractedText("Princess Cream, Aqua, Glycerin")).toBe(
      "Princess Cream, Aqua, Glycerin"
    );
    expect(cleanOcrExtractedText("Principle, Aqua, Glycerin")).toBe(
      "Principle, Aqua, Glycerin"
    );
    expect(cleanOcrExtractedText("Coincide, Aqua, Glycerin")).toBe(
      "Coincide, Aqua, Glycerin"
    );
    expect(cleanOcrExtractedText("DaVinci, Aqua, Glycerin")).toBe(
      "DaVinci, Aqua, Glycerin"
    );
  });

  it("limits header search to the first 600 characters", () => {
    const longPrefix = "a ".repeat(310); // 620 chars
    const inputAfter600 = `${longPrefix}Ingredients: Aqua, Glycerin`;
    expect(cleanOcrExtractedText(inputAfter600)).toBe(inputAfter600.trim());

    const shortPrefix = "a ".repeat(50); // 100 chars
    const inputWithin600 = `${shortPrefix}Ingredients: Aqua, Glycerin`;
    expect(cleanOcrExtractedText(inputWithin600)).toBe("Aqua, Glycerin");
  });

  it("repairs hyphenated line breaks and bullet/pipe separators", () => {
    expect(cleanOcrExtractedText("INCI: Gly-\ncerin • Panthe-\nnol | Aqua")).toBe(
      "Glycerin, Panthenol, Aqua"
    );
  });
});

describe("validateOcrImageFile", () => {
  it("rejects non-image MIME types with Turkish error", () => {
    expect(
      validateOcrImageFile({ type: "application/pdf", size: 1024 })
    ).toMatch(/görsel/i);
    expect(validateOcrImageFile({ type: "", size: 1024 })).toMatch(/görsel/i);
  });

  it("rejects images larger than 10 MB with Turkish error", () => {
    expect(
      validateOcrImageFile({ type: "image/jpeg", size: OCR_MAX_FILE_BYTES + 1 })
    ).toMatch(/10 MB/i);
  });

  it("accepts valid image files up to and including 10 MB", () => {
    expect(
      validateOcrImageFile({ type: "image/jpeg", size: OCR_MAX_FILE_BYTES })
    ).toBeNull();
    expect(validateOcrImageFile({ type: "image/png", size: 512 })).toBeNull();
  });
});
