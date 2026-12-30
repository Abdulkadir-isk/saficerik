import { describe, expect, it } from "vitest";
import { THEME_COLORS } from "@/lib/theme";

function parseHex(hex: string): [number, number, number] {
  const normalized = hex.trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    throw new Error(`Invalid 6-digit hex color: ${hex}`);
  }
  return [
    parseInt(normalized.slice(0, 2), 16),
    parseInt(normalized.slice(2, 4), 16),
    parseInt(normalized.slice(4, 6), 16),
  ];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHex(hex).map((channel) => {
    const srgb = channel / 255;
    return srgb <= 0.04045
      ? srgb / 12.92
      : Math.pow((srgb + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fgHex: string, bgHex: string): number {
  const l1 = relativeLuminance(fgHex);
  const l2 = relativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

describe("THEME_COLORS WCAG contrast verification", () => {
  const textPairs: Array<[string, string, string]> = [
    ["ink / canvas", THEME_COLORS.ink, THEME_COLORS.canvas],
    ["stone / canvas", THEME_COLORS.stone, THEME_COLORS.canvas],
    ["stone / linen", THEME_COLORS.stone, THEME_COLORS.linen],
    ["stone / surface (chip)", THEME_COLORS.stone, THEME_COLORS.surface],
    ["brand / surface", THEME_COLORS.brand.DEFAULT, THEME_COLORS.surface],
    ["brand / canvas", THEME_COLORS.brand.DEFAULT, THEME_COLORS.canvas],
    [
      "brand / brand-wash",
      THEME_COLORS.brand.DEFAULT,
      THEME_COLORS.brand.wash,
    ],
    [
      "surface / brand (button)",
      THEME_COLORS.surface,
      THEME_COLORS.brand.DEFAULT,
    ],
    [
      "terracotta-ink / surface",
      THEME_COLORS.terracotta.ink,
      THEME_COLORS.surface,
    ],
    [
      "terracotta-ink / terracotta-wash",
      THEME_COLORS.terracotta.ink,
      THEME_COLORS.terracotta.wash,
    ],
    [
      "terracotta-ink / canvas",
      THEME_COLORS.terracotta.ink,
      THEME_COLORS.canvas,
    ],
    [
      "terracotta-ink / linen",
      THEME_COLORS.terracotta.ink,
      THEME_COLORS.linen,
    ],
    ["safe / safe-wash", THEME_COLORS.safe.DEFAULT, THEME_COLORS.safe.wash],
    [
      "caution / caution-wash",
      THEME_COLORS.caution.DEFAULT,
      THEME_COLORS.caution.wash,
    ],
    ["risk / risk-wash", THEME_COLORS.risk.DEFAULT, THEME_COLORS.risk.wash],
  ];

  it.each(textPairs)(
    "meets WCAG AA normal-text contrast (>= 4.5:1) for %s",
    (_label, fg, bg) => {
      const ratio = contrastRatio(fg, bg);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    }
  );

  const uiBoundaryPairs: Array<[string, string, string]> = [
    ["field / surface", THEME_COLORS.field, THEME_COLORS.surface],
    ["field / canvas", THEME_COLORS.field, THEME_COLORS.canvas],
    ["field / linen", THEME_COLORS.field, THEME_COLORS.linen],
  ];

  it.each(uiBoundaryPairs)(
    "meets WCAG 1.4.11 non-text UI boundary contrast (>= 3.0:1) for %s",
    (_label, boundary, bg) => {
      const ratio = contrastRatio(boundary, bg);
      expect(ratio).toBeGreaterThanOrEqual(3.0);
    }
  );

  it("keeps semantic status triad unchanged and never defines a duplicate teal token", () => {
    expect(THEME_COLORS.safe).toEqual({
      DEFAULT: "#1E6B4B",
      wash: "#E7F4EE",
    });
    expect(THEME_COLORS.caution).toEqual({
      DEFAULT: "#9A5B13",
      wash: "#FEF3E2",
    });
    expect(THEME_COLORS.risk).toEqual({
      DEFAULT: "#B42318",
      wash: "#FDECEB",
    });

    expect("teal" in THEME_COLORS).toBe(false);
    expect("botanical" in THEME_COLORS).toBe(false);
  });
});
