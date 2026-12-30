import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CTA, ctaMore, ctaWithCount, type CtaKey } from "@/lib/cta";

const PROJECT_ROOT = path.resolve(__dirname, "../../..");
const SCAN_DIRS = [
  path.join(PROJECT_ROOT, "src", "components"),
  path.join(PROJECT_ROOT, "src", "app"),
];

// Ratchet eşiği: sabit bir sayı (ör. 20) yerine doğrulanmış mevcut benzersiz CTA sayısından
// (+2 büyüme payıyla) türetilir. Eşik doğrudan mevcut sayıya eşitlenirse her yeni etikette
// sadece sabiti yükseltmek testi kendini meşrulaştıran bir formaliteye dönüştürür; bu nedenle
// yeni bir CTA etiketi eklendiğinde önce src/lib/cta.ts sözlüğü sadeleştirilmeli, gerçek
// yeni bir fiil gerekiyorsa bu taban sayısı bilinçli olarak güncellenmelidir.
const CURRENT_UNIQUE_BUTTON_LABELS = 21;
const MAX_UNIQUE_BUTTON_LABELS = CURRENT_UNIQUE_BUTTON_LABELS + 2;

const FORBIDDEN_CTA_LABELS = [
  "İki Ürünü Kıyasla",
  "Filtreleri Sıfırla",
  "Filtreleri sıfırla",
  "Tüm İçerikleri Göster",
  "Etiketi Anında Analiz Et",
  "Bu Formülü İncele",
  "Etiket Analizine Git",
  "Ana Keşif Ekranına Dön",
  "Kamerayla Okut",
] as const;

interface ParsedJsxElement {
  file: string;
  line: number;
  tag: "Button" | "button" | "Link";
  attrs: string;
  inner: string;
  literalText: string;
}

function collectTsxFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectTsxFiles(fullPath));
    } else if (entry.isFile() && fullPath.endsWith(".tsx")) {
      results.push(fullPath);
    }
  }
  return results;
}

function toRelPath(absPath: string): string {
  return path.relative(PROJECT_ROOT, absPath).replace(/\\/g, "/");
}

function extractLiteralText(inner: string): string {
  const parts: string[] = [];
  let braceDepth = 0;
  let inTag = false;
  let quote: string | null = null;
  let current = "";

  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];

    if (inTag) {
      if (quote) {
        if (ch === "\\") {
          i++;
          continue;
        }
        if (ch === quote) quote = null;
      } else if (ch === '"' || ch === "'" || ch === "`") {
        quote = ch;
      } else if (ch === "{") {
        braceDepth++;
      } else if (ch === "}") {
        braceDepth--;
      } else if (braceDepth === 0 && ch === ">") {
        inTag = false;
      }
      continue;
    }

    if (braceDepth > 0) {
      if (quote) {
        if (ch === "\\") {
          i++;
          continue;
        }
        if (ch === quote) quote = null;
      } else if (ch === '"' || ch === "'" || ch === "`") {
        quote = ch;
      } else if (ch === "{") {
        braceDepth++;
      } else if (ch === "}") {
        braceDepth--;
      }
      continue;
    }

    if (ch === "<") {
      if (current.trim()) parts.push(current.trim());
      current = "";
      inTag = true;
    } else if (ch === "{") {
      if (current.trim()) parts.push(current.trim());
      current = "";
      braceDepth = 1;
    } else {
      current += ch;
    }
  }

  if (current.trim()) parts.push(current.trim());
  return parts.join(" ").replace(/\s+/g, " ").trim();
}

function extractJsxElements(
  absFile: string,
  tags: readonly ("Button" | "button" | "Link")[]
): ParsedJsxElement[] {
  const src = fs.readFileSync(absFile, "utf8");
  const relFile = toRelPath(absFile);
  const elements: ParsedJsxElement[] = [];
  const openRe = new RegExp(`<(${tags.join("|")})\\b`, "g");

  let match: RegExpExecArray | null;
  while ((match = openRe.exec(src)) !== null) {
    const tag = match[1] as "Button" | "button" | "Link";
    const start = match.index;
    const line = src.slice(0, start).split(/\r?\n/).length;

    let i = start + match[0].length;
    let braceDepth = 0;
    let quote: string | null = null;
    let selfClosing = false;

    while (i < src.length) {
      const ch = src[i];
      if (quote) {
        if (ch === "\\") {
          i += 2;
          continue;
        }
        if (ch === quote) quote = null;
      } else if (ch === '"' || ch === "'" || ch === "`") {
        quote = ch;
      } else if (ch === "{") {
        braceDepth++;
      } else if (ch === "}") {
        braceDepth--;
      } else if (braceDepth === 0 && ch === "/" && src[i + 1] === ">") {
        selfClosing = true;
        i += 2;
        break;
      } else if (braceDepth === 0 && ch === ">") {
        i++;
        break;
      }
      i++;
    }

    if (selfClosing) continue;

    const closeTag = `</${tag}>`;
    const closeIdx = src.indexOf(closeTag, i);
    if (closeIdx === -1) continue;

    const attrs = src.slice(start + match[0].length, i - 1);
    const inner = src.slice(i, closeIdx);
    const literalText = extractLiteralText(inner);

    elements.push({
      file: relFile,
      line,
      tag,
      attrs,
      inner,
      literalText,
    });
  }

  return elements;
}

function isNonCtaControl(el: ParsedJsxElement): boolean {
  // Sekme, radyo ve anahtar (widget) kontrolleri CTA butonu değildir
  if (/\brole=["'](tab|radio|switch)["']/.test(el.attrs)) return true;
  // Üst navigasyon açılır menü tetikleyicileri (Araçlar, Rehber) ve bilgi/akordeon başlıkları
  if (/\baria-haspopup=["']menu["']/.test(el.attrs)) return true;
  if (/\baria-controls=["']nav-popover-/.test(el.attrs)) return true;
  if (el.literalText === "(INCI nedir?)") return true;
  if (el.literalText.startsWith("Kişisel Kara Listem")) return true;
  // Yalnızca sembol/ayraç içeren veri kartı seçicileri (ör. rutin katalog listesi)
  if (el.literalText === "·" || el.literalText === "M") return true;
  return false;
}

function extractButtonCtaLabels(el: ParsedJsxElement): string[] {
  const labels = new Set<string>();

  // 1) CTA.<key> kullanımlarını çöz
  const ctaKeyRe = /\bCTA\.([a-zA-Z0-9_]+)\b/g;
  let m: RegExpExecArray | null;
  while ((m = ctaKeyRe.exec(el.inner)) !== null) {
    const key = m[1] as CtaKey;
    if (key in CTA) {
      labels.add(CTA[key]);
    }
  }

  // 2) ctaMore(...) yardımcı çağrısını tekil şablon etiketi olarak say
  if (/\bctaMore\s*\(/.test(el.inner)) {
    labels.add("Daha fazla göster (+N)");
  }

  // 3) CTA.* / ctaMore() kullanmayan kalan ham buton metinlerini yakala
  if (labels.size === 0 && el.literalText) {
    const cleaned = el.literalText.replace(/\s+/g, " ").trim();
    if (cleaned) {
      labels.add(cleaned);
    }
  }

  return [...labels];
}

describe("CTA etiket sözlüğü ve yasak kalıp denetimi", () => {
  const allTsxFiles = SCAN_DIRS.flatMap((dir) => collectTsxFiles(dir));

  it("dinamik sayaç yardımcıları beklenen Türkçe biçimi üretir", () => {
    expect(ctaMore(24)).toBe("Daha fazla göster (+24)");
    expect(ctaWithCount(CTA.showAll, 50)).toBe("Tümünü göster (50)");
  });

  it("buton ve CTA Link etiketlerinde yasak eşanlamlı kalıplar hiç geçmez", () => {
    const violations: string[] = [];

    for (const absFile of allTsxFiles) {
      const elements = extractJsxElements(absFile, [
        "Button",
        "button",
        "Link",
      ]);

      for (const el of elements) {
        // Hem doğrudan JSX metin düğümleri hem de buton/Link içindeki string ifadeleri kontrol edilir
        const inspectableText = `${el.literalText}\n${el.inner}`;
        for (const forbidden of FORBIDDEN_CTA_LABELS) {
          if (inspectableText.includes(forbidden)) {
            violations.push(
              `${el.file}:${el.line} <${el.tag}> içinde yasak etiket: "${forbidden}"`
            );
          }
        }
      }
    }

    expect(
      violations,
      violations.length > 0
        ? `Yasak CTA etiketleri bulundu:\n${violations.join("\n")}`
        : undefined
    ).toEqual([]);
  });

  it(`tüm uygulamadaki benzersiz buton CTA etiketi sayısı <= ${MAX_UNIQUE_BUTTON_LABELS} olur`, () => {
    const labelLocations = new Map<string, string[]>();

    for (const absFile of allTsxFiles) {
      const elements = extractJsxElements(absFile, ["Button", "button"]);

      for (const el of elements) {
        if (isNonCtaControl(el)) continue;
        const labels = extractButtonCtaLabels(el);
        for (const label of labels) {
          const loc = `${el.file}:${el.line}`;
          const existing = labelLocations.get(label);
          if (existing) {
            existing.push(loc);
          } else {
            labelLocations.set(label, [loc]);
          }
        }
      }
    }

    const summary = [...labelLocations.entries()]
      .sort((a, b) => a[0].localeCompare(b[0], "tr"))
      .map(([label, locs]) => `  - "${label}" (${locs.length}): ${locs[0]}`)
      .join("\n");

    expect(
      labelLocations.size,
      `Benzersiz buton CTA etiketi sayısı ${labelLocations.size} > ${MAX_UNIQUE_BUTTON_LABELS}:\n${summary}`
    ).toBeLessThanOrEqual(MAX_UNIQUE_BUTTON_LABELS);
  });
});
