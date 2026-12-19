interface JsonLdProps {
  data: Record<string, unknown> | Array<Record<string, unknown>>;
}

/**
 * Arama motorları için JSON-LD yapılandırılmış veriyi `<` karakterlerini
 * kaçışlayarak güvenli biçimde `<script type="application/ld+json">` içine gömer.
 */
export default function JsonLd({ data }: JsonLdProps) {
  const safeJson = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson }}
    />
  );
}
