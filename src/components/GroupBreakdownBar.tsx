interface GroupBreakdownBarProps {
  beneficial: number;
  base: number;
  caution: number;
  ariaLabel: string;
  showPercentages?: boolean;
  barHeightClass?: string;
  legendClassName?: string;
}

/**
 * Faydalı / Baz / Dikkat üç segmentli yatay formül dağılım çubuğu ve lejantı.
 * ReportCard ve CompareClient arasında ortak kullanılır.
 */
export default function GroupBreakdownBar({
  beneficial,
  base,
  caution,
  ariaLabel,
  showPercentages = false,
  barHeightClass = "h-2",
  legendClassName = "mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone",
}: GroupBreakdownBarProps) {
  const safeTotal = Math.max(beneficial + base + caution, 1);

  const beneficialWidth = (beneficial / safeTotal) * 100;
  const baseWidth = (base / safeTotal) * 100;
  const cautionWidth = (caution / safeTotal) * 100;

  const beneficialPct = Math.round(beneficialWidth);
  const basePct = Math.round(baseWidth);
  const cautionPct = Math.round(cautionWidth);

  return (
    <div>
      <div
        role="img"
        aria-label={ariaLabel}
        className={`flex ${barHeightClass} w-full gap-0.5 overflow-hidden rounded-full bg-linen`}
      >
        {beneficial > 0 && (
          <div
            className="h-full bg-safe transition-[width] duration-300 ease-out"
            style={{ width: `${beneficialWidth}%` }}
          />
        )}
        {base > 0 && (
          <div
            className="h-full bg-stone/45 transition-[width] duration-300 ease-out"
            style={{ width: `${baseWidth}%` }}
          />
        )}
        {caution > 0 && (
          <div
            className="h-full bg-caution transition-[width] duration-300 ease-out"
            style={{ width: `${cautionWidth}%` }}
          />
        )}
      </div>

      <div className={legendClassName}>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-safe"
          />
          <span className="text-stone">Faydalı</span>
          <strong className="font-mono font-medium tabular-nums text-ink">
            {showPercentages ? `${beneficial} (%${beneficialPct})` : beneficial}
          </strong>
        </span>

        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-stone/45"
          />
          <span className="text-stone">Baz</span>
          <strong className="font-mono font-medium tabular-nums text-ink">
            {showPercentages ? `${base} (%${basePct})` : base}
          </strong>
        </span>

        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-caution"
          />
          <span className="text-stone">Dikkat</span>
          <strong
            className={`font-mono font-medium tabular-nums ${
              caution > 0 ? "text-caution" : "text-ink"
            }`}
          >
            {showPercentages ? `${caution} (%${cautionPct})` : caution}
          </strong>
        </span>
      </div>
    </div>
  );
}
