import {
  Check,
  CircleDot,
  Droplets,
  FlaskConical,
  Flower2,
  Layers,
} from "lucide-react";
import type {
  FormulaFlagBadge,
  FormulaFlagId,
  FormulaFlagTone,
  FormulaFlags,
} from "@/lib/formulaFlags";

interface FormulaFlagBadgesProps {
  flags: FormulaFlags;
  className?: string;
}

const TONE_CLASSES: Record<FormulaFlagTone, string> = {
  positive: "bg-safe-wash text-safe",
  caution: "bg-caution-wash text-caution",
  neutral: "bg-linen text-ink",
};

function renderFlagIcon(id: FormulaFlagId) {
  const iconClass = "h-3 w-3 shrink-0";
  switch (id) {
    case "fragrance-free":
      return <Check aria-hidden="true" className={iconClass} />;
    case "has-fragrance":
      return <Flower2 aria-hidden="true" className={iconClass} />;
    case "drying-alcohol":
      return <Droplets aria-hidden="true" className={iconClass} />;
    case "silicone":
      return <Layers aria-hidden="true" className={iconClass} />;
    case "sulfate":
      return <FlaskConical aria-hidden="true" className={iconClass} />;
    case "comedogenic":
      return <CircleDot aria-hidden="true" className={iconClass} />;
  }
}

/**
 * Analizden türetilmiş formül bulgularını yalın, nötr olgu dili ve ikon + metin
 * rozetleriyle sunar. Korku/uyarı çağrışımı yapan ünlem veya üçgen simgeler kullanılmaz.
 */
export default function FormulaFlagBadges({
  flags,
  className = "",
}: FormulaFlagBadgesProps) {
  if (flags.badges.length === 0) {
    return null;
  }

  return (
    <ul
      aria-label="Formül bulguları"
      data-testid="formula-flag-badges"
      className={`flex flex-wrap gap-1.5 ${className}`}
    >
      {flags.badges.map((badge: FormulaFlagBadge) => (
        <li
          key={badge.id}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium leading-snug ${TONE_CLASSES[badge.tone]}`}
        >
          {renderFlagIcon(badge.id)}
          <span>{badge.label}</span>
        </li>
      ))}
    </ul>
  );
}
