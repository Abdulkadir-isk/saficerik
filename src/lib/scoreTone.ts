export interface ScoreToneClasses {
  text: string;
  dot: string;
  pill: string;
}

/**
 * 0–100 cilt uyum skoru için anlamsal renk sınıflarını (safe / caution / risk / güvenilmez)
 * tek noktadan döndürür.
 */
export function getScoreTone(
  score: number,
  isReliable = true
): ScoreToneClasses {
  if (!isReliable) {
    return {
      text: "text-stone",
      dot: "bg-stone",
      pill: "bg-linen text-stone",
    };
  }
  if (score >= 75) {
    return {
      text: "text-safe",
      dot: "bg-safe",
      pill: "bg-safe-wash text-safe",
    };
  }
  if (score >= 55) {
    return {
      text: "text-caution",
      dot: "bg-caution",
      pill: "bg-caution-wash text-caution",
    };
  }
  return {
    text: "text-risk",
    dot: "bg-risk",
    pill: "bg-risk-wash text-risk",
  };
}
