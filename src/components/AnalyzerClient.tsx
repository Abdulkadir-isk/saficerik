"use client";

import { Camera, Loader2, ShieldCheck } from "lucide-react";
import AnalyzerLanding from "@/components/analyzer/AnalyzerLanding";
import AnalyzerStudio from "@/components/analyzer/AnalyzerStudio";
import InciPastePanel from "@/components/analyzer/InciPastePanel";
import ProductSearch from "@/components/analyzer/ProductSearch";
import BlacklistManager from "@/components/BlacklistManager";
import OcrTabPanel from "@/components/OcrTabPanel";
import ProfileBar from "@/components/ProfileBar";
import Card from "@/components/ui/Card";
import {
  BLACKLIST_INGREDIENT_OPTIONS,
  useAnalyzer,
} from "@/hooks/useAnalyzer";

export default function AnalyzerClient() {
  const state = useAnalyzer();

  const renderAnalyzerCard = (compact: boolean) => (
    <Card className={compact ? "p-4 sm:p-5" : "p-4 sm:p-5 lg:p-6"}>
      <div className="space-y-3.5">
        {/* MOBİL (≤640px, analiz öncesi): Tam genişlik birincil "Etiketi Tara (Kamera)" düğmesi (min-h 48px) */}
        {!compact && (
          <div className="sm:hidden">
            <button
              type="button"
              disabled={state.ocrRunning}
              data-testid="mobile-camera-cta"
              onClick={() => state.cameraInputRef.current?.click()}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-surface shadow-brand-cta transition-colors hover:bg-brand-deep disabled:cursor-wait disabled:opacity-60"
            >
              {state.ocrRunning ? (
                <Loader2
                  className="h-4 w-4 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
              ) : (
                <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>
                {state.ocrRunning
                  ? `Etiket Okunuyor... %${state.ocrProgress}`
                  : "Etiketi Tara (Kamera)"}
              </span>
            </button>
          </div>
        )}

        {/* 1. ARAMA (Ürün, marka veya INCI) — Enter ile anında analiz */}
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

        {/* 2. PROFILEBAR (Tek Satır, Hydration-Güvenli) */}
        <ProfileBar variant="inline" />

        {/* 3. ETİKETİ TARA ŞERİDİ ("Fotoğraf Çek" + "Galeriden Seç") */}
        <OcrTabPanel
          ocrRunning={state.ocrRunning}
          ocrProgress={state.ocrProgress}
          ocrStatusText={state.ocrStatusText}
          ocrError={state.ocrError}
          cameraInputRef={state.cameraInputRef}
          galleryInputRef={state.galleryInputRef}
          compact={compact}
        />

        {/* 4. INCI YAPIŞTIR (İkincil Açılır Alan + Fotoğraf Sonrası Metin Onayı) */}
        <InciPastePanel
          compact={compact}
          pasteOpen={state.pasteOpen}
          onTogglePasteOpen={state.handleTogglePasteOpen}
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

        {/* 5. KİŞİSEL KARA LİSTE */}
        <BlacklistManager
          embedded
          surface="white"
          ingredientOptions={BLACKLIST_INGREDIENT_OPTIONS}
        />

        {/* GÜVEN SATIRI (Tarayıcıda canlı OCR ağ doğrulaması sonrası) */}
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
