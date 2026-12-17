import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Loader2, Lock } from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { ElfCardCanvas, getLayoutPageCount } from './components/ElfCardCanvas';
import {
  CARD_LAYOUT_OPTIONS,
  DEFAULT_FORM_STATE,
  MESSAGE_PRESETS,
  THEME_OPTIONS,
} from './data/cardPresets';
import type {
  CardLayoutId,
  ElfCardFormState,
  HostContext,
  HostTier,
  PaperSize,
  PresetId,
  ThemeId,
  ToastNotice,
} from './types/print';
import {
  DEFAULT_HOST_CONTEXT,
  EXPORT_FALLBACK_TIMEOUT_MS,
  PAPER_CONFIGS,
  createExportRequestId,
  exportSvgStream,
  formatBytes,
  hasReceivedHostInit,
  isStandaloneWindow,
  subscribeExportComplete,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';

const TOOL_SLUG = 'elf-goodbye-card-maker';
const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((option) => option.id));
const VALID_LAYOUT_IDS = new Set<CardLayoutId>(
  CARD_LAYOUT_OPTIONS.map((option) => option.id)
);
const VALID_PRESET_IDS = new Set<PresetId>([
  ...MESSAGE_PRESETS.map((preset) => preset.id),
  'custom',
]);

function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: ElfCardFormState
): ElfCardFormState {
  const layout: CardLayoutId =
    typeof raw.layout === 'string' && VALID_LAYOUT_IDS.has(raw.layout as CardLayoutId)
      ? (raw.layout as CardLayoutId)
      : defaults.layout;
  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;
  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;
  const presetId: PresetId =
    typeof raw.presetId === 'string' && VALID_PRESET_IDS.has(raw.presetId as PresetId)
      ? (raw.presetId as PresetId)
      : defaults.presetId;

  return {
    layout,
    paperSize,
    themeId,
    presetId,
    headlineTop:
      typeof raw.headlineTop === 'string'
        ? raw.headlineTop.slice(0, 18)
        : defaults.headlineTop,
    headlineMid:
      typeof raw.headlineMid === 'string'
        ? raw.headlineMid.slice(0, 22)
        : defaults.headlineMid,
    headlineMain:
      typeof raw.headlineMain === 'string'
        ? raw.headlineMain.slice(0, 12)
        : defaults.headlineMain,
    recipient:
      typeof raw.recipient === 'string'
        ? raw.recipient.slice(0, 42)
        : defaults.recipient,
    messageBody:
      typeof raw.messageBody === 'string'
        ? raw.messageBody.slice(0, 650)
        : defaults.messageBody,
    closingLine:
      typeof raw.closingLine === 'string'
        ? raw.closingLine.slice(0, 28)
        : defaults.closingLine,
    elfName:
      typeof raw.elfName === 'string'
        ? raw.elfName.slice(0, 24)
        : defaults.elfName,
    holidayYear:
      typeof raw.holidayYear === 'string'
        ? raw.holidayYear.slice(0, 20)
        : defaults.holidayYear,
  };
}

function toSafeFilename(form: ElfCardFormState): string {
  const parts = ['elf-goodbye-card'];
  const customPart = (form.elfName || form.recipient)
    .toLowerCase()
    .replace(/^dear\s+/i, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 28);

  if (customPart) {
    parts.push(customPart);
    return `${parts.join('-')}.pdf`;
  }
  return `${TOOL_SLUG}.pdf`;
}

export default function App() {
  const [formState, setFormState] = usePersistedFormState(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );
  const {
    layout,
    paperSize,
    themeId,
    presetId,
    headlineTop,
    headlineMid,
    headlineMain,
    recipient,
    messageBody,
    closingLine,
    elfName,
    holidayYear,
  } = formState;

  const pageCount = getLayoutPageCount(layout);

  const updateFormField = useCallback(
    <K extends keyof ElfCardFormState>(field: K, value: ElfCardFormState[K]) => {
      setFormState((prev) => {
        if (prev[field] === value) {
          return prev;
        }
        const isCopyField =
          field === 'headlineTop' ||
          field === 'headlineMid' ||
          field === 'headlineMain' ||
          field === 'recipient' ||
          field === 'messageBody' ||
          field === 'closingLine';
        return {
          ...prev,
          [field]: value,
          ...(isCopyField ? { presetId: 'custom' as PresetId } : {}),
        };
      });
    },
    [setFormState]
  );

  const applyPreset = useCallback(
    (selectedId: Exclude<PresetId, 'custom'>) => {
      const preset = MESSAGE_PRESETS.find((item) => item.id === selectedId);
      if (!preset) return;
      setFormState((prev) => ({
        ...prev,
        presetId: preset.id,
        headlineTop: preset.headlineTop,
        headlineMid: preset.headlineMid,
        headlineMain: preset.headlineMain,
        recipient: preset.recipient,
        messageBody: preset.messageBody,
        closingLine: preset.closingLine,
      }));
    },
    [setFormState]
  );

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const isExportingRef = useRef(false);
  const activeExportRef = useRef<{
    requestId: string;
    filename: string;
    pageCount: number;
    paperLabel: string;
  } | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const exportRafRef = useRef<number | null>(null);
  const afterPrintCleanupRef = useRef<(() => void) | null>(null);

  const clearExportPending = useCallback(() => {
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
      exportTimerRef.current = null;
    }
    if (exportRafRef.current !== null) {
      window.cancelAnimationFrame(exportRafRef.current);
      exportRafRef.current = null;
    }
    if (afterPrintCleanupRef.current) {
      afterPrintCleanupRef.current();
      afterPrintCleanupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  // Keep ref array trimmed cleanly when pageCount changes dynamically across layouts
  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    return () => {
      clearExportPending();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearExportPending]);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const finishExport = useCallback(
    (notice?: Omit<ToastNotice, 'id'>) => {
      clearExportPending();
      activeExportRef.current = null;
      isExportingRef.current = false;
      setIsExporting(false);
      if (notice) {
        showToast(notice);
      }
    },
    [clearExportPending, showToast]
  );

  useEffect(() => {
    return subscribeExportComplete((event) => {
      if (!isExportingRef.current) {
        return;
      }
      const active = activeExportRef.current;
      if (event.requestId && active?.requestId && event.requestId !== active.requestId) {
        return;
      }

      if (event.status === 'error') {
        finishExport({
          tone: 'error',
          title: 'PDF export failed',
          detail:
            event.message ?? 'Unable to generate your vector PDF. Please try again.',
        });
        return;
      }

      if (event.status === 'cancelled') {
        finishExport(
          event.message
            ? {
                tone: 'info',
                title: 'Export cancelled',
                detail: event.message,
              }
            : undefined
        );
        return;
      }

      const pageWord = active?.pageCount === 1 ? 'page' : 'pages';
      finishExport({
        tone: 'success',
        title: 'Vector PDF downloaded',
        detail:
          event.message ??
          (active
            ? `${active.filename} · ${active.pageCount} ${pageWord} · ${active.paperLabel}`
            : 'Your vector PDF is ready.'),
      });
    });
  }, [finishExport]);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const handleReset = useCallback(() => {
    setFormState(DEFAULT_FORM_STATE);
    showToast({
      tone: 'info',
      title: 'Card reset',
      detail: 'Restored default Classic Playful Elf copy, Full-Page Letter, and US Letter paper.',
    });
  }, [setFormState, showToast]);

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const activeLayout =
    CARD_LAYOUT_OPTIONS.find((option) => option.id === layout) ?? CARD_LAYOUT_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const handleExport = () => {
    if (isExportingRef.current) {
      return;
    }

    const requestId = createExportRequestId();
    const filename = toSafeFilename(formState);
    const activePaper = paper;
    const isProTheme = activeTheme.isPro;

    isExportingRef.current = true;
    setIsExporting(true);
    activeExportRef.current = {
      requestId,
      filename,
      pageCount,
      paperLabel: activePaper.shortLabel,
    };

    exportRafRef.current = window.requestAnimationFrame(() => {
      exportRafRef.current = window.requestAnimationFrame(() => {
        exportRafRef.current = null;
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        let result;
        try {
          const activeRefs = svgRefs.current.slice(0, pageCount);
          result = exportSvgStream(activeRefs, {
            pageSize: activePaper.id,
            widthPt: activePaper.widthPt,
            heightPt: activePaper.heightPt,
            filename,
            isProTheme,
            requestId,
          });
        } catch {
          finishExport({
            tone: 'error',
            title: 'PDF export failed',
            detail: 'Unable to serialize vector sheets for export. Please try again.',
          });
          return;
        }

        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        if (result.pageCount === 0) {
          finishExport({
            tone: 'error',
            title: 'No printable vector sheets found',
            detail: 'Unable to serialize SVG stream from the preview stage.',
          });
          return;
        }

        const sizeLabel = formatBytes(result.totalBytes);
        const proFlag = isProTheme ? 'Pro theme' : 'Free theme';
        const pageWord = result.pageCount === 1 ? 'page' : 'pages';

        const shouldUseDevPdfDownload =
          import.meta.env.DEV &&
          (result.mode === 'standalone' ||
            (result.mode === 'iframe' && !hasReceivedHostInit()));

        if (import.meta.env.DEV && shouldUseDevPdfDownload) {
          void (async () => {
            try {
              const { exportDevVectorPdf } = await import('./utils/devPdfExport');
              const pdfResult = await exportDevVectorPdf(result.payload);
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'success',
                title: 'Vector PDF downloaded',
                detail: `${pdfResult.filename} · ${pdfResult.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${formatBytes(pdfResult.pdfBytes)}`,
              });
            } catch {
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'error',
                title: 'PDF export failed',
                detail: 'Unable to compile your vector PDF in dev mode. Please try again.',
              });
            }
          })();
          return;
        }

        if (result.mode === 'standalone') {
          const completeStandalone = () => {
            finishExport({
              tone: 'success',
              title: 'Vector SVG stream generated',
              detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${proFlag} · ${sizeLabel}`,
            });
          };

          const handleAfterPrint = () => {
            completeStandalone();
          };
          window.addEventListener('afterprint', handleAfterPrint, { once: true });
          afterPrintCleanupRef.current = () => {
            window.removeEventListener('afterprint', handleAfterPrint);
          };

          if (typeof window.print === 'function') {
            window.print();
          }

          exportTimerRef.current = window.setTimeout(() => {
            completeStandalone();
          }, 500);
          return;
        }

        const bridgeTitle =
          result.mode === 'iframe'
            ? 'Sent to PrintReady host'
            : result.mode === 'android'
              ? 'Sent to Android print bridge'
              : 'Sent to iOS print bridge';

        exportTimerRef.current = window.setTimeout(() => {
          finishExport({
            tone: 'info',
            title: bridgeTitle,
            detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${sizeLabel}`,
          });
        }, EXPORT_FALLBACK_TIMEOUT_MS);
      });
    });
  };

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">Paper Size</span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Paper Size Selector (top bar across desktop & mobile) */}
        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      aria-busy={isExporting}
      className="w-full lg:w-auto lg:min-w-[204px] min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 disabled:bg-slate-900/75 disabled:text-white/90 disabled:hover:bg-slate-900/75 disabled:cursor-not-allowed shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {isExporting ? (
        <Loader2 className="w-4 h-4 text-slate-200 shrink-0 animate-spin" aria-hidden="true" />
      ) : showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">
        {isExporting ? 'Generating PDF...' : 'Download Vector PDF'}
      </span>
    </button>
  );

  const inputClass =
    'w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors';

  const controls = (
    <>
      {/* 1. Card Format */}
      <section aria-labelledby="section-format" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-format" className="text-xs font-semibold text-slate-900">
            1. Card Format
          </h2>
          <span className="text-[11px] text-slate-500 font-tabular whitespace-nowrap">
            {pageCount === 1 ? '1 page' : `${pageCount} pages`}
          </span>
        </div>

        <div
          role="group"
          aria-label="Card layout format"
          className="grid grid-cols-3 gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
        >
          {CARD_LAYOUT_OPTIONS.map((option) => {
            const isSelected = layout === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('layout', option.id)}
                className={`min-h-[34px] px-2 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {option.shortLabel}
              </button>
            );
          })}
        </div>

        <p className="text-[11px] text-slate-500 leading-snug">{activeLayout.summary}</p>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Card Copy & Message Presets */}
      <section aria-labelledby="section-content" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-content" className="text-xs font-semibold text-slate-900">
            2. Message &amp; Names
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        {/* 3 One-Click Message Presets */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-700">Message Preset</span>
            <span className="text-[11px] text-slate-400 whitespace-nowrap">
              {presetId === 'custom' ? 'Edited' : 'Quick fill'}
            </span>
          </div>
          <div
            role="group"
            aria-label="Holiday message presets"
            className="grid grid-cols-3 gap-1 p-1 bg-slate-100 border border-slate-200/80 rounded-xl"
          >
            {MESSAGE_PRESETS.map((preset) => {
              const isActive = presetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => applyPreset(preset.id)}
                  className={`min-h-[32px] px-1.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap truncate transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isActive
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {preset.id === 'classic-elf'
                    ? 'Classic Elf'
                    : preset.id === 'friends-family'
                      ? 'Friends'
                      : 'Little Ones'}
                </button>
              );
            })}
          </div>
        </div>

        {/* Recipient Greeting */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="card-recipient" className="text-xs font-medium text-slate-700">
              Recipient Greeting <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {recipient.length}/42
            </span>
          </div>
          <input
            id="card-recipient"
            type="text"
            value={recipient}
            maxLength={42}
            onChange={(e) => updateFormField('recipient', e.target.value)}
            placeholder="e.g., Dear Emma & Noah,"
            className={inputClass}
          />
        </div>

        {/* Elf Name & Holiday Year */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-1">
              <label htmlFor="card-elf-name" className="text-xs font-medium text-slate-700 truncate">
                Elf Name
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {elfName.length}/24
              </span>
            </div>
            <input
              id="card-elf-name"
              type="text"
              value={elfName}
              maxLength={24}
              onChange={(e) => updateFormField('elfName', e.target.value)}
              placeholder="e.g., Jingle"
              className={inputClass}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-1">
              <label htmlFor="card-year" className="text-xs font-medium text-slate-700 truncate">
                Holiday Year
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {holidayYear.length}/20
              </span>
            </div>
            <input
              id="card-year"
              type="text"
              value={holidayYear}
              maxLength={20}
              onChange={(e) => updateFormField('holidayYear', e.target.value)}
              placeholder="Christmas 2026"
              className={inputClass}
            />
          </div>
        </div>

        {/* Farewell Message Body */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="card-body" className="text-xs font-medium text-slate-700">
              Farewell Message
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {messageBody.length}/650
            </span>
          </div>
          <textarea
            id="card-body"
            rows={6}
            value={messageBody}
            maxLength={650}
            onChange={(e) => updateFormField('messageBody', e.target.value)}
            placeholder="Write your personalized holiday goodbye message..."
            className="w-full px-3 py-2.5 text-base lg:text-sm leading-relaxed text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors resize-y"
          />
        </div>

        {/* Closing Line */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="card-closing" className="text-xs font-medium text-slate-700">
              Closing Line
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {closingLine.length}/28
            </span>
          </div>
          <input
            id="card-closing"
            type="text"
            value={closingLine}
            maxLength={28}
            onChange={(e) => updateFormField('closingLine', e.target.value)}
            placeholder="See you soon!"
            className={inputClass}
          />
        </div>

        {/* Display Headline Customization */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">
            Card Headline Lockup
          </span>
          <div className="grid grid-cols-3 gap-2">
            <input
              aria-label="Headline top line"
              type="text"
              value={headlineTop}
              maxLength={18}
              onChange={(e) => updateFormField('headlineTop', e.target.value)}
              placeholder="GOODBYE"
              className={inputClass}
            />
            <input
              aria-label="Headline middle line"
              type="text"
              value={headlineMid}
              maxLength={22}
              onChange={(e) => updateFormField('headlineMid', e.target.value)}
              placeholder="FROM YOUR"
              className={inputClass}
            />
            <input
              aria-label="Headline hero word"
              type="text"
              value={headlineMain}
              maxLength={12}
              onChange={(e) => updateFormField('headlineMain', e.target.value)}
              placeholder="ELF!"
              className={inputClass}
            />
          </div>
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 3. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            3. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                {/* Left Swatch Preview Tile */}
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Print &amp; Cardstock Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 65–110 lb (176–300 gsm) matte cardstock
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% / Actual Size
          </strong>
          Disable &ldquo;Fit to Page&rdquo; in your PDF viewer so 5×7 in cards match standard A7
          envelopes and 36 pt margins stay exact.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Trim &amp; Fold Guides
          </strong>
          Trim 2-Up 5×7&Prime; cards along the dashed lines. For Half-Fold cards, print double-sided
          with &ldquo;Flip on Short Edge&rdquo; and crease along the center fold line.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Pure Vector Illustrations
          </strong>
          Every festive illustration and line of text exports as crisp scalable vectors—and Ink
          Saver doubles as a fun coloring card for kids.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle="Elf Goodbye Card Maker"
      toolSubtitle="Printable vector holiday farewell cards & letters"
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <ElfCardCanvas
          form={formState}
          paper={paper}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
