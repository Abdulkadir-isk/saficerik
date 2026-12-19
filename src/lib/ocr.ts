export const OCR_MAX_FILE_BYTES = 10 * 1024 * 1024;
export const OCR_MAX_DIMENSION_PX = 1600;
export const OCR_TIMEOUT_MS = 60_000;

const OCR_HEADER_SEARCH_LIMIT = 600;

/**
 * OCR'dan okunan ham etiket metnindeki "Ingredients / İçindekiler" başlığını
 * (yalnızca ilk 600 karakter içinde, kelime sınırıyla), satır sonu tire
 * bölünmelerini ve gereksiz satır kırılımlarını temizler.
 */
export function cleanOcrExtractedText(rawOcr: string): string {
  let text = rawOcr.trim();
  if (!text) return "";

  const searchWindow = text.slice(0, OCR_HEADER_SEARCH_LIMIT);
  const headerRegex =
    /(?:^|[\s,.;:()[\]/])(?:ingredients|[iİı][çc][iİı]ndek[iİı]ler|b[iİı]le[şs]enler|[iİı]nc[iİı](?:\s+l[iİı]stes[iİı])?)\b\s*[:.\-–—]?\s*/i;
  const headerMatch = searchWindow.match(headerRegex);
  if (headerMatch && typeof headerMatch.index === "number") {
    text = text.slice(headerMatch.index + headerMatch[0].length);
  }

  text = text.replace(/([a-zA-Z])-\s*[\r\n]+\s*([a-zA-Z])/g, "$1$2");
  text = text.replace(/\s*[•·|]+\s*/g, ", ");

  const hasDelimiters = /[,;]/.test(text);
  text = text.replace(/[\r\n]+/g, hasDelimiters ? " " : ", ");

  text = text
    .replace(/\s*,\s*,+\s*/g, ", ")
    .replace(/\s*,\s+/g, ", ")
    .replace(/\s+/g, " ")
    .replace(/^[\s,.;:\-–—]+|[\s.;:\-–—]+$/g, "")
    .trim();

  return text;
}

/**
 * OCR'a gönderilecek dosyanın görsel MIME tipini ve 10 MB üst sınırını doğrular.
 * Geçerliyse null, aksi halde Türkçe kullanıcı hata mesajı döndürür.
 */
export function validateOcrImageFile(file: {
  type: string;
  size: number;
}): string | null {
  if (!file.type || !file.type.toLowerCase().startsWith("image/")) {
    return "Yalnızca görsel dosyaları (JPG, PNG, WebP vb.) desteklenir. Lütfen bir etiket fotoğrafı seçin.";
  }

  if (file.size > OCR_MAX_FILE_BYTES) {
    return "Görsel dosyası en fazla 10 MB olabilir. Daha küçük bir fotoğraf seçin veya etiketi kırpıp tekrar yükleyin.";
  }

  return null;
}
