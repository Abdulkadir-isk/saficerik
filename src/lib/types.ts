export type RiskLevel = "low" | "med" | "high";

type ComedogenicRating = 0 | 1 | 2 | 3 | 4 | 5;

export type SkinProfile = "oily" | "dry_sensitive" | "combo" | "pregnant";

export type ClashStatus = "danger" | "warn" | "safe";

export type MatchedField = "inci" | "alias" | "trName" | null;

/**
 * Madde rol grubu:
 * - beneficial: Faydalı (aktif, onarıcı, nemlendirici, yatıştırıcı, antioksidan, UV filtresi)
 * - base: Temel (çözücü, kıvam artırıcı, emülgatör, nazik temizleyici, pH düzenleyici vb.)
 * - caution: Dikkat (orta/yüksek riskli veya seçili cilt profiliyle uyumsuz bileşenler)
 */
export type IngredientGroup = "beneficial" | "base" | "caution";

export interface IngredientSource {
  title: string;
  url?: string;
  accessedAt?: string;
}

export interface Ingredient {
  slug: string;
  inci: string;
  aliases: string[];
  trName: string;
  category: string;
  role: string;
  risk: RiskLevel;
  comedogenic: ComedogenicRating;
  pregnancySafe: boolean;
  fragrance: boolean;
  dryingAlcohol: boolean;
  note: string;
  sources?: IngredientSource[];
  lastReviewed?: string;
}

export type PackagingSymbolId =
  | "pao-6m"
  | "pao-12m"
  | "hourglass"
  | "booklet"
  | "e-mark"
  | "cruelty-free"
  | "vegan"
  | "uva-circle"
  | "recycle";

export interface PackagingSymbol {
  id: PackagingSymbolId;
  slug: string;
  title: string;
  shortLabel: string;
  meaning: string;
  whatToDo: string;
  category: string;
}

export interface Product {
  id: string;
  slug: string;
  brand: string;
  brandSlug: string;
  category: string;
  categorySlug: string;
  name: string;
  badge: string;
  inci: string;
  symbols?: PackagingSymbolId[];
  sizes?: string[];
  sourceUrl?: string;
  sourceLabel?: string;
  verifiedAt?: string;
}

export interface ClashRule {
  pair: [string, string];
  status: ClashStatus;
  title: string;
  description: string;
  tip: string;
}

export interface ParsedIngredientItem {
  /** Etiketten ayrıştırılan ham metin parçası */
  raw: string;
  /** Temizlenmiş ve normalize edilmiş arama anahtarı */
  cleaned: string;
  /** İçerik listesindeki sıra numarası (1 tabanlı) */
  position: number;
  /** İlk 5 sırada yer alan ANA bileşen mi? */
  isCore: boolean;
  /** Veritabanında eşleşme bulundu mu? */
  matched: boolean;
  /** Hangi alan üzerinden eşleştiği */
  matchedBy: MatchedField;
  /** Eşleşen INCI kaydı (bulunamadıysa null) */
  ingredient: Ingredient | null;
}

export type BlacklistMatcher = "fragrance" | "dryingAlcohol" | "sulfate";

export interface BlacklistEntry {
  id: string;
  label: string;
  slug?: string;
  terms: string[];
  matcher?: BlacklistMatcher;
}

export type PaoMonths = 3 | 6 | 12 | 18 | 24;

export interface ShelfProductEntry {
  id: string;
  name: string;
  brand?: string;
  category: string;
  productSlug?: string;
  size?: string;
  openedAt: string;
  paoMonths: PaoMonths;
  createdAt: number;
}

export interface UserPreferences {
  profile: SkinProfile;
  fragranceFree: boolean;
}

export interface ScoreOptions {
  profile: SkinProfile;
  fragranceFree?: boolean;
  blacklist?: BlacklistEntry[];
}

export interface ScoreWarning {
  severity: "high" | "med";
  title: string;
  description: string;
  ingredientSlug?: string;
  ingredientName?: string;
  isCore?: boolean;
  isBlacklist?: boolean;
}

export interface ScoredIngredientItem extends ParsedIngredientItem {
  /** Faydalı / Temel / Dikkat sınıflandırması */
  group: IngredientGroup;
  /** Seçilen cilt profiline göre hesaplanan etkin risk düzeyi */
  effectiveRisk: RiskLevel;
  /** Bu bileşene özel profil uyarıları */
  reasons: string[];
  /** Kullanıcının kişisel kara listesinde yer alıyor mu? */
  blacklisted?: boolean;
  /** Eşleşen kara liste etiket adı */
  blacklistLabel?: string;
}

interface ScoreCounts {
  total: number;
  matched: number;
  unmatched: number;
  core: number;
  coreMatched: number;
  coreUnmatched: number;
  /** Faydalı bileşen sayısı */
  beneficial: number;
  /** Temel / yardımcı bileşen sayısı */
  base: number;
  /** Dikkat gerektiren bileşen sayısı */
  caution: number;
}

export type UnreliabilityReason =
  | "empty"
  | "low_match_ratio"
  | "unmatched_core"
  | "both";

export interface UnmatchedIngredientInfo {
  raw: string;
  position: number;
  isCore: boolean;
}

export interface ScoreResult {
  /** 0–100 arası cilt uyum skoru */
  score: number;
  /** Sayısal skor güvenilir mi? (Eşleşme >= %50 ve ilk 5 ANA maddenin tamamı eşleşmiş olmalı) */
  isReliable: boolean;
  /** Güvenilir skor üretilemediyse nedeni */
  unreliabilityReason?: UnreliabilityReason;
  /** Sözlükte eşleşmeyen maddelerin sıralı listesi */
  unmatchedIngredients: UnmatchedIngredientInfo[];
  /** Skorun kullanıcı dostu Türkçe özeti */
  verdict: string;
  /** Skor güvenilir ve < 75 ise temiz alternatif önerisi gösterilmeli mi? */
  suggestAlternatives: boolean;
  profile: SkinProfile;
  fragranceFree: boolean;
  counts: ScoreCounts;
  warnings: ScoreWarning[];
  items: ScoredIngredientItem[];
}

export interface CleanAlternativesOptions {
  categorySlug?: string;
  excludeSlug?: string;
  profile?: SkinProfile;
  blacklist?: BlacklistEntry[];
  limit?: number;
}

export interface BrandSummary {
  name: string;
  slug: string;
  count: number;
}

export interface CategorySummary {
  name: string;
  slug: string;
  count: number;
}

export const SKIN_PROFILE_LABELS: Record<SkinProfile, string> = {
  oily: "Yağlı / Akneli",
  dry_sensitive: "Kuru / Hassas",
  combo: "Karma Cilt",
  pregnant: "Hamilelik / Emzirme",
};

export const ROUTINE_ACTIVES = [
  "Retinol",
  "AHA",
  "BHA",
  "Saf C Vitamini",
  "Niacinamide",
  "Hyaluronik Asit",
  "Benzoil Peroksit",
  "Peptitler",
] as const;

export type RoutineActiveName = (typeof ROUTINE_ACTIVES)[number];

export interface RoutineProductOption {
  slug: string;
  brand: string;
  name: string;
  category: string;
  actives: RoutineActiveName[];
}
