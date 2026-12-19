/**
 * Gelecekteki iş ortaklığı (affiliate) bağlantıları için şeffaflık bildirimi.
 * Şu an hiçbir sayfada render edilmez; link eklendiğinde kullanılmak üzere hazırdır.
 */
export default function AffiliateDisclosure() {
  return (
    <p className="text-xs leading-relaxed text-stone">
      İş ortaklığı bağlantısı: satın alımlardan komisyon kazanabiliriz.
    </p>
  );
}
