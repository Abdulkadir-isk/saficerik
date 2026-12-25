/**
 * Türkçe ve İngilizce karakterleri (özellikle İ/I/ı/i farkını) güvenli biçimde
 * tek bir küçük harf arama anahtarına dönüştürür.
 * Sıfır bağımlılıklı saf yardımcıdır; istemci bileşenleri `@/lib/data` çekmeden kullanabilir.
 */
export function normalizeInciKey(input: string): string {
  return input
    .replace(/[İIı]/g, "i")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/%/g, " ")
    .replace(/^[\s*•·\-–—.:;()[\]]+|[\s*•·\-–—.:;()[\]]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
