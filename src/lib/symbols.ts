import symbolsRaw from "@/data/symbols.json";
import type { PackagingSymbol } from "./types";

const symbolsData = symbolsRaw as PackagingSymbol[];

/**
 * Yalnızca hafif ambalaj sembolleri verisini okur (`@/lib/data` bağımlılığı yoktur).
 */
export function getAllSymbols(): PackagingSymbol[] {
  return symbolsData;
}

/**
 * Tek bir ambalaj işaretini ID değerine göre döndürür.
 */
export function getSymbolById(id: string): PackagingSymbol | undefined {
  const target = id.trim().toLowerCase();
  return symbolsData.find((item) => item.id.toLowerCase() === target);
}
