import type { PaoMonths, ShelfProductEntry } from "@/lib/types";

export const PAO_OPTIONS: PaoMonths[] = [3, 6, 12, 18, 24];

export const SHELF_CATEGORIES = [
  "Nemlendirici",
  "Serum",
  "Güneş Kremi",
  "Yüz Temizleme",
  "Tonik",
  "Göz Bakımı",
  "Makyaj",
  "Şampuan & Hijyen",
];

export function toLocalDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function addMonths(baseDate: Date, months: number): Date {
  const next = new Date(baseDate.getTime());
  next.setMonth(next.getMonth() + months);
  return next;
}

export function shiftDaysFromToday(daysOffset: number): string {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + daysOffset);
  return toLocalDateInputValue(d);
}

export type ShelfStatus = "fresh" | "warning" | "critical" | "expired";

export interface ComputedShelfStatus {
  status: ShelfStatus;
  daysRemaining: number;
  remainingPercent: number;
  countdownLabel: string;
  expiryFormatted: string;
}

export function computeShelfStatus(entry: ShelfProductEntry): ComputedShelfStatus {
  const safePao = Math.max(1, Number(entry.paoMonths) || 12);
  const opened = new Date(`${entry.openedAt}T12:00:00`);
  const safeOpened = Number.isNaN(opened.getTime()) ? new Date() : opened;
  const expiry = addMonths(safeOpened, safePao);

  const now = new Date();
  now.setHours(12, 0, 0, 0);

  const msPerDay = 1000 * 60 * 60 * 24;
  const rawTotalDays = Math.round(
    (expiry.getTime() - safeOpened.getTime()) / msPerDay
  );
  const totalDays =
    Number.isFinite(rawTotalDays) && rawTotalDays > 0 ? rawTotalDays : 30;
  const rawRemaining = Math.round(
    (expiry.getTime() - now.getTime()) / msPerDay
  );
  const daysRemaining = Number.isFinite(rawRemaining) ? rawRemaining : 0;

  const rawRemainingPct =
    daysRemaining <= 0 ? 0 : (daysRemaining / totalDays) * 100;
  const remainingPercent =
    daysRemaining <= 0
      ? 0
      : Math.max(1, Math.min(100, Math.round(rawRemainingPct)));

  let status: ShelfStatus = "fresh";
  if (daysRemaining < 0) {
    status = "expired";
  } else if (daysRemaining === 0 || rawRemainingPct < 15) {
    status = "critical";
  } else if (rawRemainingPct <= 40) {
    status = "warning";
  }

  let countdownLabel = "";
  if (daysRemaining < 0) {
    countdownLabel = `Süresi ${Math.abs(daysRemaining)} gün önce doldu`;
  } else if (daysRemaining === 0) {
    countdownLabel = "Kullanım süresi bugün doluyor";
  } else if (daysRemaining < 30) {
    countdownLabel = `${daysRemaining} gün kaldı`;
  } else {
    const months = Math.floor(daysRemaining / 30);
    const remDays = daysRemaining % 30;
    countdownLabel =
      remDays > 0
        ? `${months} ay ${remDays} gün kaldı (${daysRemaining} gün)`
        : `${months} ay kaldı (${daysRemaining} gün)`;
  }

  const expiryFormatted = expiry.toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return {
    status,
    daysRemaining,
    remainingPercent,
    countdownLabel,
    expiryFormatted,
  };
}

export function getStatusUiMeta(status: ShelfStatus, daysRemaining: number) {
  if (status === "expired") {
    return {
      badgeLabel: "Süresi Doldu",
      pillClass: "bg-risk-wash text-risk",
      dotClass: "bg-risk",
      trackClass: "bg-risk-wash ring-1 ring-inset ring-risk/20",
      barClass: "bg-risk",
      countdownClass: "text-risk",
    };
  }
  if (status === "critical") {
    return {
      badgeLabel: daysRemaining === 0 ? "Bugün Doluyor" : "Kritik",
      pillClass: "bg-risk-wash text-risk",
      dotClass: "bg-risk",
      trackClass: "bg-risk-wash",
      barClass: "bg-risk",
      countdownClass: "text-risk",
    };
  }
  if (status === "warning") {
    return {
      badgeLabel: "Yaklaşıyor",
      pillClass: "bg-caution-wash text-caution",
      dotClass: "bg-caution",
      trackClass: "bg-linen",
      barClass: "bg-caution",
      countdownClass: "text-caution",
    };
  }
  return {
    badgeLabel: "Güvenli",
    pillClass: "bg-safe-wash text-safe",
    dotClass: "bg-safe",
    trackClass: "bg-linen",
    barClass: "bg-safe",
    countdownClass: "text-safe",
  };
}
