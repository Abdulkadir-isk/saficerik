import {
  CATEGORY_GROUPS,
  getSubcategoryBySlug,
} from "@/lib/categories";
import {
  getAllBrands,
  getAllIngredients,
  getAllProducts,
  getAllSymbols,
  getClashRules,
} from "@/lib/data";
import {
  ACNE_PORE_SLUGS,
  ANTI_AGING_SLUGS,
  BRIGHTENING_SLUGS,
  HYDRATION_BARRIER_SLUGS,
} from "@/lib/dictionaryBenefits";
import { IGNORED_BASE_SLUGS } from "@/lib/dupes";
import { SILICONE_SLUGS, SULFATE_SLUGS } from "@/lib/formulaFlags";
import { normalizeInciKey, parseInci } from "@/lib/parser";
import { PAIR_DAY_NIGHT_PLANS } from "@/lib/routinePlans";
import {
  COMBO_SYNERGY_SLUGS,
  DRY_SENSITIVE_SYNERGY_SLUGS,
  FRAGRANCE_BLACKLIST_SLUG,
  OILY_SYNERGY_SLUGS,
  STRONG_ACTIVES_FOR_SENSITIVE,
  SULFATE_BLACKLIST_SLUGS,
} from "@/lib/scorer";
import { SITE_STATS } from "@/lib/siteStats";
import { ROUTINE_ACTIVES } from "@/lib/types";

const VALID_RISK_LEVELS = new Set(["low", "med", "high"]);
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const errors: string[] = [];

function addError(message: string): void {
  errors.push(message);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isValidIsoDate(value: unknown): boolean {
  if (typeof value !== "string" || !ISO_DATE_REGEX.test(value)) {
    return false;
  }
  const timestamp = Date.parse(`${value}T00:00:00Z`);
  if (!Number.isFinite(timestamp)) {
    return false;
  }
  return new Date(timestamp).toISOString().slice(0, 10) === value;
}

function isValidHttpUrl(value: unknown): boolean {
  if (typeof value !== "string") return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

const ingredients = getAllIngredients();
const products = getAllProducts();
const symbols = getAllSymbols();
const clashes = getClashRules();

// 1. inci-db kontrolleri
const ingredientSlugs = new Set<string>();
const keyOwners = new Map<string, Map<string, string>>();

function registerKey(
  rawKey: string,
  slug: string,
  source: string
): void {
  const normalized = normalizeInciKey(rawKey);
  if (!normalized) {
    addError(`inci-db [${slug}]: ${source} alanı boş normalize anahtar üretti ("${rawKey}").`);
    return;
  }

  let owners = keyOwners.get(normalized);
  if (!owners) {
    owners = new Map<string, string>();
    keyOwners.set(normalized, owners);
  }
  if (!owners.has(slug)) {
    owners.set(slug, `${source}: "${rawKey}"`);
  }
}

for (const ing of ingredients) {
  const label = isNonEmptyString(ing.slug) ? ing.slug : "(slug eksik)";

  if (!isNonEmptyString(ing.slug)) {
    addError(`inci-db: boş slug tespit edildi (inci: "${ing.inci}").`);
  } else if (ingredientSlugs.has(ing.slug)) {
    addError(`inci-db: tekrarlanan slug "${ing.slug}".`);
  } else {
    ingredientSlugs.add(ing.slug);
  }

  const requiredStrings: Array<[string, unknown]> = [
    ["inci", ing.inci],
    ["trName", ing.trName],
    ["category", ing.category],
    ["role", ing.role],
    ["note", ing.note],
  ];
  for (const [field, value] of requiredStrings) {
    if (!isNonEmptyString(value)) {
      addError(`inci-db [${label}]: zorunlu alan "${field}" boş.`);
    }
  }

  if (!Array.isArray(ing.aliases)) {
    addError(`inci-db [${label}]: "aliases" dizi olmalı.`);
  } else {
    for (const alias of ing.aliases) {
      if (!isNonEmptyString(alias)) {
        addError(`inci-db [${label}]: boş alias değeri bulundu.`);
      }
    }
  }

  if (typeof ing.pregnancySafe !== "boolean") {
    addError(`inci-db [${label}]: "pregnancySafe" boolean olmalı.`);
  }
  if (typeof ing.fragrance !== "boolean") {
    addError(`inci-db [${label}]: "fragrance" boolean olmalı.`);
  }
  if (typeof ing.dryingAlcohol !== "boolean") {
    addError(`inci-db [${label}]: "dryingAlcohol" boolean olmalı.`);
  }

  if (!VALID_RISK_LEVELS.has(ing.risk)) {
    addError(
      `inci-db [${label}]: geçersiz risk değeri "${String(ing.risk)}" (beklenen: low | med | high).`
    );
  }

  if (
    !Number.isInteger(ing.comedogenic) ||
    ing.comedogenic < 0 ||
    ing.comedogenic > 5
  ) {
    addError(
      `inci-db [${label}]: geçersiz comedogenic değeri "${String(ing.comedogenic)}" (beklenen: 0–5 tam sayı).`
    );
  }

  if (ing.lastReviewed !== undefined && !isValidIsoDate(ing.lastReviewed)) {
    addError(
      `inci-db [${label}]: geçersiz lastReviewed tarihi "${String(ing.lastReviewed)}" (beklenen: YYYY-MM-DD).`
    );
  }

  if (ing.sources !== undefined) {
    if (!Array.isArray(ing.sources)) {
      addError(`inci-db [${label}]: "sources" dizi olmalı.`);
    } else {
      ing.sources.forEach((source, sourceIdx) => {
        if (!source || typeof source !== "object") {
          addError(
            `inci-db [${label}]: sources[${sourceIdx}] nesne olmalı.`
          );
          return;
        }
        if (!isNonEmptyString(source.title)) {
          addError(
            `inci-db [${label}]: sources[${sourceIdx}].title boş olamaz.`
          );
        }
        if (source.url !== undefined && !isValidHttpUrl(source.url)) {
          addError(
            `inci-db [${label}]: sources[${sourceIdx}].url geçerli http/https adresi olmalı ("${String(source.url)}").`
          );
        }
        if (
          source.accessedAt !== undefined &&
          !isValidIsoDate(source.accessedAt)
        ) {
          addError(
            `inci-db [${label}]: sources[${sourceIdx}].accessedAt geçerli YYYY-MM-DD tarihi olmalı ("${String(source.accessedAt)}").`
          );
        }
      });
    }
  }

  if (isNonEmptyString(ing.slug)) {
    if (isNonEmptyString(ing.inci)) {
      registerKey(ing.inci, ing.slug, "inci");
    }
    if (Array.isArray(ing.aliases)) {
      for (const alias of ing.aliases) {
        if (isNonEmptyString(alias)) {
          registerKey(alias, ing.slug, "alias");
        }
      }
    }
    if (isNonEmptyString(ing.trName)) {
      registerKey(ing.trName, ing.slug, "trName");
    }
  }
}

// 2. normalizeInciKey ile farklı slug'lar arası çakışma kontrolü
for (const [key, owners] of keyOwners.entries()) {
  if (owners.size > 1) {
    const details = Array.from(owners.entries())
      .map(([slug, source]) => `${slug} (${source})`)
      .join(", ");
    addError(`inci-db anahtar çakışması "${key}": ${details}`);
  }
}

// 3. scorer.ts ve dupes.ts içinde sabit yazılı tüm slug'ların kontrolü
const hardcodedSlugGroups: Array<[string, Iterable<string>]> = [
  ["scorer.ts OILY_SYNERGY_SLUGS", OILY_SYNERGY_SLUGS],
  ["scorer.ts DRY_SENSITIVE_SYNERGY_SLUGS", DRY_SENSITIVE_SYNERGY_SLUGS],
  ["scorer.ts COMBO_SYNERGY_SLUGS", COMBO_SYNERGY_SLUGS],
  ["scorer.ts STRONG_ACTIVES_FOR_SENSITIVE", STRONG_ACTIVES_FOR_SENSITIVE],
  ["scorer.ts SULFATE_BLACKLIST_SLUGS", SULFATE_BLACKLIST_SLUGS],
  ["scorer.ts FRAGRANCE_BLACKLIST_SLUG", [FRAGRANCE_BLACKLIST_SLUG]],
  ["dupes.ts IGNORED_BASE_SLUGS", IGNORED_BASE_SLUGS],
  ["formulaFlags.ts SILICONE_SLUGS", SILICONE_SLUGS],
  ["formulaFlags.ts SULFATE_SLUGS", SULFATE_SLUGS],
  ["dictionary-benefit-slugs.json acnePore", ACNE_PORE_SLUGS],
  ["dictionary-benefit-slugs.json hydrationBarrier", HYDRATION_BARRIER_SLUGS],
  ["dictionary-benefit-slugs.json brightening", BRIGHTENING_SLUGS],
  ["dictionary-benefit-slugs.json antiAging", ANTI_AGING_SLUGS],
];

for (const [groupName, slugs] of hardcodedSlugGroups) {
  for (const slug of slugs) {
    if (!ingredientSlugs.has(slug)) {
      addError(`${groupName}: "${slug}" slug'ı inci-db içinde bulunamadı.`);
    }
  }
}

// 4. kategori hiyerarşisi ve products kontrolleri
const seenGroupSlugs = new Set<string>();
const seenSubcategorySlugs = new Set<string>();

for (const group of CATEGORY_GROUPS) {
  if (!isNonEmptyString(group.slug) || !isNonEmptyString(group.name)) {
    addError(`categories.ts: boş ana grup slug veya adı bulundu.`);
  } else if (seenGroupSlugs.has(group.slug)) {
    addError(`categories.ts: tekrarlanan ana grup slug "${group.slug}".`);
  } else {
    seenGroupSlugs.add(group.slug);
  }

  for (const sub of group.subcategories) {
    if (!isNonEmptyString(sub.slug) || !isNonEmptyString(sub.name)) {
      addError(
        `categories.ts [${group.slug}]: boş alt kategori slug veya adı bulundu.`
      );
    } else if (seenSubcategorySlugs.has(sub.slug)) {
      addError(
        `categories.ts: alt kategori slug "${sub.slug}" birden fazla ana grupta tanımlı.`
      );
    } else {
      seenSubcategorySlugs.add(sub.slug);
    }
  }
}

const symbolIds = new Set<string>(symbols.map((s) => s.id));
const productSlugs = new Set<string>();
const brandBySlug = new Map<string, string>();
const categoryBySlug = new Map<string, string>();
const usedIngredientSlugs = new Set<string>();

let totalTokens = 0;
let matchedTokens = 0;

for (const product of products) {
  const label = isNonEmptyString(product.slug) ? product.slug : "(slug eksik)";

  if (!isNonEmptyString(product.slug)) {
    addError(`products: boş slug tespit edildi (ürün: "${product.name}").`);
  } else if (productSlugs.has(product.slug)) {
    addError(`products: tekrarlanan slug "${product.slug}".`);
  } else {
    productSlugs.add(product.slug);
  }

  const existingBrand = brandBySlug.get(product.brandSlug);
  if (existingBrand !== undefined && existingBrand !== product.brand) {
    addError(
      `products [${label}]: brandSlug "${product.brandSlug}" farklı marka adlarına sahip ("${existingBrand}" vs "${product.brand}").`
    );
  } else {
    brandBySlug.set(product.brandSlug, product.brand);
  }

  const existingCategory = categoryBySlug.get(product.categorySlug);
  if (existingCategory !== undefined && existingCategory !== product.category) {
    addError(
      `products [${label}]: categorySlug "${product.categorySlug}" tutarsız kategori adına sahip ("${existingCategory}" vs "${product.category}").`
    );
  } else {
    categoryBySlug.set(product.categorySlug, product.category);
  }

  const configuredSubcategory = getSubcategoryBySlug(product.categorySlug);
  if (!configuredSubcategory) {
    addError(
      `products [${label}]: categorySlug "${product.categorySlug}" merkezi CATEGORY_GROUPS hiyerarşisinde tanımlı değil.`
    );
  } else if (configuredSubcategory.name !== product.category) {
    addError(
      `products [${label}]: kategori adı "${product.category}" merkezi tanım "${configuredSubcategory.name}" ile eşleşmiyor.`
    );
  }

  if (product.symbols) {
    for (const symbolId of product.symbols) {
      if (!symbolIds.has(symbolId)) {
        addError(
          `products [${label}]: bilinmeyen sembol kimliği "${symbolId}".`
        );
      }
    }
  }

  if (product.sizes !== undefined) {
    if (!Array.isArray(product.sizes) || product.sizes.length === 0) {
      addError(
        `products [${label}]: sizes tanımlıysa boş olmayan bir metin dizisi olmalı.`
      );
    } else {
      for (const sizeValue of product.sizes) {
        if (!isNonEmptyString(sizeValue)) {
          addError(
            `products [${label}]: sizes içinde boş veya geçersiz boyut değeri bulundu.`
          );
        }
      }
    }
  }

  if (product.sourceUrl !== undefined && !isValidHttpUrl(product.sourceUrl)) {
    addError(
      `products [${label}]: sourceUrl geçerli http/https adresi olmalı ("${String(product.sourceUrl)}").`
    );
  }

  if (
    product.sourceLabel !== undefined &&
    !isNonEmptyString(product.sourceLabel)
  ) {
    addError(
      `products [${label}]: sourceLabel tanımlıysa boş olmayan metin olmalı.`
    );
  }

  if (product.verifiedAt !== undefined && !isValidIsoDate(product.verifiedAt)) {
    addError(
      `products [${label}]: verifiedAt geçerli YYYY-MM-DD ISO tarihi olmalı ("${String(product.verifiedAt)}").`
    );
  }

  const parsed = parseInci(product.inci, ingredients);
  totalTokens += parsed.length;
  for (const item of parsed) {
    if (item.matched && item.ingredient) {
      matchedTokens += 1;
      usedIngredientSlugs.add(item.ingredient.slug);
    } else {
      addError(
        `products [${label}]: eşleşmeyen INCI token'ı #${item.position} "${item.raw}".`
      );
    }
  }
}

// 5. clashes kontrolleri
const validActives = new Set<string>(ROUTINE_ACTIVES);
const expectedPairCount =
  (ROUTINE_ACTIVES.length * (ROUTINE_ACTIVES.length - 1)) / 2;
const seenPairs = new Set<string>();

function makePairKey(a: string, b: string): string {
  return [a, b].sort((x, y) => x.localeCompare(y, "tr")).join(" || ");
}

for (const rule of clashes) {
  if (!Array.isArray(rule.pair) || rule.pair.length !== 2) {
    addError(`clashes: geçersiz pair yapısı: ${JSON.stringify(rule.pair)}.`);
    continue;
  }

  const [first, second] = rule.pair;
  if (!validActives.has(first)) {
    addError(`clashes: bilinmeyen aktif madde adı "${first}".`);
  }
  if (!validActives.has(second)) {
    addError(`clashes: bilinmeyen aktif madde adı "${second}".`);
  }
  if (first === second) {
    addError(`clashes: aynı maddenin kendisiyle çifti bulundu ("${first}").`);
  }

  if (validActives.has(first) && validActives.has(second) && first !== second) {
    const key = makePairKey(first, second);
    if (seenPairs.has(key)) {
      addError(`clashes: tekrarlanan çift "${key}".`);
    } else {
      seenPairs.add(key);
    }
  }
}

if (seenPairs.size !== expectedPairCount) {
  addError(
    `clashes: benzersiz çift sayısı ${seenPairs.size}, beklenen ${expectedPairCount}.`
  );
  for (let i = 0; i < ROUTINE_ACTIVES.length; i += 1) {
    for (let j = i + 1; j < ROUTINE_ACTIVES.length; j += 1) {
      const key = makePairKey(ROUTINE_ACTIVES[i], ROUTINE_ACTIVES[j]);
      if (!seenPairs.has(key)) {
        addError(`clashes: eksik çift "${key}".`);
      }
    }
  }
}

// 5b. routine-plans.json kontrolleri
for (const [planKey, plan] of Object.entries(PAIR_DAY_NIGHT_PLANS)) {
  if (
    !isNonEmptyString(plan.strategy) ||
    !isNonEmptyString(plan.morning) ||
    !isNonEmptyString(plan.evening)
  ) {
    addError(`routine-plans.json [${planKey}]: strategy, morning ve evening boş olamaz.`);
  }
}
for (let i = 0; i < ROUTINE_ACTIVES.length; i += 1) {
  for (let j = i + 1; j < ROUTINE_ACTIVES.length; j += 1) {
    const canonical = [
      normalizeInciKey(ROUTINE_ACTIVES[i]),
      normalizeInciKey(ROUTINE_ACTIVES[j]),
    ]
      .sort()
      .join("::");
    if (!PAIR_DAY_NIGHT_PLANS[canonical]) {
      addError(`routine-plans.json: "${canonical}" çifti için sabah/akşam planı eksik.`);
    }
  }
}

// 6. SITE_STATS senkronizasyon kontrolü
if (SITE_STATS.ingredientCount !== ingredients.length) {
  addError(
    `siteStats.ts: ingredientCount (${SITE_STATS.ingredientCount}) inci-db.json sayısıyla (${ingredients.length}) eşleşmiyor.`
  );
}
if (SITE_STATS.productCount !== products.length) {
  addError(
    `siteStats.ts: productCount (${SITE_STATS.productCount}) products.json sayısıyla (${products.length}) eşleşmiyor.`
  );
}
const brandCount = getAllBrands().length;
if (SITE_STATS.brandCount !== brandCount) {
  addError(
    `siteStats.ts: brandCount (${SITE_STATS.brandCount}) benzersiz marka sayısıyla (${brandCount}) eşleşmiyor.`
  );
}

// 7. Bilgi: hiçbir üründe geçmeyen madde sayısı
const unusedIngredients = ingredients.filter(
  (ing) => !usedIngredientSlugs.has(ing.slug)
);

if (errors.length > 0) {
  console.error(`Veri doğrulama HATALI (${errors.length} hata):`);
  for (const error of errors) {
    console.error(`  - ${error}`);
  }
  process.exit(1);
}

console.log(
  `Veri doğrulama başarılı: ${ingredients.length} INCI, ${products.length} ürün, ${matchedTokens}/${totalTokens} eşleşme, ${seenPairs.size}/${expectedPairCount} çift.`
);
console.log(
  `Bilgi: Hiçbir üründe geçmeyen madde sayısı: ${unusedIngredients.length}.`
);
