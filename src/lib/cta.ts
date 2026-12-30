/**
 * Safİçerik — Merkezi CTA Etiket Sözlüğü
 *
 * Tüm buton ve aksiyon bağlantısı etiketleri tek kaynaktan beslenir;
 * eşanlamlı serbest metin varyantları (ör. "Etiketi Çözümle" / "Bu Formülü İncele")
 * yerine tekil, kısa Türkçe fiil biçimleri kullanılır.
 */
export const CTA = {
  analyze: "Analiz et",
  compare: "Kıyasla",
  dupes: "Muadilini bul",
  routine: "Rutini denetle",
  reset: "Filtreleri temizle",
  showAll: "Tümünü göster",
  addToShelf: "Rafıma ekle",
  removeFromShelf: "Rafımdan çıkar",
  edit: "Düzenle",
  close: "Kapat",
  back: "Geri",
  home: "Ana sayfaya dön",
  print: "Raporu yazdır",
  copy: "Kopyala",
  search: "Ara",
  openTool: "Aracı aç",
  // Bağlama özel tekil eylemler
  scan: "Etiketi tara",
  gallery: "Galeriden seç",
  pasteInci: "INCI yapıştır",
  clear: "Temizle",
  undo: "Geri al",
  add: "Ekle",
  retry: "Tekrar dene",
  importShelf: "Rafımdan getir",
  loadSamples: "Örnek ürünleri yükle",
  filters: "Filtreler",
} as const;

export type CtaKey = keyof typeof CTA;

/** Dinamik sayaçlı "Daha fazla göster" CTA etiketi. */
export function ctaMore(count: number): string {
  return `Daha fazla göster (+${count})`;
}

/** Dinamik sayaçlı CTA etiketi (ör. "Tümünü göster (24)"). */
export function ctaWithCount(label: string, count: number): string {
  return `${label} (${count})`;
}
