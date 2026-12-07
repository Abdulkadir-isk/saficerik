import type { PackagingSymbolId } from "@/lib/types";

interface SymbolIconProps {
  id: PackagingSymbolId | string;
  className?: string;
}

/**
 * Dışarıdan görsel çekmeden çizilen keskin, minimalist kozmetik ambalaj SVG ikonları.
 */
export default function SymbolIcon({
  id,
  className = "h-5 w-5",
}: SymbolIconProps) {
  const normalized = id.trim().toLowerCase();

  const paoMatch = normalized.match(/^pao-(\d+m)$/i);
  if (paoMatch) {
    const label = paoMatch[1].toUpperCase();
    const fontSize = label.length <= 2 ? "7.8" : "6.8";

    return (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        {/* Açık Kapak (Eğimli) */}
        <path
          d="M7.5 11.2L23.5 5.4L24.6 8.2L8.5 14"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Kavanoz Gövdesi */}
        <path
          d="M6.5 14.5H25.5V24.5C25.5 26.1569 24.1569 27.5 22.5 27.5H9.5C7.84315 27.5 6.5 26.1569 6.5 24.5V14.5Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Kavanoz Ağız Çizgisi */}
        <path
          d="M8.5 17H23.5"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.55"
        />
        {/* 6M / 12M Metni */}
        <text
          x="16"
          y="24.2"
          textAnchor="middle"
          fill="currentColor"
          fontSize={fontSize}
          fontWeight="700"
          fontFamily="var(--font-jetbrains-mono), monospace"
        >
          {label}
        </text>
      </svg>
    );
  }

  if (normalized === "hourglass") {
    return (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <path
          d="M8 4.5H24M8 27.5H24"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M10 4.5V8.5C10 12.2 16 14.2 16 16C16 17.8 10 19.8 10 23.5V27.5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M22 4.5V8.5C22 12.2 16 14.2 16 16C16 17.8 22 19.8 22 23.5V27.5"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Alt Haznedeki Kum Birikintisi */}
        <path
          d="M12.2 25H19.8L16 21.8L12.2 25Z"
          fill="currentColor"
          opacity="0.75"
        />
        <circle cx="16" cy="18.8" r="1" fill="currentColor" />
      </svg>
    );
  }

  if (normalized === "booklet") {
    return (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        {/* Açık Kitapçık Yaprakları */}
        <path
          d="M4.5 7.5C8 7.5 11 8.4 13 10V24.5C11 23 8 22.2 4.5 22.2V7.5Z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
        <path
          d="M21.5 7.5C18 7.5 15 8.4 13 10V24.5C14.5 23.4 16.6 22.7 19 22.4"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Kitapçığı İşaret Eden El / Parmak Sembolü */}
        <path
          d="M27.5 18.5H20.5M20.5 18.5L23.2 15.8M20.5 18.5L23.2 21.2"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (normalized === "e-mark") {
    return (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        {/* AB Nominal Dolum "℮" İşareti */}
        <path
          d="M24.2 20.6C22.6 23.6 19.6 25.5 16 25.5C10.75 25.5 6.5 21.25 6.5 16C6.5 10.75 10.75 6.5 16 6.5C21.1 6.5 25.2 10.4 25.5 15.5H7.2"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (normalized === "cruelty-free") {
    return (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        {/* Minimalist Tavşan Kulakları ve Yüz Çizgisi */}
        <path
          d="M12 14.2V6.8C12 5.25 13.25 4 14.8 4C16.1 4 17.1 5 17.1 6.4V13"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M17.2 12.8L19.6 6.8C20.2 5.4 21.8 4.8 23.1 5.4C24.3 6 24.8 7.5 24.2 8.9L21.2 15.2"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M21.5 15.2C23.1 16.5 24 18.4 24 20.5C24 24.4 20.4 27.5 16 27.5C11.6 27.5 8 24.4 8 20.5C8 17.4 10.1 14.8 13.1 13.9"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Göz ve Küçük Kalp Burun */}
        <circle cx="13.5" cy="19.5" r="1.1" fill="currentColor" />
        <circle cx="18.5" cy="19.5" r="1.1" fill="currentColor" />
        <path
          d="M14.6 22.8L16 24.1L17.4 22.8"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (normalized === "vegan") {
    return (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        {/* Yapraklı V Sembolü */}
        <path
          d="M7.5 9.5L14.2 25.5L19.8 12.5"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M19.8 12.5C19.8 7.6 23.4 5.5 27.2 5.8C27.2 10.2 24.6 13.5 19.8 12.5Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (normalized === "uva-circle") {
    return (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <circle
          cx="16"
          cy="16"
          r="12"
          stroke="currentColor"
          strokeWidth="1.9"
        />
        <text
          x="16"
          y="18.8"
          textAnchor="middle"
          fill="currentColor"
          fontSize="8.1"
          fontWeight="700"
          letterSpacing="0.3"
          fontFamily="var(--font-plus-jakarta), sans-serif"
        >
          UVA
        </text>
      </svg>
    );
  }

  // Varsayılan / "recycle" (Möbius Geri Dönüşüm Üçgeni)
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Üst Ok */}
      <path
        d="M11.5 11.5L15.2 5.4C15.6 4.7 16.4 4.7 16.8 5.4L20.2 11"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.3 10.8L20.4 11.3L20.9 8.2"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Sağ Alt Ok */}
      <path
        d="M22.8 15.2L26.3 21.2C26.7 21.9 26.3 22.8 25.5 22.8H19"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21.2 20.5L18.8 22.8L21.2 25.1"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Sol Alt Ok */}
      <path
        d="M13.5 22.8H6.5C5.7 22.8 5.3 21.9 5.7 21.2L9.2 15.2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M6.8 16.8L9.4 14.9L10.9 17.7"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
