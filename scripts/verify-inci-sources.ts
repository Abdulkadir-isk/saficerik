import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Ingredient, IngredientSource } from "@/lib/types";

const INCI_DB_PATH = fileURLToPath(
  new URL("../src/data/inci-db.json", import.meta.url)
);

const PUBCHEM_ENDPOINT_BASE =
  "https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name";
const PUBCHEM_COMPOUND_BASE = "https://pubchem.ncbi.nlm.nih.gov/compound";

const MIN_REQUEST_INTERVAL_MS = 260;
const REQUEST_TIMEOUT_MS = 15_000;
const MAX_RETRIES = 3;
const BASE_RETRY_DELAY_MS = 1_000;

const TURKISH_CHAR_REGEX = /[çğıİöşüÇĞÖŞÜ]/;

/**
 * Türkçe (ASCII-yazımlı dahil) kimyasal/kozmetik sözcükleri — PubChem'e
 * sorgu olarak gönderilmemesi gereken takma adları elemek için.
 */
const TURKISH_WORD_SET = new Set([
  "adenozin",
  "akrilat",
  "alanin",
  "alantoin",
  "alfa",
  "alkol",
  "aminometil",
  "amonyum",
  "arjinin",
  "asetat",
  "asetil",
  "asiatikozit",
  "asit",
  "askorbil",
  "askorbik",
  "avobenzon",
  "azelaik",
  "azeloil",
  "balmumu",
  "behenil",
  "benzil",
  "benzoat",
  "benzoil",
  "betain",
  "bitkisel",
  "biyosakkarit",
  "cilt",
  "dehidroasetik",
  "deniz",
  "desil",
  "diglisinat",
  "diizopropil",
  "dikaprilil",
  "dimetil",
  "dimetikon",
  "dioksit",
  "dipotasyum",
  "disodyum",
  "etil",
  "etilheksil",
  "etilheksilgliserin",
  "etoksidiglikol",
  "fenoksietanol",
  "fermenti",
  "fitosfingozin",
  "fosfat",
  "fosfolipitler",
  "gallil",
  "gam",
  "geranyol",
  "glikol",
  "glikolik",
  "gliseril",
  "gliserin",
  "glisin",
  "glisirizat",
  "glukan",
  "glukonat",
  "glukozit",
  "gluset",
  "glutatyon",
  "heksandiol",
  "heksil",
  "heksilen",
  "hekzanoat",
  "hekzapeptit",
  "hidantoin",
  "hidrate",
  "hidrojene",
  "hidroksietil",
  "hidroksipinakolon",
  "hidroksipropil",
  "hidroksit",
  "hidrolize",
  "homosalat",
  "izetiyonat",
  "izosetet",
  "izosorbit",
  "kafein",
  "kapril",
  "kaprilil",
  "kapriloil",
  "karbamid",
  "karboksilik",
  "karboksimetil",
  "karbomer",
  "karbonat",
  "karite",
  "klorfenezin",
  "koko",
  "kokoamfodiasetat",
  "kokoil",
  "kokamidopropil",
  "koruyucu",
  "ksantan",
  "ksilitol",
  "kumarin",
  "laktat",
  "laktik",
  "laktobasil",
  "lauret",
  "lauril",
  "lauroil",
  "limonen",
  "linalol",
  "linoleik",
  "linolenik",
  "madekasosit",
  "maltodekstrin",
  "mannit",
  "metil",
  "metilizotiazolinon",
  "metilkloroizotiazolinon",
  "metilparaben",
  "mikrokristalin",
  "miristat",
  "miristil",
  "mum",
  "niyasinamid",
  "okside",
  "oksibenzon",
  "oktinoksat",
  "oktisalat",
  "oktokrilen",
  "oleat",
  "olivat",
  "palmitat",
  "palmitik",
  "palmitoil",
  "pentaeritritil",
  "pentilen",
  "peptitler",
  "peroksit",
  "pirolidon",
  "poliakrilat",
  "poligliseril",
  "poloksamer",
  "polisorbat",
  "potasyum",
  "prolin",
  "propil",
  "propilparaben",
  "ramnoz",
  "retinaldehit",
  "retinil",
  "retinoat",
  "saf",
  "sakkaroz",
  "salisilat",
  "salisilik",
  "sarkozinat",
  "sebakat",
  "sentetik",
  "seramid",
  "serin",
  "seskiizostearat",
  "setearet",
  "setearil",
  "setil",
  "setilpiridinyum",
  "sfingozin",
  "siklopentasiloksan",
  "silika",
  "silimarin",
  "sinnamal",
  "sitral",
  "sitrat",
  "sitrik",
  "sitronellol",
  "skualan",
  "sodyum",
  "sofra",
  "sorbat",
  "stearat",
  "stearik",
  "stearil",
  "su",
  "suyu",
  "tat",
  "taurat",
  "tetraetilhekzanoat",
  "tetrapeptit",
  "titanyum",
  "tokoferil",
  "tokoferol",
  "tozu",
  "trehaloz",
  "triazon",
  "trietanolamin",
  "tripeptit",
  "trisodyum",
  "trometamin",
  "tuzu",
  "vazelin",
  "ve",
  "verici",
  "vitamini",
  "yaprak",
]);

/**
 * Farklı bir kimyasal sınıfa/karışıma işaret ettiği için yanlış CID eşleşmesi
 * üretebilecek genel veya kısaltma takma adlar.
 */
const EXCLUDED_ALIASES_LOWER = new Set([
  "aroma",
  "baby foam",
  "eau",
  "egcg",
  "flavor",
  "fragrance",
  "ginseng extract",
  "granactive retinoid",
  "hydrogenated lecithin",
  "kathon cg",
  "licochalcone a",
  "matrixyl",
  "paraben",
  "sea salt",
  "snail mucin",
]);

/**
 * 4 harf veya daha kısa olmasına karşın kimyasal olarak tekil ve belirsizliği
 * olmayan biyokimyasal kısaltmalar.
 */
const ALLOWED_SHORT_CHEMICAL_ALIASES = new Set(["gssg"]);

/**
 * PubChem eşanlamlı (synonym) indeksindeki bilinen hatalı/izomer uyumsuz CID
 * eşleşmeleri. Bu CID'ler reddedilir; varsa sonraki geçerli eşanlamlı denenir.
 */
const REJECTED_PUBCHEM_CIDS_BY_SLUG: Record<string, ReadonlySet<number>> = {
  // PubChem "Oils, Melaleuca" kaydı yanlışlıkla çinko ditiyofosfata (C28H60O4P2S4Zn) bağlı
  "melaleuca-alternifolia-leaf-oil": new Set([22833361]),
  // PubChem "Coco-Betaine" eşanlamlısı yanlışlıkla Sarkozin'e (C3H7NO2) dönüyor
  "coco-betaine": new Set([1088]),
  // "Propanediol" lokantsız olarak propane-1,1-diol (134919) dönüyor; kozmetik INCI 1,3-Propanediol'dür
  propanediol: new Set([134919]),
  // "Snail Mucin" eşanlamlısı yanlışlıkla Nikotinamid'e (936) bağlı
  "snail-secretion-filtrate": new Set([936]),
  // "Ginseng Extract" tüm bitki özü yerine tekil Ginsenoside Ro molekülüne (11815492) dönüyor
  "panax-ginseng-root-extract": new Set([11815492]),
  // "Sea Salt" doğal deniz tuzu karışımı yerine saf Sodyum Klorür'e (5234) dönüyor
  "maris-sal": new Set([5234]),
  // PubChem "C16-18 alkyl glycosides" (168010200) hatalı florlu/azotlu moleküle (C25H22FN3O4) bağlı
  "cetearyl-glucoside": new Set([168010200]),
  // "CI 77004" üzerinden dönen 71586775 Kaolin değil Bentonit (Al2H2O12Si4) kaydıdır
  kaolin: new Set([71586775]),
  // 5283573 Ceramide NG (dihidroseramid C36H73NO3) kaydıdır; Ceramide NS ayrı bileşendir
  "ceramide-ns": new Set([5283573]),
  // 23676143 yağ zincirsiz saf Monosodyum Glutamat (C5H8NNaO4) kaydıdır
  "sodium-cocoyl-glutamate": new Set([23676143]),
  // PubChem "Cypress oil" (168010188) hatalı kükürtlü/azotlu moleküle (C71H125N3O11S) bağlı
  "cupressus-sempervirens-oil": new Set([168010188]),
  // 167560 yağ zincirsiz saf Disodyum Glutamat (C5H7NNa2O4) kaydıdır
  "disodium-cocoyl-glutamate": new Set([167560]),
  // 6917 polimer PVP yerine N-vinil-2-pirolidon monomeridir
  pvp: new Set([6917]),
  // 131750928 saf beta-glukan yerine fosforlu (P2) uyumsuz yapıya bağlı
  "sclerotium-gum": new Set([131750928]),
  // 3086004 saf alkil benzoat (O2) yerine 3 oksijenli (C22H36O3) uyumsuz yapıdır
  "c12-15-alkyl-benzoate": new Set([3086004]),
  // 134692469 tekil C6H14O3 yerine çift izomerli karışım (C12H28O6) kaydıdır
  "dipropylene-glycol": new Set([134692469]),
  // 21630 çapraz bağlı hyaluronat polimeri yerine alakasız UV filtresi Octinoxate (C18H26O3) kaydıdır
  "sodium-hyaluronate-crosspolymer": new Set([21630]),
  // 5318998 tüm kök özü yerine tekil fitokimyasal Licochalcone A (C21H22O4) molekülüne dönüyor
  "glycyrrhiza-inflata-root-extract": new Set([5318998]),
  // 61634 kozmetik karamel renklendiricisi yerine tekil aroma ketonu (3,5-dimetil-1,2-siklopentandion) kaydıdır
  caramel: new Set([61634]),
  // 439709 oligosakkarit karışımı yerine tekil monomer beta-D-fruktoz (C6H12O6) kaydıdır
  fructooligosaccharides: new Set([439709]),
  // 14014 polimerik silikon Dimethiconol yerine monomer Dimetilsilandiol (C2H8O2Si) kaydıdır
  dimethiconol: new Set([14014]),
  // 145858 glikozile antosiyanin karışımı yerine tekil aglikon flavilyum katyonu (C15H11O+) kaydıdır
  anthocyanins: new Set([145858]),
  // 6325610 biyopolimer Melanin yerine varsayımsal küçük molekül (C18H10N2O4) temsilidir
  melanin: new Set([6325610]),
  // 16213884 doğal fosfolipit karışımı yerine tekil fosfatidilkolin türüdür (CosIng kaydı tercih edilir)
  lecithin: new Set([16213884]),
  // 3084116 kil minerali karışımı yerine dengesiz tekil iyon (AlMgO4Si+) temsilidir
  "magnesium-aluminum-silicate": new Set([3084116]),
  // 25058133 yüzey aktif yerine tamamen alakasız pirimidin bileşiği (C17H20N4O2) kaydıdır
  "cocamidopropyl-dimethylamine": new Set([25058133]),
  // 23672308 polimer poliglutamat yerine tekil monomer Sodyum Glutamat (C5H8NNaO4) kaydıdır
  "sodium-polyglutamate": new Set([23672308]),
  // 92041135 polirisinoleat polimeri yerine tekil monorisinoleat (C27H52O9) temsilidir
  "polyglyceryl-3-polyricinoleate": new Set([92041135]),
  // 439177 makromolekül glikojen yerine 4-glukoz tetrasakkarit (C24H42O21) temsilidir
  glycogen: new Set([439177]),
  // 86278147 illit kili yerine dengesiz +8 yüklü florlu ledykit iyonudur
  illite: new Set([86278147]),
  // 71586775 Bentonit kaydıdır; kozmetik Montmorillonit için EU CosIng esastır
  montmorillonite: new Set([71586775]),
  // 121596494 amorf volkanik mineral karışımı için EU CosIng kaydı tercih edilir
  perlite: new Set([121596494]),
  // 131634960 organokil minerali için dengesiz yüklü iyon yerine EU CosIng esastır
  "disteardimonium-hectorite": new Set([131634960]),
  // 5462310 kozmetik kömür tozu yerine tekil elementel karbon (C) kaydıdır
  "charcoal-powder": new Set([5462310]),
  // 320760 yalnızca alfa-siklodekstrin izomeridir; genel kozmetik INCI için EU CosIng esastır
  cyclodextrin: new Set([320760]),
  // 21488 2-hidroksidekanoik asit izomeridir; kozmetik INCI 10-hidroksidekanoik asit (CosIng) kaydıdır
  "hydroxycapric-acid": new Set([21488]),
  // 62726 monobehenat yerine Tribehenin (C69H134O6) kaydıdır
  "glyceryl-behenate": new Set([62726]),
  // 22477175 dibehenat (C47) yerine yalnızca C25H52O5 formüllü hatalı kayıttır
  "glyceryl-dibehenate": new Set([22477175]),
  // 6432052 tıbbi Ferumoxytol başlığı taşır; kozmetik CI 77499 için EU CosIng esastır
  "ci-77499": new Set([6432052]),
};

interface PubChemCidsResponse {
  IdentifierList?: {
    CID?: unknown[];
  };
  Fault?: {
    Code?: string;
    Message?: string;
    Details?: string[];
  };
}

type QueryAttemptResult =
  | { status: "matched"; cid: number }
  | { status: "not_found"; httpStatus: number; reason: string }
  | { status: "http_error"; httpStatus: number; reason: string }
  | { status: "network_error"; reason: string };

interface UnverifiedEntry {
  slug: string;
  inci: string;
  category: string;
  reason: string;
}

interface VerifiedEntryAudit {
  slug: string;
  inci: string;
  matchedQuery: string;
  cid: number;
  usedAlias: boolean;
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

function normalizeComparison(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function isTurkishAlias(alias: string): boolean {
  if (TURKISH_CHAR_REGEX.test(alias)) {
    return true;
  }

  const normalizedAlias = normalizeComparison(alias);
  const tokens = normalizedAlias
    .split(/[\s/,().-]+/)
    .filter((token) => token.length > 0);

  return tokens.some((token) => TURKISH_WORD_SET.has(token));
}

function isEligibleEnglishChemicalAlias(
  alias: string,
  ingredient: Ingredient
): boolean {
  const trimmed = alias.trim();
  if (!trimmed) return false;

  const lower = normalizeComparison(trimmed);
  if (lower === normalizeComparison(ingredient.inci)) return false;
  if (EXCLUDED_ALIASES_LOWER.has(lower)) return false;
  if (isTurkishAlias(trimmed)) return false;

  // Çok kısa belirsiz harf kısaltmalarını (ör. BG, PG, BHA, AHA, TEA, AMP) ele
  if (
    /^[a-z]{1,4}$/i.test(trimmed) &&
    !ALLOWED_SHORT_CHEMICAL_ALIASES.has(lower)
  ) {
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

class PubChemClient {
  private lastRequestAt = 0;
  public totalHttpResponses = 0;

  private async waitForRateLimit(): Promise<void> {
    const elapsed = Date.now() - this.lastRequestAt;
    if (this.lastRequestAt > 0 && elapsed < MIN_REQUEST_INTERVAL_MS) {
      await sleep(MIN_REQUEST_INTERVAL_MS - elapsed);
    }
    this.lastRequestAt = Date.now();
  }

  async lookupCidByName(query: string): Promise<QueryAttemptResult> {
    const url = `${PUBCHEM_ENDPOINT_BASE}/${encodeURIComponent(query)}/cids/JSON`;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
      await this.waitForRateLimit();

      try {
        const response = await fetch(url, {
          method: "GET",
          headers: {
            Accept: "application/json",
            "User-Agent":
              "SafIcerik-INCI-Verifier/1.0 (+https://saficerik.com.tr)",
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
            reason: `PubChem HTTP ${response.status} (${MAX_RETRIES} yeniden deneme sonrası başarısız)`,
          };
        }

        if (response.status === 404 || response.status === 400) {
          let detail = `HTTP ${response.status}`;
          try {
            const faultBody = (await response.json()) as PubChemCidsResponse;
            if (faultBody?.Fault?.Message) {
              detail = `HTTP ${response.status} (${faultBody.Fault.Message})`;
            }
          } catch {
            // JSON gövdesi yoksa HTTP durum kodu yeterli
          }
          return {
            status: "not_found",
            httpStatus: response.status,
            reason: detail,
          };
        }

        if (!response.ok) {
          return {
            status: "http_error",
            httpStatus: response.status,
            reason: `Beklenmeyen HTTP ${response.status}`,
          };
        }

        const body = (await response.json()) as PubChemCidsResponse;
        const cids = body?.IdentifierList?.CID;
        if (
          Array.isArray(cids) &&
          cids.length > 0 &&
          typeof cids[0] === "number" &&
          Number.isInteger(cids[0]) &&
          cids[0] > 0
        ) {
          return { status: "matched", cid: cids[0] };
        }

        return {
          status: "not_found",
          httpStatus: response.status,
          reason: "HTTP 200 döndü ancak geçerli pozitif CID bulunamadı",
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
}

function mergePubChemSource(
  ingredient: Ingredient,
  cid: number,
  today: string
): Ingredient {
  const pubchemUrl = `${PUBCHEM_COMPOUND_BASE}/${cid}`;
  const newSource: IngredientSource = {
    title: `NIH PubChem — Compound Summary (CID ${cid})`,
    url: pubchemUrl,
    accessedAt: today,
  };

  const existingSources = Array.isArray(ingredient.sources)
    ? [...ingredient.sources]
    : [];
  const alreadyExists = existingSources.some((src) => src.url === pubchemUrl);
  const nextSources = alreadyExists
    ? existingSources
    : [...existingSources, newSource];

  return {
    ...ingredient,
    sources: nextSources,
    lastReviewed: today,
  };
}

async function main(): Promise<void> {
  const today = getTodayIsoDate();
  const forceAll = process.argv.includes("--force");
  const raw = readFileSync(INCI_DB_PATH, "utf8");
  const ingredients = JSON.parse(raw) as Ingredient[];

  const alreadyVerifiedCount = forceAll
    ? 0
    : ingredients.filter(
        (ing) => Array.isArray(ing.sources) && ing.sources.length > 0
      ).length;
  const targetCount = ingredients.length - alreadyVerifiedCount;

  console.log(
    `PubChem doğrulaması başlatılıyor: ${targetCount} hedef kayıt / ${ingredients.length} toplam INCI (tarih: ${today})`
  );

  const client = new PubChemClient();
  const updatedIngredients: Ingredient[] = [];
  const verifiedAudits: VerifiedEntryAudit[] = [];
  const unverifiedEntries: UnverifiedEntry[] = [];

  let processedTargets = 0;
  let consecutiveInitialNetworkErrors = 0;

  for (let i = 0; i < ingredients.length; i += 1) {
    const ing = ingredients[i];
    if (!forceAll && Array.isArray(ing.sources) && ing.sources.length > 0) {
      updatedIngredients.push(ing);
      continue;
    }

    processedTargets += 1;
    const candidateAliases = ing.aliases.filter((alias) =>
      isEligibleEnglishChemicalAlias(alias, ing)
    );
    const queries = [ing.inci, ...candidateAliases];

    let matchedCid: number | null = null;
    let matchedQuery = "";
    const attemptNotes: string[] = [];
    let hadNetworkError = false;

    const rejectedCids = REJECTED_PUBCHEM_CIDS_BY_SLUG[ing.slug];

    for (let qIdx = 0; qIdx < queries.length; qIdx += 1) {
      const query = queries[qIdx];
      const result = await client.lookupCidByName(query);

      if (result.status === "matched") {
        if (rejectedCids?.has(result.cid)) {
          attemptNotes.push(
            `"${query}" -> CID ${result.cid} hatalı/uyumsuz eşanlamlı olarak reddedildi`
          );
          continue;
        }
        matchedCid = result.cid;
        matchedQuery = query;
        break;
      }

      attemptNotes.push(`"${query}" -> ${result.reason}`);

      if (result.status === "network_error") {
        hadNetworkError = true;
        if (client.totalHttpResponses === 0) {
          break;
        }
      }
    }

    if (hadNetworkError && client.totalHttpResponses === 0) {
      consecutiveInitialNetworkErrors += 1;
      if (consecutiveInitialNetworkErrors >= 3) {
        console.error(
          "PubChem API'ye ağ bağlantısı kurulamadı (ilk 3 istekte sıfır HTTP yanıtı). src/data/inci-db.json değiştirilmeden çıkılıyor."
        );
        console.error(`Son hata: ${attemptNotes.join(" | ")}`);
        process.exit(1);
      }
    } else {
      consecutiveInitialNetworkErrors = 0;
    }

    if (matchedCid !== null) {
      updatedIngredients.push(mergePubChemSource(ing, matchedCid, today));
      verifiedAudits.push({
        slug: ing.slug,
        inci: ing.inci,
        matchedQuery,
        cid: matchedCid,
        usedAlias: matchedQuery !== ing.inci,
      });
    } else {
      updatedIngredients.push(ing);
      const aliasInfo =
        candidateAliases.length > 0
          ? `${candidateAliases.length} İngilizce/kimyasal eşanlamlı denendi`
          : "denenebilir İngilizce/kimyasal eşanlamlı yok";
      unverifiedEntries.push({
        slug: ing.slug,
        inci: ing.inci,
        category: ing.category,
        reason: `PubChem kaydı bulunamadı (${aliasInfo}; ${attemptNotes.join("; ")})`,
      });
    }

    if (processedTargets % 25 === 0 || processedTargets === targetCount) {
      console.log(
        `İlerleme: ${processedTargets}/${targetCount} (doğrulanan: ${verifiedAudits.length}, doğrulanamayan: ${unverifiedEntries.length})`
      );
    }
  }

  writeFileSync(
    INCI_DB_PATH,
    `${JSON.stringify(updatedIngredients, null, 2)}\n`,
    "utf8"
  );

  const total = ingredients.length;
  const verifiedCount = verifiedAudits.length;
  const verifiedPct =
    targetCount > 0 ? ((verifiedCount / targetCount) * 100).toFixed(1) : "0.0";
  const aliasMatches = verifiedAudits.filter((item) => item.usedAlias);

  console.log("\n============================================================");
  console.log("PUBCHEM DOĞRULAMA ÖZETİ");
  console.log("============================================================");
  console.log(
    `Toplam kayıt: ${total} (hedef: ${targetCount}, önceden kaynaklı: ${alreadyVerifiedCount})`
  );
  console.log(
    `PubChem ile yeni doğrulanan: ${verifiedCount}/${targetCount} (%${verifiedPct})`
  );
  console.log(`Doğrulanamayan: ${unverifiedEntries.length}/${targetCount}`);
  console.log(`Eşanlamlı (alias) ile eşleşen: ${aliasMatches.length}`);

  if (aliasMatches.length > 0) {
    console.log("\n--- Eşanlamlı ile Eşleşenler (Denetim Listesi) ---");
    for (const item of aliasMatches) {
      console.log(
        `- ${item.slug} · ${item.inci} => "${item.matchedQuery}" (CID ${item.cid})`
      );
    }
  }

  console.log("\n--- Doğrulanamayan Kayıtların Tam Listesi ---");
  if (unverifiedEntries.length === 0) {
    console.log("(Doğrulanamayan kayıt yok)");
  } else {
    for (const item of unverifiedEntries) {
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
