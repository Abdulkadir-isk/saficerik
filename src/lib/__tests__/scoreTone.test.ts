import { describe, expect, it } from "vitest";
import { getScoreTone } from "@/lib/scoreTone";

describe("getScoreTone", () => {
  it("returns neutral stone classes when score is unreliable", () => {
    expect(getScoreTone(95, false)).toEqual({
      text: "text-stone",
      dot: "bg-stone",
      pill: "bg-linen text-stone",
    });
  });

  it("returns exact safe, caution, and risk Tailwind classes for thresholds 75 and 55", () => {
    expect(getScoreTone(75)).toEqual({
      text: "text-safe",
      dot: "bg-safe",
      pill: "bg-safe-wash text-safe",
    });
    expect(getScoreTone(74)).toEqual({
      text: "text-caution",
      dot: "bg-caution",
      pill: "bg-caution-wash text-caution",
    });
    expect(getScoreTone(55)).toEqual({
      text: "text-caution",
      dot: "bg-caution",
      pill: "bg-caution-wash text-caution",
    });
    expect(getScoreTone(54)).toEqual({
      text: "text-risk",
      dot: "bg-risk",
      pill: "bg-risk-wash text-risk",
    });
  });
});
