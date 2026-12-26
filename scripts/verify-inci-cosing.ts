import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Ingredient, IngredientSource } from "@/lib/types";

const INCI_DB_PATH = fileURLToPath(
  new URL("../src/data/inci-db.json", import.meta.url)
);

const COSING_CONFIG_URL =
  "https://ec.europa.eu/growth/tools-databases/cosing/assets/env-json-config.json";
const DEFAULT_COSING_SEARCH_API_URL =
  "https://webgate.ec.europa.eu/es/search-api/rest/search";
const DEFAULT_COSING_API_KEY = "285a77fd-1257-4271-8507-f0c6b2961203";
const COSING_DETAILS_BASE =
  "https://ec.europa.eu/growth/tools-databases/cosing/details";

const USER_AGENT =
  "SafIcerik-INCI-Verifier/1.0 (+https://saficerik.com.tr)";
const MIN_REQUEST_INTERVAL_MS = 310;
const REQUEST_TIMEOUT_MS = 15_000;
const MAX_RETRIES = 3;
const BASE_RETRY_DELAY_MS = 1_000;
const PAGE_SIZE = 50;

const TURKISH_CHAR_REGEX = /[çğıİöşüÇĞÖŞÜ]/;

/**
 * Standart INCI eşdeğeri olmayan (ticari ad, genel İngilizce/botanik ad veya
 * farklı kimyasal türev olan) takma adları CosIng sorgularından hariç tutar.
 */
const NON_STANDARD_INCI_ALIASES_LOWER = new Set([
  "aloe vera",
  "aloe vera extract",
  "aloe vera juice",
  "aloe vera leaf water",
  "apricot kernel oil",
  "baby foam",
  "beeswax",
  "c+-restore",
  "cica",
  "cica leaf water",
  "coconut oil",
  "flavor",
  "fractionated coconut oil",
  "fragrance",
  "fucogel",
  "ginseng extract",
  "gotu kola",
  "green microalgae extract",
  "green tea leaf extract",
  "hydrogenated lecithin",
  "japanese snowbell extract",
  "jojoba oil",
  "lactobacillus ferment lysate",
  "licochalcone a",
  "licorice root extract",
  "liquid paraffin",
  "low molecular weight hyaluronic acid",
  "mct oil",
  "microcrystalline wax",
  "milk thistle fruit extract",
  "mineral oil",
  "pentavitin",
  "petroleum jelly",
  "rice peptides",
  "rice starch",
  "rosehip oil",
  "saccharomyces ferment filtrate",
  "sea salt",
  "shea butter",
  "snail mucin",
  "soybean seed extract",
  "tamarind seed polysaccharide",
  "tea tree oil",
  "tiger grass extract",
  "triasorb",
  "tween 20",
  "white petrolatum",
  "willow bark extract",
  "willow bark water",
  "witch hazel",
  "witch hazel extract",
  "witch hazel water",
]);

const TURKISH_WORD_SET = new Set([
  "akrilat",
  "aloe",
  "balmumu",
  "betain",
  "biyosakkarit",
  "deniz",
  "desil",
  "dimetikon",
  "disodyum",
  "fermenti",
  "fosfolipitler",
  "gallil",
  "gam",
  "glikol",
  "gliserin",
  "glukan",
  "glukozit",
  "gluset",
  "hidrojene",
  "hidroksipropil",
  "hidrolize",
  "hyaluronat",
  "hyaluronik",
  "izetiyonat",
  "izosetet",
  "kapril",
  "kaprilil",
  "kaprat",
  "karboksilik",
  "karboksimetil",
  "karbomer",
  "karite",
  "koko",
  "kokoamfodiasetat",
  "kokoil",
  "kokamidopropil",
  "ksantan",
  "laktobasil",
  "lauret",
  "lauril",
  "lauroil",
  "maltodekstrin",
  "metil",
  "mikrokristalin",
  "miristil",
  "mum",
  "olivat",
  "parafin",
  "poliakrilat",
  "poligliseril",
  "poloksamer",
  "polisorbat",
  "polimeri",
  "sarkozinat",
  "sentetik",
  "setearet",
  "setearil",
  "sodyum",
  "stearat",
  "suyu",
  "tat",
  "taurat",
  "tozu",
  "tuzu",
  "vazelin",
  "ve",
  "verici",
  "yaprak",
]);

interface CosIngEnvConfig {
  euSearchApiUrl?: string;
  euSearchApiKey?: string;
}

interface CosIngMetadata {
  inciName?: string[];
  inciUsaName?: string[];
  nameOfCommonIngredientsGlossary?: string[];
  substanceId?: string[];
  itemType?: string[];
  status?: string[];
  officialJournalPublication?: string[];
  casNo?: string[];
}

interface CosIngSearchResultItem {
  reference?: string;
  metadata?: CosIngMetadata;
}

interface CosIngSearchResponse {
  totalResults?: number;
  results?: CosIngSearchResultItem[];
}

interface CosIngExactMatch {
  refId: string;
  cosingInciName: string;
  matchedField: "inciName" | "inciUsaName";
  status: string;
  officialJournalPublication: string;
}

type SearchAttemptResult =
  | { status: "ok"; results: CosIngSearchResultItem[]; totalResults: number }
  | { status: "http_error"; httpStatus: number; reason: string }
  | { status: "network_error"; reason: string };

interface VerifiedAudit {
  slug: string;
  inci: string;
  matchedQuery: string;
  cosingInciName: string;
  matchedField: "inciName" | "inciUsaName";
  refId: string;
  cosingStatus: string;
  usedAlias: boolean;
}

interface UnverifiedEntry {
  slug: string;
  inci: string;
  category: string;
  reason: string;
}

function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeInciExact(value: string): string {
  return value.trim().replace(/\s+/g, " ").toUpperCase();
}

function escapeLuceneQuery(value: string): string {
  return value
    .trim()
    .replace(/[<>]/g, " ")
    .replace(/[+\-=&&||!(){}[\]^"~*?:\\/]/gi, "\\$&");
}

function isTurkishAlias(alias: string): boolean {
  if (TURKISH_CHAR_REGEX.test(alias)) return true;
  const tokens = alias
    .trim()
    .toLowerCase()
    .split(/[\s/,().-]+/)
    .filter((token) => token.length > 0);
  return tokens.some((token) => TURKISH_WORD_SET.has(token));
}

function isEligibleStandardInciAlias(
  alias: string,
  ingredient: Ingredient
): boolean {
  const trimmed = alias.trim();
  if (!trimmed) return false;

  const lower = trimmed.toLowerCase().replace(/\s+/g, " ");
  if (lower === ingredient.inci.trim().toLowerCase().replace(/\s+/g, " ")) {
    return false;
  }
  if (NON_STANDARD_INCI_ALIASES_LOWER.has(lower)) return false;
  if (isTurkishAlias(trimmed)) return false;

  // Kısa kısaltmaları (CAPB, PDMS, SCI, HSH, HPMC, SLMI, CAHS vb.) hariç tut
  if (/^[a-z0-9]{1,5}$/i.test(trimmed)) {
    return false;
  }

  return true;
}

function parseRetryAfterMs(headerValue: string | null): number | null {
  if (!headerValue) return null;
  const seconds = Number(headerValue);
  if (Number.isFinite(seconds) && seconds > 0) {
    return Math.ceil(seconds * 1000);
  }
  const retryDate = Date.parse(headerValue);
  if (Number.isFinite(retryDate)) {
    const delta = retryDate - Date.now();
    return delta > 0 ? delta : null;
  }
  return null;
}

function pickBestExactMatch(
  results: readonly CosIngSearchResultItem[],
  query: string
): CosIngExactMatch | null {
  const target = normalizeInciExact(query);
  const candidates: CosIngExactMatch[] = [];

  for (const item of results) {
    const meta = item.metadata;
    if (!meta) continue;
    if (meta.itemType?.[0] !== "ingredient") continue;

    const rawId = meta.substanceId?.[0]?.trim();
    if (!rawId || !/^[1-9]\d*$/.test(rawId)) continue;

    const status = meta.status?.[0]?.trim() ?? "";
    const ojPub = meta.officialJournalPublication?.[0]?.trim() ?? "";
    const inciNames = Array.isArray(meta.inciName) ? meta.inciName : [];
    const usaNames = Array.isArray(meta.inciUsaName) ? meta.inciUsaName : [];

    const exactInci = inciNames.find(
      (name) => normalizeInciExact(name) === target
    );
    if (exactInci) {
      candidates.push({
        refId: rawId,
        cosingInciName: exactInci.trim(),
        matchedField: "inciName",
        status,
        officialJournalPublication: ojPub,
      });
      continue;
    }

    const exactUsa = usaNames.find(
      (name) => normalizeInciExact(name) === target
    );
    if (exactUsa) {
      candidates.push({
        refId: rawId,
        cosingInciName: inciNames[0]?.trim() || exactUsa.trim(),
        matchedField: "inciUsaName",
        status,
        officialJournalPublication: ojPub,
      });
    }
  }

  if (candidates.length === 0) return null;

  candidates.sort((a, b) => {
    // 1. Resmi AB inciName eşleşmesi inciUsaName'den önce
    if (a.matchedField !== b.matchedField) {
      return a.matchedField === "inciName" ? -1 : 1;
    }
    // 2. Active kayıtlar Inactive kayıtlardan önce
    const aActive = a.status.toLowerCase() === "active" ? 0 : 1;
    const bActive = b.status.toLowerCase() === "active" ? 0 : 1;
    if (aActive !== bActive) return aActive - bActive;

    // 3. Official Journal yayını olan kayıt önce
    const aOj = a.officialJournalPublication === "Y" ? 0 : 1;
    const bOj = b.officialJournalPublication === "Y" ? 0 : 1;
    if (aOj !== bOj) return aOj - bOj;

    // 4. Deterministik en küçük Ref ID
    return Number(a.refId) - Number(b.refId);
  });

  return candidates[0];
}

class CosIngClient {
  private lastRequestAt = 0;
  public totalHttpResponses = 0;

  constructor(
    private readonly searchApiUrl: string,
    private readonly apiKey: string
  ) {}

  private async waitForRateLimit(): Promise<void> {
    const elapsed = Date.now() - this.lastRequestAt;
    if (this.lastRequestAt > 0 && elapsed < MIN_REQUEST_INTERVAL_MS) {
      await sleep(MIN_REQUEST_INTERVAL_MS - elapsed);
    }
    this.lastRequestAt = Date.now();
  }

  async postSearch(
    queryObj: Record<string, unknown>,
    pageSize = PAGE_SIZE
  ): Promise<SearchAttemptResult> {
    const url = `${this.searchApiUrl}?apiKey=${encodeURIComponent(this.apiKey)}&text=*&pageSize=${pageSize}&pageNumber=1`;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
      await this.waitForRateLimit();

      try {
        const form = new FormData();
        form.append(
          "query",
          new Blob([JSON.stringify(queryObj)], { type: "application/json" })
        );

        const response = await fetch(url, {
          method: "POST",
          body: form,
          headers: {
            Accept: "application/json",
            "User-Agent": USER_AGENT,
          },
          signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        });

        this.totalHttpResponses += 1;

        if (response.status === 429 || response.status === 503) {
          if (attempt < MAX_RETRIES) {
            const retryAfterMs = parseRetryAfterMs(
              response.headers.get("retry-after")
            );
            const backoffMs = Math.max(
              BASE_RETRY_DELAY_MS * 2 ** attempt,
              retryAfterMs ?? 0
            );
            await sleep(backoffMs);
            continue;
          }
          return {
            status: "http_error",
            httpStatus: response.status,
            reason: `CosIng HTTP ${response.status} (${MAX_RETRIES} yeniden deneme sonrası başarısız)`,
          };
        }

        if (!response.ok) {
          return {
            status: "http_error",
            httpStatus: response.status,
            reason: `Beklenmeyen HTTP ${response.status}`,
          };
        }

        const body = (await response.json()) as CosIngSearchResponse;
        return {
          status: "ok",
          results: Array.isArray(body.results) ? body.results : [],
          totalResults: typeof body.totalResults === "number" ? body.totalResults : 0,
        };
      } catch (error) {
        const message =
          error instanceof Error ? error.message : String(error);
        if (attempt < MAX_RETRIES && this.totalHttpResponses > 0) {
          await sleep(BASE_RETRY_DELAY_MS * 2 ** attempt);
          continue;
        }
        return {
          status: "network_error",
          reason: `Ağ hatası: ${message}`,
        };
      }
    }

    return {
      status: "http_error",
      httpStatus: 503,
      reason: "Yeniden deneme limiti aşıldı",
    };
  }

  async searchByInciName(query: string): Promise<SearchAttemptResult> {
    const escaped = escapeLuceneQuery(query);
    return this.postSearch({
      bool: {
        must: [
          {
            text: {
              query: escaped,
              fields: ["inciName.exact", "inciUsaName"],
              defaultOperator: "AND",
            },
          },
          {
            term: {
              itemType: "ingredient",
            },
          },
        ],
      },
    });
  }

  async verifyDetailRecord(refId: string): Promise<{
    pageHttpStatus: number;
    apiInciName: string | null;
    apiStatus: string | null;
  }> {
    await this.waitForRateLimit();
    const pageUrl = `${COSING_DETAILS_BASE}/${refId}`;
    const pageRes = await fetch(pageUrl, {
      method: "GET",
      headers: { "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    const apiRes = await this.postSearch(
      {
        bool: {
          must: [{ term: { substanceId: refId } }],
        },
      },
      5
    );

    const firstMeta =
      apiRes.status === "ok" ? apiRes.results[0]?.metadata : undefined;

    return {
      pageHttpStatus: pageRes.status,
      apiInciName: firstMeta?.inciName?.[0] ?? null,
      apiStatus: firstMeta?.status?.[0] ?? null,
    };
  }
}

async function resolveCosIngConfig(): Promise<{
  searchApiUrl: string;
  apiKey: string;
}> {
  try {
    const res = await fetch(COSING_CONFIG_URL, {
      headers: { Accept: "application/json", "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(10_000),
    });
    if (res.ok) {
      const cfg = (await res.json()) as CosIngEnvConfig;
      if (cfg.euSearchApiUrl && cfg.euSearchApiKey) {
        return {
          searchApiUrl: cfg.euSearchApiUrl,
          apiKey: cfg.euSearchApiKey,
        };
      }
    }
  } catch {
    // Canlı env-json-config okunamazsa doğrulanmış varsayılanla devam et
  }
  return {
    searchApiUrl: DEFAULT_COSING_SEARCH_API_URL,
    apiKey: DEFAULT_COSING_API_KEY,
  };
}

function mergeCosIngSource(
  ingredient: Ingredient,
  refId: string,
  today: string
): Ingredient {
  const cosingUrl = `${COSING_DETAILS_BASE}/${refId}`;
  const newSource: IngredientSource = {
    title: `EU CosIng — Cosmetic Ingredient Database (Ref. ${refId})`,
    url: cosingUrl,
    accessedAt: today,
  };

  const existingSources = Array.isArray(ingredient.sources)
    ? [...ingredient.sources]
    : [];
  const alreadyExists = existingSources.some((src) => src.url === cosingUrl);
  const nextSources = alreadyExists
    ? existingSources
    : [...existingSources, newSource];

  return {
    ...ingredient,
    sources: nextSources,
    lastReviewed: today,
  };
}

function sampleRandomItems<T>(items: readonly T[], count: number): T[] {
  const pool = [...items];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length));
}

async function main(): Promise<void> {
  const today = getTodayIsoDate();
  const raw = readFileSync(INCI_DB_PATH, "utf8");
  const ingredients = JSON.parse(raw) as Ingredient[];

  const alreadyVerifiedCount = ingredients.filter(
    (ing) => Array.isArray(ing.sources) && ing.sources.length > 0
  ).length;
  const pubchemVerifiedCount = ingredients.filter((ing) =>
    ing.sources?.some((src) =>
      src.url?.startsWith("https://pubchem.ncbi.nlm.nih.gov/")
    )
  ).length;
  const pendingCount = ingredients.length - alreadyVerifiedCount;

  console.log(
    `EU CosIng doğrulaması başlatılıyor: ${pendingCount} kaynaksız kayıt / ${ingredients.length} toplam INCI (tarih: ${today})`
  );

  const config = await resolveCosIngConfig();
  console.log(`CosIng Search API: ${config.searchApiUrl}`);

  const client = new CosIngClient(config.searchApiUrl, config.apiKey);
  const updatedIngredients: Ingredient[] = [];
  const newlyVerified: VerifiedAudit[] = [];
  const stillUnverified: UnverifiedEntry[] = [];

  let processedPending = 0;
  let consecutiveInitialNetworkErrors = 0;

  for (const ing of ingredients) {
    if (Array.isArray(ing.sources) && ing.sources.length > 0) {
      updatedIngredients.push(ing);
      continue;
    }

    processedPending += 1;
    const candidateAliases = ing.aliases.filter((alias) =>
      isEligibleStandardInciAlias(alias, ing)
    );
    const queries = [ing.inci, ...candidateAliases];

    let exactMatch: CosIngExactMatch | null = null;
    let matchedQuery = "";
    const attemptNotes: string[] = [];
    let hadNetworkError = false;

    for (const query of queries) {
      const result = await client.searchByInciName(query);

      if (result.status === "ok") {
        const match = pickBestExactMatch(result.results, query);
        if (match) {
          exactMatch = match;
          matchedQuery = query;
          break;
        }
        const topSample = result.results
          .slice(0, 2)
          .map((r) => r.metadata?.inciName?.[0])
          .filter(Boolean)
          .join(", ");
        attemptNotes.push(
          `"${query}" -> ${result.totalResults} aday içinde birebir INCI eşleşmesi yok${topSample ? ` (en yakın: ${topSample})` : ""}`
        );
      } else {
        attemptNotes.push(`"${query}" -> ${result.reason}`);
        if (result.status === "network_error") {
          hadNetworkError = true;
          if (client.totalHttpResponses === 0) {
            break;
          }
        }
      }
    }

    if (hadNetworkError && client.totalHttpResponses === 0) {
      consecutiveInitialNetworkErrors += 1;
      if (consecutiveInitialNetworkErrors >= 3) {
        console.error(
          "EU CosIng API'ye ağ bağlantısı kurulamadı (ilk 3 istekte sıfır HTTP yanıtı). src/data/inci-db.json değiştirilmeden çıkılıyor."
        );
        console.error(`Son hata: ${attemptNotes.join(" | ")}`);
        process.exit(1);
      }
    } else {
      consecutiveInitialNetworkErrors = 0;
    }

    if (exactMatch) {
      updatedIngredients.push(mergeCosIngSource(ing, exactMatch.refId, today));
      newlyVerified.push({
        slug: ing.slug,
        inci: ing.inci,
        matchedQuery,
        cosingInciName: exactMatch.cosingInciName,
        matchedField: exactMatch.matchedField,
        refId: exactMatch.refId,
        cosingStatus: exactMatch.status || "Unknown",
        usedAlias: matchedQuery !== ing.inci,
      });
    } else {
      updatedIngredients.push(ing);
      stillUnverified.push({
        slug: ing.slug,
        inci: ing.inci,
        category: ing.category,
        reason: attemptNotes.join("; "),
      });
    }

    if (processedPending % 20 === 0 || processedPending === pendingCount) {
      console.log(
        `İlerleme: ${processedPending}/${pendingCount} (CosIng doğrulanan: ${newlyVerified.length}, kalan: ${stillUnverified.length})`
      );
    }
  }

  writeFileSync(
    INCI_DB_PATH,
    `${JSON.stringify(updatedIngredients, null, 2)}\n`,
    "utf8"
  );

  // Rastgele 3 doğrulanan detay bağlantısının canlı kontrolü
  const spotCheckSamples = sampleRandomItems(newlyVerified, 3);
  if (spotCheckSamples.length > 0) {
    console.log("\n--- Rastgele 3 CosIng Detay Sayfası Canlı Kontrolü ---");
    for (const sample of spotCheckSamples) {
      const check = await client.verifyDetailRecord(sample.refId);
      console.log(
        `- ${sample.slug} (Ref. ${sample.refId}): ${COSING_DETAILS_BASE}/${sample.refId} -> HTTP ${check.pageHttpStatus} | API INCI: "${check.apiInciName ?? "YOK"}" | Durum: ${check.apiStatus ?? "YOK"}`
      );
    }
  }

  const total = ingredients.length;
  const totalWithSources = updatedIngredients.filter(
    (ing) => Array.isArray(ing.sources) && ing.sources.length > 0
  ).length;
  const totalRatioPct =
    total > 0 ? ((totalWithSources / total) * 100).toFixed(1) : "0.0";

  const aliasOrUsaMatches = newlyVerified.filter(
    (item) => item.usedAlias || item.matchedField !== "inciName"
  );
  const inactiveMatches = newlyVerified.filter(
    (item) => item.cosingStatus.toLowerCase() !== "active"
  );

  console.log("\n============================================================");
  console.log("EU COSING DOĞRULAMA ÖZETİ");
  console.log("============================================================");
  console.log(`Toplam INCI: ${total}`);
  console.log(`PubChem ile doğrulanmış: ${pubchemVerifiedCount}`);
  console.log(`EU CosIng ile yeni doğrulanan: ${newlyVerified.length}`);
  console.log(
    `Toplam doğrulanmış kaynakçalı INCI: ${totalWithSources}/${total} (%${totalRatioPct})`
  );
  console.log(`Hâlâ doğrulanamayan: ${stillUnverified.length}/${total}`);

  if (aliasOrUsaMatches.length > 0) {
    console.log(
      "\n--- Eşanlamlı / inciUsaName ile Eşleşenler (Denetim Listesi) ---"
    );
    for (const item of aliasOrUsaMatches) {
      console.log(
        `- ${item.slug} · ${item.inci} => sorgu="${item.matchedQuery}" · CosIng="${item.cosingInciName}" (${item.matchedField}, Ref. ${item.refId}, ${item.cosingStatus})`
      );
    }
  }

  if (inactiveMatches.length > 0) {
    console.log("\n--- Active Olmayan CosIng Kayıtları (Denetim Listesi) ---");
    for (const item of inactiveMatches) {
      console.log(
        `- ${item.slug} · ${item.inci} · CosIng="${item.cosingInciName}" (Ref. ${item.refId}, status=${item.cosingStatus})`
      );
    }
  }

  console.log("\n--- Hâlâ Doğrulanamayan Kayıtların Tam Listesi ---");
  if (stillUnverified.length === 0) {
    console.log("(Doğrulanamayan kayıt yok)");
  } else {
    for (const item of stillUnverified) {
      console.log(
        `- ${item.slug} · ${item.inci} · ${item.category} · ${item.reason}`
      );
    }
  }
}

main().catch((error) => {
  console.error("Beklenmeyen hata:", error);
  process.exit(1);
});
