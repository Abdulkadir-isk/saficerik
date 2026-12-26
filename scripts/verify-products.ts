import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Product } from "@/lib/types";

const PRODUCTS_PATH = fileURLToPath(
  new URL("../src/data/products.json", import.meta.url)
);

const MIN_REQUEST_INTERVAL_MS = 250;
const MIN_SAME_HOST_INTERVAL_MS = 1_500;
const REQUEST_TIMEOUT_MS = 10_000;
const STALE_THRESHOLD_DAYS = 180;
const MS_PER_DAY = 86_400_000;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 SafIcerik-Product-Verifier/1.0 (+https://saficerik.com.tr)";

const DEFAULT_HEADERS = {
  "User-Agent": USER_AGENT,
  Accept:
    "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "tr-TR,tr;q=0.9,en-US;q=0.8,en;q=0.7",
} as const;

type LinkCheckOutcome =
  | {
      status: "ok";
      method: "HEAD" | "GET";
      httpStatus: number;
      finalUrl: string;
    }
  | {
      status: "restricted";
      method: "HEAD" | "GET";
      httpStatus: number;
      reason: string;
    }
  | {
      status: "broken";
      method: "HEAD" | "GET" | "NONE";
      httpStatus?: number;
      reason: string;
    };

interface BrokenLinkReport {
  slug: string;
  brand: string;
  name: string;
  sourceUrl: string;
  method: "HEAD" | "GET" | "NONE";
  httpStatus?: number;
  reason: string;
}

interface RestrictedLinkReport {
  slug: string;
  brand: string;
  name: string;
  sourceUrl: string;
  httpStatus: number;
  reason: string;
}

interface StaleProductReport {
  slug: string;
  brand: string;
  name: string;
  verifiedAt: string;
  ageDays: number;
}

interface InvalidDateReport {
  slug: string;
  brand: string;
  name: string;
  verifiedAt: string;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function parseUtcIsoDateMs(value: string): number | null {
  if (!ISO_DATE_REGEX.test(value)) {
    return null;
  }
  const timestamp = Date.parse(`${value}T00:00:00Z`);
  if (!Number.isFinite(timestamp)) {
    return null;
  }
  if (new Date(timestamp).toISOString().slice(0, 10) !== value) {
    return null;
  }
  return timestamp;
}

function getTodayUtcDateString(): { isoDate: string; utcMidnightMs: number } {
  const isoDate = new Date().toISOString().slice(0, 10);
  const utcMidnightMs = Date.parse(`${isoDate}T00:00:00Z`);
  return { isoDate, utcMidnightMs };
}

function getHostnameKey(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return "";
  }
}

/**
 * Aynı alan adına (özellikle Shopify/WAF tabanlı sitelere) ardışık istek
 * yığılmasını önlemek için ürünleri host bazlı round-robin sıraya dizer.
 */
function interleaveProductsByHost(products: readonly Product[]): Product[] {
  const queues = new Map<string, Product[]>();
  for (const product of products) {
    const host = getHostnameKey(product.sourceUrl ?? "");
    const list = queues.get(host) ?? [];
    list.push(product);
    queues.set(host, list);
  }

  const ordered: Product[] = [];
  let hasMore = true;
  while (hasMore) {
    hasMore = false;
    for (const list of queues.values()) {
      const next = list.shift();
      if (next) {
        ordered.push(next);
        hasMore = true;
      }
    }
  }
  return ordered;
}

class RateLimitedLinkChecker {
  private lastRequestAt = 0;
  private readonly lastRequestByHost = new Map<string, number>();

  private async waitForSlot(url: string): Promise<void> {
    const host = getHostnameKey(url);
    const now = Date.now();
    const globalWait =
      this.lastRequestAt > 0
        ? Math.max(0, MIN_REQUEST_INTERVAL_MS - (now - this.lastRequestAt))
        : 0;
    const hostLast = host ? this.lastRequestByHost.get(host) ?? 0 : 0;
    const hostWait =
      hostLast > 0
        ? Math.max(0, MIN_SAME_HOST_INTERVAL_MS - (now - hostLast))
        : 0;
    const waitMs = Math.max(globalWait, hostWait);
    if (waitMs > 0) {
      await sleep(waitMs);
    }
    const stamp = Date.now();
    this.lastRequestAt = stamp;
    if (host) {
      this.lastRequestByHost.set(host, stamp);
    }
  }

  private async sendRequest(
    url: string,
    method: "HEAD" | "GET"
  ): Promise<Response> {
    await this.waitForSlot(url);
    return fetch(url, {
      method,
      redirect: "follow",
      headers: DEFAULT_HEADERS,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  }

  async check(url: string): Promise<LinkCheckOutcome> {
    if (!isValidHttpUrl(url)) {
      return {
        status: "broken",
        method: "NONE",
        reason: "Geçersiz HTTP/HTTPS URL biçimi",
      };
    }

    let headFailureReason: string | null = null;

    try {
      const headRes = await this.sendRequest(url, "HEAD");
      await headRes.body?.cancel().catch(() => undefined);

      if (headRes.ok) {
        return {
          status: "ok",
          method: "HEAD",
          httpStatus: headRes.status,
          finalUrl: headRes.url,
        };
      }

      if (headRes.status === 410) {
        return {
          status: "broken",
          method: "HEAD",
          httpStatus: 410,
          reason: "HTTP 410 (Kalıcı olarak kaldırılmış)",
        };
      }

      headFailureReason = `HEAD HTTP ${headRes.status}`;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      headFailureReason = `HEAD ağ hatası (${message})`;
    }

    // HEAD desteklemeyen veya reddeden sunucular için GET fallback
    try {
      const getRes = await this.sendRequest(url, "GET");
      await getRes.body?.cancel().catch(() => undefined);

      if (getRes.ok) {
        return {
          status: "ok",
          method: "GET",
          httpStatus: getRes.status,
          finalUrl: getRes.url,
        };
      }

      if (getRes.status === 404 || getRes.status === 410) {
        return {
          status: "broken",
          method: "GET",
          httpStatus: getRes.status,
          reason:
            getRes.status === 404
              ? "HTTP 404 (Sayfa bulunamadı)"
              : "HTTP 410 (Kalıcı olarak kaldırılmış)",
        };
      }

      if (getRes.status === 403 || getRes.status === 429) {
        return {
          status: "restricted",
          method: "GET",
          httpStatus: getRes.status,
          reason: `HTTP ${getRes.status} (bot/WAF kısıtlaması olabilir; manuel doğrulama önerilir)`,
        };
      }

      return {
        status: "broken",
        method: "GET",
        httpStatus: getRes.status,
        reason: `HTTP ${getRes.status}${headFailureReason ? ` (önceki: ${headFailureReason})` : ""}`,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return {
        status: "broken",
        method: "GET",
        reason: `Ağ hatası: ${message}`,
      };
    }
  }
}

async function main(): Promise<void> {
  const raw = readFileSync(PRODUCTS_PATH, "utf8");
  const products = JSON.parse(raw) as Product[];
  const { isoDate: todayIso, utcMidnightMs: todayUtcMs } =
    getTodayUtcDateString();

  const sourcedProducts: Product[] = [];
  const pendingProducts: Product[] = [];
  const staleProducts: StaleProductReport[] = [];
  const invalidVerifiedDates: InvalidDateReport[] = [];
  const sourcedWithoutVerifiedDate: Product[] = [];

  for (const product of products) {
    const trimmedUrl = product.sourceUrl?.trim();
    if (trimmedUrl) {
      sourcedProducts.push(product);
      if (!product.verifiedAt) {
        sourcedWithoutVerifiedDate.push(product);
      }
    } else {
      pendingProducts.push(product);
    }

    if (product.verifiedAt !== undefined) {
      const verifiedMs = parseUtcIsoDateMs(product.verifiedAt);
      if (verifiedMs === null) {
        invalidVerifiedDates.push({
          slug: product.slug,
          brand: product.brand,
          name: product.name,
          verifiedAt: String(product.verifiedAt),
        });
      } else {
        const ageDays = Math.floor((todayUtcMs - verifiedMs) / MS_PER_DAY);
        if (ageDays > STALE_THRESHOLD_DAYS) {
          staleProducts.push({
            slug: product.slug,
            brand: product.brand,
            name: product.name,
            verifiedAt: product.verifiedAt,
            ageDays,
          });
        }
      }
    }
  }

  console.log(
    `Ürün kaynak doğrulaması başlatılıyor: ${products.length} ürün (${sourcedProducts.length} kaynaklı, ${pendingProducts.length} kaynak bekliyor · tarih: ${todayIso})`
  );

  const checker = new RateLimitedLinkChecker();
  const orderedSourcedProducts = interleaveProductsByHost(sourcedProducts);
  const brokenLinks: BrokenLinkReport[] = [];
  const restrictedLinks: RestrictedLinkReport[] = [];
  let healthyCount = 0;

  for (let i = 0; i < orderedSourcedProducts.length; i += 1) {
    const product = orderedSourcedProducts[i];
    const url = product.sourceUrl!.trim();
    const outcome = await checker.check(url);

    if (outcome.status === "ok") {
      healthyCount += 1;
    } else if (outcome.status === "restricted") {
      restrictedLinks.push({
        slug: product.slug,
        brand: product.brand,
        name: product.name,
        sourceUrl: url,
        httpStatus: outcome.httpStatus,
        reason: outcome.reason,
      });
    } else {
      brokenLinks.push({
        slug: product.slug,
        brand: product.brand,
        name: product.name,
        sourceUrl: url,
        method: outcome.method,
        httpStatus: outcome.httpStatus,
        reason: outcome.reason,
      });
    }

    if ((i + 1) % 10 === 0 || i + 1 === sourcedProducts.length) {
      console.log(
        `Bağlantı kontrol ilerlemesi: ${i + 1}/${sourcedProducts.length} (sağlıklı: ${healthyCount}, kırık: ${brokenLinks.length}, kısıtlı: ${restrictedLinks.length})`
      );
    }
  }

  console.log("\n============================================================");
  console.log("ÜRÜN KAYNAK DOĞRULAMA & TAZELİK RAPORU");
  console.log("============================================================");
  console.log(`Tarih: ${todayIso} · Toplam ürün: ${products.length}`);
  console.log(
    `Kaynak bağlantısı olan: ${sourcedProducts.length} (sağlıklı: ${healthyCount}, kırık: ${brokenLinks.length}, erişim kısıtlı: ${restrictedLinks.length})`
  );
  console.log(
    `Yeniden inceleme gerekli (> ${STALE_THRESHOLD_DAYS} gün): ${staleProducts.length}`
  );
  console.log(`Kaynak bağlantısı bekleyenler: ${pendingProducts.length}`);

  console.log("\n--- Kırık Bağlantılar (404 / 410 / Ağ Hatası) ---");
  if (brokenLinks.length === 0) {
    console.log("(Kırık bağlantı tespit edilmedi)");
  } else {
    for (const item of brokenLinks) {
      console.log(
        `- ${item.slug} · ${item.brand} — ${item.name} · ${item.reason} · ${item.sourceUrl}`
      );
    }
  }

  if (restrictedLinks.length > 0) {
    console.log("\n--- Erişim Kısıtlı Bağlantılar (Manuel Kontrol) ---");
    for (const item of restrictedLinks) {
      console.log(
        `- ${item.slug} · ${item.brand} — ${item.name} · ${item.reason} · ${item.sourceUrl}`
      );
    }
  }

  console.log("\n--- Yeniden İnceleme Gerekli (>6 ay) ---");
  if (staleProducts.length === 0) {
    console.log(`(${STALE_THRESHOLD_DAYS} günden eski doğrulama kaydı yok)`);
  } else {
    for (const item of staleProducts) {
      console.log(
        `- ${item.slug} · ${item.brand} — ${item.name} · Son doğrulama: ${item.verifiedAt} (${item.ageDays} gün önce)`
      );
    }
  }

  if (invalidVerifiedDates.length > 0) {
    console.log("\n--- Geçersiz verifiedAt Tarihi ---");
    for (const item of invalidVerifiedDates) {
      console.log(
        `- ${item.slug} · ${item.brand} — ${item.name} · verifiedAt="${item.verifiedAt}"`
      );
    }
  }

  if (sourcedWithoutVerifiedDate.length > 0) {
    console.log("\n--- Kaynaklı Ancak verifiedAt Eksik ---");
    for (const item of sourcedWithoutVerifiedDate) {
      console.log(`- ${item.slug} · ${item.brand} — ${item.name}`);
    }
  }

  console.log(
    `\n--- Kaynak Bağlantısı Bekleyenler (${pendingProducts.length}/${products.length}) ---`
  );
  if (pendingProducts.length === 0) {
    console.log("(Tüm ürünlerin doğrulanmış kaynak bağlantısı mevcut)");
  } else {
    const byBrand = new Map<string, Product[]>();
    for (const product of pendingProducts) {
      const list = byBrand.get(product.brand) ?? [];
      list.push(product);
      byBrand.set(product.brand, list);
    }

    const sortedBrands = Array.from(byBrand.entries()).sort(([a], [b]) =>
      a.localeCompare(b, "tr")
    );
    for (const [brand, items] of sortedBrands) {
      const slugs = items.map((item) => item.slug).join(", ");
      console.log(`- ${brand} (${items.length}): ${slugs}`);
    }
  }

  if (brokenLinks.length > 0 || invalidVerifiedDates.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error("Beklenmeyen hata:", error);
  process.exit(1);
});
