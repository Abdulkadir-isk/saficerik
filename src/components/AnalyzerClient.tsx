"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Camera,
  FileText,
  Search,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import AnalyzerLanding from "@/components/analyzer/AnalyzerLanding";
import AnalyzerStudio from "@/components/analyzer/AnalyzerStudio";
import InciPastePanel from "@/components/analyzer/InciPastePanel";
import ProductSearch from "@/components/analyzer/ProductSearch";
import OcrTabPanel from "@/components/OcrTabPanel";
import ProfileBar from "@/components/ProfileBar";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { useAnalyzer, type HeroInputTab } from "@/hooks/useAnalyzer";
import { CTA } from "@/lib/cta";
import { handleRovingKeyDown, handleTabPanelEscape } from "@/lib/roving";

const HERO_INPUT_TABS: {
  key: HeroInputTab;
  label: string;
  icon: typeof Search;
}[] = [
  { key: "search", label: "Ürün Ara", icon: Search },
  { key: "ocr", label: "Fotoğraftan Oku", icon: Camera },
  { key: "paste", label: "INCI Yapıştır", icon: FileText },
];

interface AnalyzerUrlState {
  product: string | null;
  tab: string | null;
}

function AnalyzerSearchParamsSync({
  onSync,
}: {
  onSync: (params: AnalyzerUrlState) => void;
}) {
  const searchParams = useSearchParams();
  const product = searchParams.get("product");
  const tab = searchParams.get("tab");

  useEffect(() => {
    onSync({ product, tab });
  }, [product, tab, onSync]);

  return null;
}

export default function AnalyzerClient() {
  const [urlParams, setUrlParams] = useState<AnalyzerUrlState>({
    product: null,
    tab: null,
  });

  const handleSyncUrlParams = useCallback((next: AnalyzerUrlState) => {
    setUrlParams((prev) =>
      prev.product === next.product && prev.tab === next.tab ? prev : next
    );
  }, []);

  const state = useAnalyzer({
    productParam: urlParams.product,
    tabParam: urlParams.tab,
  });

  const handleSelectInputTab = (tab: HeroInputTab) => {
    state.setActiveInputTab(tab);
    if (tab === "paste" && !state.pasteOpen) {
      state.handleTogglePasteOpen();
    }
  };

  const activeTabId = `hero-tab-${state.activeInputTab}`;
  const activePanelId = `hero-panel-${state.activeInputTab}`;

  const renderAnalyzerCard = (compact: boolean) => (
    <Card id="hero-analyzer-card" className="scroll-mt-24 p-2">
      <div className="space-y-3.5 p-2 sm:p-3">
        {/* Tek Arama Kutusu: Üstte 3 Sekmeli WAI-ARIA Pill Tablist */}
        <div
          role="tablist"
          aria-label="Analiz giriş yöntemi"
          onKeyDown={(e) =>
            handleRovingKeyDown(e, '[role="tab"]', true, "horizontal")
          }
          className="flex flex-wrap items-center gap-1 border-b border-hairline/80 pb-2.5"
        >
          {HERO_INPUT_TABS.map((tab) => {
            const Icon = tab.icon;
            const isSelected = state.activeInputTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                id={`hero-tab-${tab.key}`}
                aria-selected={isSelected}
                aria-controls={`hero-panel-${tab.key}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => handleSelectInputTab(tab.key)}
                className={`relative inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-colors after:absolute after:-inset-y-[4px] after:inset-x-0 after:content-[''] ${
                  isSelected
                    ? "bg-brand-wash text-brand"
                    : "text-stone hover:text-ink"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Mobil raf-başı tek dokunuş kamera kısayolu (OCR sekmesi dışındayken ikincil çip; primary=1 korunur) */}
        {state.activeInputTab !== "ocr" && (
          <div
            data-testid="mobile-ocr-shortcut"
            className="flex items-center justify-between gap-2 rounded-xl bg-linen/70 px-3 py-2 md:hidden"
          >
            <span className="text-xs font-medium text-stone">
              Raf başında mısın?
            </span>
            <Button
              variant="chip"
              size="sm"
              disabled={state.ocrRunning}
              onClick={() => {
                handleSelectInputTab("ocr");
                state.cameraInputRef.current?.click();
              }}
              iconLeft={
                <Camera className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              }
            >
              {CTA.scan}
            </Button>
          </div>
        )}

        {/* Aktif Sekme Paneli (Escape -> odağı aktif sekme tetikleyicisine geri verir) */}
        <div
          id={activePanelId}
          role="tabpanel"
          aria-labelledby={activeTabId}
          onKeyDown={(e) => handleTabPanelEscape(e, activeTabId)}
        >
          {state.activeInputTab === "search" && (
            <ProductSearch
              productQuery={state.productQuery}
              onProductQueryChange={state.setProductQuery}
              searchError={state.searchError}
              onClearSearchError={() => state.setSearchError(null)}
              ocrRunning={state.ocrRunning}
              liveSearchMatches={state.liveSearchMatches}
              quickSearchProducts={state.quickSearchProducts}
              hasResult={state.hasResult}
              activeSource={state.activeSource}
              searchInputRef={state.searchInputRef}
              cameraInputRef={state.cameraInputRef}
              galleryInputRef={state.galleryInputRef}
              onSearchSubmit={state.handleSearchSubmit}
              onLoadProduct={state.handleLoadProduct}
              onOpenPastePanel={state.handleOpenPastePanel}
            />
          )}

          {state.activeInputTab === "ocr" && (
            <OcrTabPanel
              ocrRunning={state.ocrRunning}
              ocrProgress={state.ocrProgress}
              ocrStatusText={state.ocrStatusText}
              ocrError={state.ocrError}
              cameraInputRef={state.cameraInputRef}
              galleryInputRef={state.galleryInputRef}
              compact={compact}
            />
          )}

          {state.activeInputTab === "paste" && (
            <InciPastePanel
              compact={compact}
              pendingOcrFileName={state.pendingOcrFileName}
              inciInput={state.inciInput}
              onTextareaChange={state.handleTextareaChange}
              inputError={state.inputError}
              hasUnsavedEdit={state.hasUnsavedEdit}
              hasResult={state.hasResult}
              activeSource={state.activeSource}
              ocrRunning={state.ocrRunning}
              pasteSectionRef={state.pasteSectionRef}
              textareaRef={state.textareaRef}
              onAnalyzeSubmit={state.handleAnalyzeSubmit}
              onClearText={state.handleClearText}
              onSelectPastePreset={state.handleSelectPastePreset}
            />
          )}
        </div>

        {/* Cilt Profili & Parfümsüz Tercihi (Tek Satır, Hydration-Güvenli) */}
        <ProfileBar variant="inline" />

        {/* Kara Liste Durum Çipi (Yönetim tekil olarak /rafim'de) */}
        <div
          data-testid="hero-blacklist-chip"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-linen/70 px-3.5 py-2 text-xs"
        >
          <div className="flex items-center gap-2 text-stone">
            <ShieldAlert
              aria-hidden="true"
              className="h-3.5 w-3.5 shrink-0 text-terracotta-ink"
            />
            <span>
              Kara liste:{" "}
              <strong className="font-mono font-semibold tabular-nums text-ink">
                {state.blacklistReady
                  ? `${state.blacklist.length} madde`
                  : "—"}
              </strong>
            </span>
          </div>

          <Link
            href="/rafim"
            aria-label="Kişisel kara listeyi Ürün Rafım sayfasında düzenle"
            className="group inline-flex min-h-[44px] items-center gap-1 font-semibold text-brand underline-offset-4 transition-colors hover:text-brand-deep hover:underline lg:min-h-0"
          >
            <span>{CTA.edit}</span>
            <ArrowRight
              aria-hidden="true"
              className="h-3 w-3 transition-transform duration-150 group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        {/* Güven Satırı */}
        <p
          data-testid="hero-trust-line"
          className="flex items-center gap-2 border-t border-hairline pt-3 text-xs font-medium text-stone"
        >
          <ShieldCheck
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-brand"
          />
          <span>Üyeliksiz · Reklamsız · Fotoğrafın cihazından çıkmaz</span>
        </p>
      </div>
    </Card>
  );

  return (
    <div ref={state.pageTopRef} className="scroll-mt-20">
      <Suspense fallback={null}>
        <AnalyzerSearchParamsSync onSync={handleSyncUrlParams} />
      </Suspense>

      {/* Tekil gizli OCR dosya girişleri (Kamera capture + Galeri) */}
      <input
        ref={state.cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={state.handlePhotoSelect}
        className="hidden"
        aria-label="Kameradan etiket fotoğrafı çek"
      />
      <input
        ref={state.galleryInputRef}
        type="file"
        accept="image/*"
        onChange={state.handlePhotoSelect}
        className="hidden"
        aria-label="Galeriden etiket fotoğrafı seç"
      />

      {!state.hasResult || !state.analysisResult ? (
        <AnalyzerLanding
          notFoundSlug={state.notFoundSlug}
          inciInfoOpen={state.inciInfoOpen}
          onToggleInciInfo={() => state.setInciInfoOpen((prev) => !prev)}
          analyzerCard={renderAnalyzerCard(false)}
          popularIngredients={state.popularIngredients}
          popularProducts={state.popularProducts}
          onLoadProduct={state.handleLoadProduct}
        />
      ) : (
        <AnalyzerStudio
          activeSource={state.activeSource}
          analyzedInci={state.analyzedInci}
          analysisResult={state.analysisResult}
          optionalIngredients={state.parsedAnalysis?.optionalIngredients}
          profile={state.profile}
          blacklist={state.blacklist}
          mobileEditorOpen={state.mobileEditorOpen}
          reportAnchorRef={state.reportAnchorRef}
          analyzerCard={renderAnalyzerCard(true)}
          onToggleMobileEditor={state.handleToggleMobileEditor}
          onFocusDesktopEditor={state.handleFocusDesktopEditor}
          onNewAnalysis={state.handleNewAnalysis}
          onLoadProduct={state.handleLoadProduct}
        />
      )}
    </div>
  );
}
