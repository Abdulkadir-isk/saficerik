import { parseInciWithOptionalFromList } from "./parserCore";

export interface InciPreview {
  preview: string;
  remaining: number;
}

/**
 * Ortak INCI ayrıştırıcısını (parseInciWithOptionalFromList) kullanarak kısa önizleme üretir.
 * "1,2-Hexanediol" ve "Aqua (Water, Eau)" gibi kimyasal/parantezli yazımları bölmez;
 * "+/-" veya "May contain" sonrası opsiyonel renklendirici kuyruğunu hariç tutar.
 */
export function formatInciPreview(inci: string, maxItems = 6): InciPreview {
  const safeMax = Math.max(0, Math.floor(maxItems));
  const { items } = parseInciWithOptionalFromList(inci, []);
  const parts = items.map((item) => item.raw).filter(Boolean);

  if (parts.length <= safeMax) {
    return { preview: parts.join(", "), remaining: 0 };
  }

  return {
    preview: parts.slice(0, safeMax).join(", "),
    remaining: parts.length - safeMax,
  };
}
