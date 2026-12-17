import React from 'react';
import type {
  CardLayoutId,
  ElfCardFormState,
  HostTier,
  PaperConfig,
} from '../types/print';
import {
  THEME_OPTIONS,
  THEME_PALETTES,
  clampSingleLine,
  wrapSvgParagraphs,
  type CardVectorPalette,
} from '../data/cardPresets';
import {
  BurstLines,
  CandyCaneMotif,
  CookieMotif,
  CurlySwirl,
  ElfBootsMotif,
  ElfHatMotif,
  GiftBoxMotif,
  HotCocoaMotif,
  NorthPolePostmark,
  PottedTreeMotif,
  VectorHeart,
  VectorStar,
} from './ElfVectorMotifs';

export interface ElfCardCanvasProps {
  form: ElfCardFormState;
  paper: PaperConfig;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

interface CardCopyProps {
  headlineTop: string;
  headlineMid: string;
  headlineMain: string;
  recipient: string;
  messageBody: string;
  closingLine: string;
  elfName: string;
  holidayYear: string;
}

/**
 * Canonical 500 x 700 portrait Elf Goodbye Card composition.
 * Reused at ~1:1 scale for Full-Page Letter and at exact 0.72x (360 x 504 pt = 5x7 in)
 * for 2-Up 5x7" flat cards.
 */
function CanonicalElfCard({
  copy,
  palette,
  showCardBorder,
}: {
  copy: CardCopyProps;
  palette: CardVectorPalette;
  showCardBorder?: boolean;
}) {
  const topText = clampSingleLine(copy.headlineTop || 'GOODBYE', 18).toUpperCase();
  const midText = clampSingleLine(copy.headlineMid || 'FROM YOUR', 22).toUpperCase();
  const mainText = clampSingleLine(copy.headlineMain || 'ELF!', 12).toUpperCase();
  const recipientText = clampSingleLine(copy.recipient, 36);
  const closingText = clampSingleLine(copy.closingLine || 'See you soon!', 26);
  const elfNameText = clampSingleLine(copy.elfName, 24);
  const yearText = clampSingleLine(copy.holidayYear, 18);

  const isSerif = palette.bodyFont.includes('Times');

  const topFontSize = topText.length <= 9 ? 44 : topText.length <= 13 ? 33 : 26;
  const mainFontSize = mainText.length <= 5 ? 60 : mainText.length <= 8 ? 46 : 34;
  const closingFontSize = closingText.length <= 15 ? 22 : closingText.length <= 21 ? 18.5 : 15.5;

  // Dynamic horizontal dash offsets flanking headlineMid
  const midApproxHalfW = Math.min(118, Math.max(46, midText.length * 5.8));
  const titleCenterX = 214;

  // Adaptive body typography to guarantee zero collision with bottom closing line
  const hasRecipient = recipientText.length > 0;
  const hasSignature = elfNameText.length > 0 || yearText.length > 0;
  const bodyStartY = hasRecipient ? 236 : 214;
  const bodyBottomLimitY = hasSignature ? 614 : 624;
  const availHeight = bodyBottomLimitY - bodyStartY;
  const bodyMaxWidth = 198;

  let bodyFontSize = 13.2;
  let lineHeight = 18.2;
  let paraGap = 8;

  const tryWrap = (fs: number, lh: number, pg: number) => {
    const lines = wrapSvgParagraphs(copy.messageBody, bodyMaxWidth, fs, isSerif, 40);
    const totalH = lines.reduce(
      (sum, item) => sum + (item.isParagraphBreak ? pg : lh),
      0
    );
    return { lines, totalH };
  };

  let wrapped = tryWrap(bodyFontSize, lineHeight, paraGap);
  if (wrapped.totalH > availHeight) {
    bodyFontSize = 12;
    lineHeight = 16.4;
    paraGap = 6.5;
    wrapped = tryWrap(bodyFontSize, lineHeight, paraGap);
  }
  if (wrapped.totalH > availHeight) {
    bodyFontSize = 10.9;
    lineHeight = 14.8;
    paraGap = 5.5;
    wrapped = tryWrap(bodyFontSize, lineHeight, paraGap);
  }
  if (wrapped.totalH > availHeight) {
    const maxAllowedLines = Math.max(12, Math.floor(availHeight / 14.2));
    bodyFontSize = 10.2;
    lineHeight = 13.9;
    paraGap = 5;
    wrapped = {
      lines: wrapSvgParagraphs(copy.messageBody, bodyMaxWidth, bodyFontSize, isSerif, maxAllowedLines),
      totalH: availHeight,
    };
  }

  // Approximate width of closing line so heart sits neatly right beside it
  const closingWidthApprox = closingText.length * closingFontSize * 0.54;
  const closingX = 132;
  const heartX = Math.min(352, closingX + closingWidthApprox + 16);
  const closingY = hasSignature ? 644 : 656;

  const signatureParts: string[] = [];
  if (elfNameText) signatureParts.push(`Love, ${elfNameText}`);
  if (yearText) signatureParts.push(yearText);
  const signatureLine = signatureParts.join('  ·  ');

  let cursorY = bodyStartY;

  return (
    <g>
      {/* Card paper background */}
      <rect x={0} y={0} width={500} height={700} fill={palette.cardBg} />

      {/* Subtle clean framing on card edge if requested */}
      {showCardBorder ? (
        <rect
          x={6}
          y={6}
          width={488}
          height={688}
          rx={4}
          fill="none"
          stroke={palette.frameStroke}
          strokeWidth={palette.isOutlineOnly ? 1 : 0.8}
        />
      ) : null}

      {/* === TOP DISPLAY HEADER === */}
      <BurstLines x={56} y={58} rotate={10} scale={0.9} stroke={palette.accentGold} />

      <text
        x={titleCenterX}
        y={84}
        fill={palette.primaryRed}
        fontFamily={palette.titleFont}
        fontSize={topFontSize}
        fontWeight={700}
        letterSpacing={1.6}
        textAnchor="middle"
      >
        {topText}
      </text>

      {/* Left & Right playful dashes flanking FROM YOUR */}
      <g stroke={palette.primaryGreen} strokeWidth={2.4} strokeLinecap="round">
        <line
          x1={titleCenterX - midApproxHalfW - 22}
          y1={105}
          x2={titleCenterX - midApproxHalfW - 6}
          y2={103}
        />
        <line
          x1={titleCenterX - midApproxHalfW - 18}
          y1={115}
          x2={titleCenterX - midApproxHalfW - 5}
          y2={111}
        />
        <line
          x1={titleCenterX + midApproxHalfW + 6}
          y1={103}
          x2={titleCenterX + midApproxHalfW + 22}
          y2={105}
        />
        <line
          x1={titleCenterX + midApproxHalfW + 5}
          y1={111}
          x2={titleCenterX + midApproxHalfW + 18}
          y2={115}
        />
      </g>

      <text
        x={titleCenterX}
        y={114}
        fill={palette.primaryGreen}
        fontFamily={palette.titleFont}
        fontSize={18}
        fontWeight={700}
        letterSpacing={1.4}
        textAnchor="middle"
      >
        {midText}
      </text>

      <text
        x={titleCenterX}
        y={174}
        fill={palette.primaryRed}
        fontFamily={palette.titleFont}
        fontSize={mainFontSize}
        fontWeight={700}
        letterSpacing={2.2}
        textAnchor="middle"
      >
        {mainText}
      </text>

      <CurlySwirl x={294} y={146} scale={0.95} stroke={palette.primaryGreen} />

      {/* === LEFT MARGIN ILLUSTRATIONS (strictly x <= 122) === */}
      <circle cx={42} cy={112} r={3.2} fill={palette.primaryGreen} />
      <circle cx={96} cy={150} r={2.6} fill={palette.accentGold} />
      <VectorStar
        x={58}
        y={168}
        r={12.5}
        rotate={-12}
        fill={palette.isOutlineOnly ? '#FFFFFF' : palette.primaryRed}
        stroke={palette.isOutlineOnly ? palette.ink : 'none'}
        strokeWidth={palette.isOutlineOnly ? 1.4 : 0}
      />
      <circle cx={44} cy={220} r={3.4} fill={palette.primaryGreen} />

      <PottedTreeMotif palette={palette} x={68} y={352} scale={1.04} />

      <circle cx={44} cy={468} r={2.8} fill={palette.primaryGreen} />
      <circle cx={88} cy={462} r={2.8} fill={palette.primaryRed} />
      <VectorStar
        x={64}
        y={508}
        r={11.5}
        rotate={15}
        fill={palette.isOutlineOnly ? '#FFFFFF' : palette.primaryGreen}
        stroke={palette.isOutlineOnly ? palette.ink : 'none'}
        strokeWidth={palette.isOutlineOnly ? 1.4 : 0}
      />

      <CandyCaneMotif palette={palette} x={66} y={604} scale={1.02} rotate={-14} />
      <BurstLines x={96} y={626} rotate={168} scale={0.62} stroke={palette.primaryGreen} />
      <circle cx={92} cy={562} r={2.4} fill={palette.accentGold} />

      {/* === RIGHT MARGIN ILLUSTRATIONS (strictly x >= 344) === */}
      <VectorStar
        x={344}
        y={46}
        r={7.5}
        rotate={10}
        fill={palette.isOutlineOnly ? '#FFFFFF' : palette.accentGold}
        stroke={palette.isOutlineOnly ? palette.ink : 'none'}
        strokeWidth={palette.isOutlineOnly ? 1.2 : 0}
      />
      <ElfHatMotif palette={palette} x={410} y={76} scale={1.02} rotate={6} />
      <BurstLines x={464} y={108} rotate={176} scale={0.68} stroke={palette.accentGold} />
      <circle cx={454} cy={146} r={2.6} fill={palette.primaryRed} />
      <circle cx={344} cy={178} r={2.8} fill={palette.primaryRed} />

      <BurstLines x={358} y={196} rotate={24} scale={0.58} stroke={palette.primaryGreen} />
      <GiftBoxMotif palette={palette} x={416} y={236} scale={0.92} rotate={14} />
      <circle cx={466} cy={274} r={2.8} fill={palette.primaryGreen} />

      <VectorStar
        x={364}
        y={312}
        r={8.5}
        rotate={-8}
        fill={palette.isOutlineOnly ? '#FFFFFF' : palette.accentGold}
        stroke={palette.isOutlineOnly ? palette.ink : 'none'}
        strokeWidth={palette.isOutlineOnly ? 1.2 : 0}
      />

      <BurstLines x={368} y={374} rotate={0} scale={0.62} stroke={palette.accentGold} />
      <HotCocoaMotif palette={palette} x={418} y={382} scale={0.86} rotate={4} />
      <circle cx={462} cy={438} r={3.2} fill={palette.primaryGreen} />

      <BurstLines x={360} y={462} rotate={34} scale={0.62} stroke={palette.primaryGreen} />
      <ElfBootsMotif palette={palette} x={410} y={512} scale={0.86} rotate={0} />

      <VectorStar
        x={354}
        y={604}
        r={9.5}
        rotate={-14}
        fill={palette.isOutlineOnly ? '#FFFFFF' : palette.primaryGreen}
        stroke={palette.isOutlineOnly ? palette.ink : 'none'}
        strokeWidth={palette.isOutlineOnly ? 1.3 : 0}
      />
      <circle cx={392} cy={592} r={2.4} fill={palette.primaryRed} />
      <CookieMotif palette={palette} x={430} y={626} scale={0.96} />
      <BurstLines x={460} y={656} rotate={148} scale={0.56} stroke={palette.primaryGreen} />
      <circle cx={396} cy={664} r={2.4} fill={palette.primaryGreen} />

      {/* === CENTER LETTER COLUMN (x = 132..330) === */}
      {hasRecipient ? (
        <text
          x={132}
          y={216}
          fill={palette.primaryGreen}
          fontFamily={palette.titleFont}
          fontSize={14}
          fontWeight={700}
        >
          {recipientText}
        </text>
      ) : null}

      <g>
        {wrapped.lines.map((line, index) => {
          if (line.isParagraphBreak) {
            cursorY += paraGap;
            return null;
          }
          const lineY = cursorY;
          cursorY += lineHeight;
          return (
            <text
              key={index}
              x={132}
              y={lineY}
              fill={palette.ink}
              fontFamily={palette.bodyFont}
              fontSize={bodyFontSize}
              fontWeight={400}
            >
              {line.text}
            </text>
          );
        })}
      </g>

      {/* === CLOSING LINE & SIGNATURE === */}
      <text
        x={closingX}
        y={closingY}
        fill={palette.primaryRed}
        fontFamily={palette.titleFont}
        fontSize={closingFontSize}
        fontWeight={700}
      >
        {closingText}
      </text>

      <VectorHeart
        x={heartX}
        y={closingY - 5}
        scale={1.15}
        fill={palette.isOutlineOnly ? '#FFFFFF' : palette.primaryRed}
        stroke={palette.isOutlineOnly ? palette.ink : 'none'}
        strokeWidth={palette.isOutlineOnly ? 1.4 : 0}
      />

      {hasSignature ? (
        <text
          x={closingX}
          y={closingY + 22}
          fill={palette.primaryGreen}
          fontFamily={palette.bodyFont}
          fontSize={11.5}
          fontWeight={700}
          letterSpacing={0.3}
        >
          {signatureLine}
        </text>
      ) : null}
    </g>
  );
}

/**
 * Corner crop marks helper for 2-Up 5x7" flat cards
 */
function CropMarks({
  x,
  y,
  w,
  h,
  stroke,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  stroke: string;
}) {
  const len = 10;
  const gap = 3;
  return (
    <g stroke={stroke} strokeWidth={0.75} fill="none">
      {/* Top-Left */}
      <line x1={x - gap - len} y1={y} x2={x - gap} y2={y} />
      <line x1={x} y1={y - gap - len} x2={x} y2={y - gap} />
      {/* Top-Right */}
      <line x1={x + w + gap} y1={y} x2={x + w + gap + len} y2={y} />
      <line x1={x + w} y1={y - gap - len} x2={x + w} y2={y - gap} />
      {/* Bottom-Left */}
      <line x1={x - gap - len} y1={y + h} x2={x - gap} y2={y + h} />
      <line x1={x} y1={y + h + gap} x2={x} y2={y + h + gap + len} />
      {/* Bottom-Right */}
      <line x1={x + w + gap} y1={y + h} x2={x + w + gap + len} y2={y + h} />
      <line x1={x + w} y1={y + h + gap} x2={x + w} y2={y + h + gap + len} />
    </g>
  );
}

/**
 * Free-tier centered footer credit (ONLY on Free theme when tier !== 'pro')
 */
function FreeWatermark({
  centerX,
  y,
  fontFamily,
}: {
  centerX: number;
  y: number;
  fontFamily: string;
}) {
  return (
    <text
      x={centerX}
      y={y}
      fill="#94A3B8"
      fontFamily={fontFamily}
      fontSize={8}
      fontWeight={400}
      letterSpacing={0.4}
      textAnchor="middle"
    >
      PrintReadyTool.com
    </text>
  );
}

export function getLayoutPageCount(layout: CardLayoutId): number {
  return layout === 'folded-card' ? 2 : 1;
}

export function ElfCardCanvas({
  form,
  paper,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: ElfCardCanvasProps) {
  const palette = THEME_PALETTES[form.themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === form.themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt, marginPt } = paper;
  const centerX = widthPt / 2;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;
  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  const copy: CardCopyProps = {
    headlineTop: form.headlineTop,
    headlineMid: form.headlineMid,
    headlineMain: form.headlineMain,
    recipient: form.recipient,
    messageBody: form.messageBody,
    closingLine: form.closingLine,
    elfName: form.elfName,
    holidayYear: form.holidayYear,
  };

  // =========================================================================
  // LAYOUT 1: FULL-PAGE LETTER (1 Sheet)
  // =========================================================================
  if (form.layout === 'full-page') {
    const footerReserve = showFreeWatermark ? 18 : 4;
    const availH = innerH - footerReserve;
    const scale = Math.min(innerW / 500, availH / 700);
    const scaledW = 500 * scale;
    const scaledH = 700 * scale;
    const offsetX = (widthPt - scaledW) / 2;
    const offsetY = marginPt + (availH - scaledH) / 2;

    return (
      <div
        key={`${paper.id}-full-page`}
        className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
      >
        <svg
          ref={(el) => onRegisterSvg(0, el)}
          xmlns="http://www.w3.org/2000/svg"
          width={widthPt}
          height={heightPt}
          viewBox={`0 0 ${widthPt} ${heightPt}`}
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-auto block"
          role="img"
          aria-label="Elf Goodbye Full-Page Letter Preview"
        >
          <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.sheetBg} />

          <g transform={`translate(${offsetX.toFixed(2)}, ${offsetY.toFixed(2)}) scale(${scale.toFixed(4)})`}>
            <CanonicalElfCard
              copy={copy}
              palette={palette}
              showCardBorder={form.themeId === 'north-pole-navy' || form.themeId === 'ink-saver'}
            />
          </g>

          {showFreeWatermark ? (
            <FreeWatermark
              centerX={centerX}
              y={heightPt - 18}
              fontFamily={palette.bodyFont}
            />
          ) : null}
        </svg>
      </div>
    );
  }

  // =========================================================================
  // LAYOUT 2: 2-UP 5x7" FLAT CARDS (1 Sheet, Exact 360 x 504 pt Each)
  // =========================================================================
  if (form.layout === 'two-up-5x7') {
    const slotW = 504; // 7.0 in
    const slotH = 360; // 5.0 in
    const totalStackH = slotH * 2; // 720 pt = 10.0 in
    const slotLeftX = (widthPt - slotW) / 2;
    const slotTop1Y = (heightPt - totalStackH) / 2;
    const slotTop2Y = slotTop1Y + slotH;
    const cardScale = 0.72; // 500 * 0.72 = 360 pt, 700 * 0.72 = 504 pt

    return (
      <div
        key={`${paper.id}-two-up-5x7`}
        className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
      >
        <svg
          ref={(el) => onRegisterSvg(0, el)}
          xmlns="http://www.w3.org/2000/svg"
          width={widthPt}
          height={heightPt}
          viewBox={`0 0 ${widthPt} ${heightPt}`}
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-auto block"
          role="img"
          aria-label="Elf Goodbye 2-Up 5x7 Flat Cards Preview"
        >
          {/* Clean white trim sheet background */}
          <rect x={0} y={0} width={widthPt} height={heightPt} fill="#FFFFFF" />

          {/* Top sheet cutting hint */}
          <text
            x={centerX}
            y={Math.max(18, slotTop1Y - 12)}
            fill="#64748B"
            fontFamily={palette.metaFont}
            fontSize={7.5}
            textAnchor="middle"
          >
            2-UP 5 × 7 IN FLAT CARDS (FITS A7 ENVELOPES) · TRIM ALONG DASHED GUIDES
          </text>

          {/* Card 1 (Upper 5x7 slot, rotated -90 deg for true 5x7 physical dimensions) */}
          <g transform={`translate(${slotLeftX}, ${slotTop1Y + slotH}) rotate(-90) scale(${cardScale})`}>
            <CanonicalElfCard copy={copy} palette={palette} showCardBorder />
          </g>

          {/* Card 2 (Lower 5x7 slot) */}
          <g transform={`translate(${slotLeftX}, ${slotTop2Y + slotH}) rotate(-90) scale(${cardScale})`}>
            <CanonicalElfCard copy={copy} palette={palette} showCardBorder />
          </g>

          {/* Outer dashed trim border around both 5x7 cards + shared center cut line */}
          <rect
            x={slotLeftX}
            y={slotTop1Y}
            width={slotW}
            height={totalStackH}
            fill="none"
            stroke={palette.guideStroke}
            strokeWidth={0.75}
            strokeDasharray="4 4"
          />
          <line
            x1={slotLeftX - 12}
            y1={slotTop2Y}
            x2={slotLeftX + slotW + 12}
            y2={slotTop2Y}
            stroke={palette.guideStroke}
            strokeWidth={0.8}
            strokeDasharray="4 3"
          />

          {/* Outer corner crop marks */}
          <CropMarks
            x={slotLeftX}
            y={slotTop1Y}
            w={slotW}
            h={totalStackH}
            stroke={palette.guideStroke}
          />

          {showFreeWatermark ? (
            <FreeWatermark
              centerX={centerX}
              y={heightPt - 14}
              fontFamily={palette.bodyFont}
            />
          ) : null}
        </svg>
      </div>
    );
  }

  // =========================================================================
  // LAYOUT 3: HALF-FOLD GREETING CARD (2 Pages: Outside + Inside)
  // =========================================================================
  const foldY = heightPt / 2;
  const panelSafeX = marginPt;
  const panelSafeW = innerW;
  const topText = clampSingleLine(copy.headlineTop || 'GOODBYE', 18).toUpperCase();
  const midText = clampSingleLine(copy.headlineMid || 'FROM YOUR', 22).toUpperCase();
  const mainText = clampSingleLine(copy.headlineMain || 'ELF!', 12).toUpperCase();
  const recipientText = clampSingleLine(copy.recipient, 42);
  const closingText = clampSingleLine(copy.closingLine || 'See you soon!', 32);
  const elfNameText = clampSingleLine(copy.elfName, 26);
  const yearText = clampSingleLine(copy.holidayYear, 20);
  const isSerif = palette.bodyFont.includes('Times');

  const coverTopSize = topText.length <= 10 ? 34 : topText.length <= 14 ? 27 : 22;
  const coverMainSize = mainText.length <= 6 ? 50 : mainText.length <= 9 ? 38 : 30;
  const coverMidHalfW = Math.min(104, Math.max(42, midText.length * 5.2));

  // Inside farewell letter wrapping (wide comfortable measure)
  const insideLetterW = panelSafeW - 112;
  const insideLetterX = centerX - insideLetterW / 2;
  const insideHasRecipient = recipientText.length > 0;
  const insideHasSig = elfNameText.length > 0 || yearText.length > 0;
  const insideBodyStartY = foldY + (insideHasRecipient ? 76 : 52);
  const insideBottomLimit = heightPt - marginPt - (insideHasSig ? 58 : 42);
  const insideAvailH = insideBottomLimit - insideBodyStartY;

  let insideFs = 12.6;
  let insideLh = 17.5;
  let insidePg = 7.5;

  const tryInsideWrap = (fs: number, lh: number, pg: number) => {
    const lines = wrapSvgParagraphs(copy.messageBody, insideLetterW, fs, isSerif, 26);
    const totalH = lines.reduce((sum, item) => sum + (item.isParagraphBreak ? pg : lh), 0);
    return { lines, totalH };
  };

  let insideWrapped = tryInsideWrap(insideFs, insideLh, insidePg);
  if (insideWrapped.totalH > insideAvailH) {
    insideFs = 11.4;
    insideLh = 15.6;
    insidePg = 6;
    insideWrapped = tryInsideWrap(insideFs, insideLh, insidePg);
  }
  if (insideWrapped.totalH > insideAvailH) {
    insideFs = 10.3;
    insideLh = 14.1;
    insidePg = 5;
    const maxL = Math.max(10, Math.floor(insideAvailH / 14.2));
    insideWrapped = {
      lines: wrapSvgParagraphs(copy.messageBody, insideLetterW, insideFs, isSerif, maxL),
      totalH: insideAvailH,
    };
  }

  let insideCursorY = insideBodyStartY;
  const insideClosingY = heightPt - marginPt - (insideHasSig ? 36 : 18);
  const insideClosingApproxW = closingText.length * 10.5;

  const signatureParts: string[] = [];
  if (elfNameText) signatureParts.push(`Love, ${elfNameText}`);
  if (yearText) signatureParts.push(yearText);
  const signatureLine = signatureParts.join('  ·  ');

  return (
    <>
      {/* PAGE 1: OUTSIDE SHEET (Back Cover Top 180° + Illustrated Front Cover Bottom) */}
      <div
        key={`${paper.id}-folded-p1`}
        className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
      >
        <svg
          ref={(el) => onRegisterSvg(0, el)}
          xmlns="http://www.w3.org/2000/svg"
          width={widthPt}
          height={heightPt}
          viewBox={`0 0 ${widthPt} ${heightPt}`}
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-auto block"
          role="img"
          aria-label="Elf Goodbye Half-Fold Card - Page 1 Outside Cover"
        >
          <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.sheetBg} />

          {/* === TOP HALF: BACK COVER (Rotated 180° so it stands upright when folded) === */}
          <g transform={`rotate(180, ${centerX}, ${foldY / 2})`}>
            <rect
              x={panelSafeX}
              y={marginPt}
              width={panelSafeW}
              height={foldY - marginPt * 1.6}
              rx={6}
              fill="none"
              stroke={palette.frameStroke}
              strokeWidth={palette.isOutlineOnly ? 1 : 0.75}
            />

            <NorthPolePostmark
              palette={palette}
              x={centerX}
              y={foldY / 2 - 14}
              year={yearText || 'SPECIAL DELIVERY'}
            />

            <text
              x={centerX}
              y={foldY / 2 + 56}
              fill={palette.inkMuted}
              fontFamily={palette.metaFont}
              fontSize={8}
              letterSpacing={1.1}
              textAnchor="middle"
            >
              HAND-DELIVERED FROM SANTA&apos;S WORKSHOP
            </text>

            <VectorStar
              x={centerX - 96}
              y={foldY / 2 - 14}
              r={7}
              fill={palette.isOutlineOnly ? '#FFFFFF' : palette.accentGold}
              stroke={palette.isOutlineOnly ? palette.ink : 'none'}
              strokeWidth={palette.isOutlineOnly ? 1.2 : 0}
            />
            <VectorStar
              x={centerX + 96}
              y={foldY / 2 - 14}
              r={7}
              fill={palette.isOutlineOnly ? '#FFFFFF' : palette.primaryGreen}
              stroke={palette.isOutlineOnly ? palette.ink : 'none'}
              strokeWidth={palette.isOutlineOnly ? 1.2 : 0}
            />

            {showFreeWatermark ? (
              <FreeWatermark
                centerX={centerX}
                y={foldY - marginPt - 6}
                fontFamily={palette.bodyFont}
              />
            ) : null}
          </g>

          {/* === CENTER HORIZONTAL FOLD GUIDE === */}
          <line
            x1={16}
            y1={foldY}
            x2={widthPt - 16}
            y2={foldY}
            stroke={palette.guideStroke}
            strokeWidth={0.8}
            strokeDasharray="6 4"
          />
          <text
            x={20}
            y={foldY - 5}
            fill={palette.guideStroke}
            fontFamily={palette.metaFont}
            fontSize={6.5}
          >
            FOLD HERE (PAGE 1 · OUTSIDE)
          </text>

          {/* === BOTTOM HALF: ILLUSTRATED FRONT COVER (Upright) === */}
          <g>
            <rect
              x={panelSafeX}
              y={foldY + marginPt * 0.6}
              width={panelSafeW}
              height={foldY - marginPt * 1.6}
              rx={6}
              fill="none"
              stroke={palette.frameStroke}
              strokeWidth={palette.isOutlineOnly ? 1.2 : 0.9}
            />

            {/* Left Illustration Cluster */}
            <PottedTreeMotif palette={palette} x={panelSafeX + 62} y={foldY + 146} scale={0.9} />
            <CandyCaneMotif palette={palette} x={panelSafeX + 54} y={foldY + 286} scale={0.78} rotate={-18} />
            <VectorStar
              x={panelSafeX + 114}
              y={foldY + 276}
              r={9}
              rotate={14}
              fill={palette.isOutlineOnly ? '#FFFFFF' : palette.primaryGreen}
              stroke={palette.isOutlineOnly ? palette.ink : 'none'}
              strokeWidth={palette.isOutlineOnly ? 1.2 : 0}
            />

            {/* Right Illustration Cluster */}
            <ElfHatMotif palette={palette} x={widthPt - marginPt - 62} y={foldY + 86} scale={0.84} rotate={8} />
            <GiftBoxMotif palette={palette} x={widthPt - marginPt - 60} y={foldY + 186} scale={0.74} rotate={12} />
            <HotCocoaMotif palette={palette} x={widthPt - marginPt - 64} y={foldY + 286} scale={0.72} rotate={-6} />
            <CookieMotif palette={palette} x={widthPt - marginPt - 134} y={foldY + 306} scale={0.62} />

            {/* Center Cover Headline Lockup */}
            <BurstLines x={centerX - 118} y={foldY + 94} rotate={10} scale={0.75} stroke={palette.accentGold} />
            <text
              x={centerX}
              y={foldY + 118}
              fill={palette.primaryRed}
              fontFamily={palette.titleFont}
              fontSize={coverTopSize}
              fontWeight={700}
              letterSpacing={1.5}
              textAnchor="middle"
            >
              {topText}
            </text>

            <g stroke={palette.primaryGreen} strokeWidth={2.2} strokeLinecap="round">
              <line x1={centerX - coverMidHalfW - 18} y1={foldY + 140} x2={centerX - coverMidHalfW - 4} y2={foldY + 138} />
              <line x1={centerX - coverMidHalfW - 15} y1={foldY + 148} x2={centerX - coverMidHalfW - 4} y2={foldY + 145} />
              <line x1={centerX + coverMidHalfW + 4} y1={foldY + 138} x2={centerX + coverMidHalfW + 18} y2={foldY + 140} />
              <line x1={centerX + coverMidHalfW + 4} y1={foldY + 145} x2={centerX + coverMidHalfW + 15} y2={foldY + 148} />
            </g>

            <text
              x={centerX}
              y={foldY + 148}
              fill={palette.primaryGreen}
              fontFamily={palette.titleFont}
              fontSize={16}
              fontWeight={700}
              letterSpacing={1.4}
              textAnchor="middle"
            >
              {midText}
            </text>

            <text
              x={centerX}
              y={foldY + 202}
              fill={palette.primaryRed}
              fontFamily={palette.titleFont}
              fontSize={coverMainSize}
              fontWeight={700}
              letterSpacing={2}
              textAnchor="middle"
            >
              {mainText}
            </text>

            {/* Elf boots centered playfully below ELF! */}
            <ElfBootsMotif palette={palette} x={centerX} y={foldY + 266} scale={0.72} />

            {/* Optional Recipient / Year Cover Subtitle */}
            {recipientText || yearText ? (
              <text
                x={centerX}
                y={heightPt - marginPt - 22}
                fill={palette.primaryGreen}
                fontFamily={palette.bodyFont}
                fontSize={11}
                fontWeight={700}
                letterSpacing={0.4}
                textAnchor="middle"
              >
                {[recipientText.replace(/,+$/, ''), yearText].filter(Boolean).join('  ·  ')}
              </text>
            ) : (
              <text
                x={centerX}
                y={heightPt - marginPt - 22}
                fill={palette.inkMuted}
                fontFamily={palette.metaFont}
                fontSize={9}
                letterSpacing={1.2}
                textAnchor="middle"
              >
                OPEN FOR A SPECIAL HOLIDAY NOTE
              </text>
            )}
          </g>
        </svg>
      </div>

      {/* PAGE 2: INSIDE SHEET (Inside Keepsake Top + Inside Farewell Letter Bottom) */}
      <div
        key={`${paper.id}-folded-p2`}
        className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
      >
        <svg
          ref={(el) => onRegisterSvg(1, el)}
          xmlns="http://www.w3.org/2000/svg"
          width={widthPt}
          height={heightPt}
          viewBox={`0 0 ${widthPt} ${heightPt}`}
          preserveAspectRatio="xMidYMid meet"
          className="w-full h-auto block"
          role="img"
          aria-label="Elf Goodbye Half-Fold Card - Page 2 Inside Farewell Letter"
        >
          <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.sheetBg} />

          {/* === TOP HALF: INSIDE TOP KEEPSAKE PANEL === */}
          <g>
            <rect
              x={panelSafeX}
              y={marginPt}
              width={panelSafeW}
              height={foldY - marginPt * 1.6}
              rx={6}
              fill="none"
              stroke={palette.frameStroke}
              strokeWidth={palette.isOutlineOnly ? 0.9 : 0.7}
            />

            <HotCocoaMotif palette={palette} x={centerX - 58} y={foldY / 2 - 12} scale={0.78} rotate={-6} />
            <GiftBoxMotif palette={palette} x={centerX + 58} y={foldY / 2 - 14} scale={0.78} rotate={10} />
            <VectorStar
              x={centerX}
              y={foldY / 2 - 58}
              r={10}
              fill={palette.isOutlineOnly ? '#FFFFFF' : palette.accentGold}
              stroke={palette.isOutlineOnly ? palette.ink : 'none'}
              strokeWidth={palette.isOutlineOnly ? 1.2 : 0}
            />

            <text
              x={centerX}
              y={foldY / 2 + 54}
              fill={palette.primaryGreen}
              fontFamily={palette.titleFont}
              fontSize={13}
              fontWeight={700}
              letterSpacing={1.2}
              textAnchor="middle"
            >
              A SPECIAL NORTH POLE FAREWELL
            </text>

            <text
              x={centerX}
              y={foldY / 2 + 74}
              fill={palette.inkMuted}
              fontFamily={palette.bodyFont}
              fontSize={10}
              textAnchor="middle"
            >
              {yearText ? `Memories to keep · ${yearText}` : 'Save this note to remember our holiday fun!'}
            </text>
          </g>

          {/* === CENTER HORIZONTAL FOLD GUIDE === */}
          <line
            x1={16}
            y1={foldY}
            x2={widthPt - 16}
            y2={foldY}
            stroke={palette.guideStroke}
            strokeWidth={0.8}
            strokeDasharray="6 4"
          />
          <text
            x={20}
            y={foldY - 5}
            fill={palette.guideStroke}
            fontFamily={palette.metaFont}
            fontSize={6.5}
          >
            FOLD HERE (PAGE 2 · INSIDE)
          </text>

          {/* === BOTTOM HALF: INSIDE FAREWELL LETTER === */}
          <g>
            <rect
              x={panelSafeX}
              y={foldY + marginPt * 0.6}
              width={panelSafeW}
              height={foldY - marginPt * 1.6}
              rx={6}
              fill="none"
              stroke={palette.frameStroke}
              strokeWidth={palette.isOutlineOnly ? 1 : 0.75}
            />

            {/* Subtle corner holiday accents keeping generous reading whitespace */}
            <CandyCaneMotif
              palette={palette}
              x={panelSafeX + 32}
              y={heightPt - marginPt - 58}
              scale={0.62}
              rotate={-12}
            />
            <CookieMotif
              palette={palette}
              x={widthPt - marginPt - 34}
              y={heightPt - marginPt - 46}
              scale={0.68}
            />
            <VectorStar
              x={widthPt - marginPt - 34}
              y={foldY + marginPt + 24}
              r={8.5}
              rotate={12}
              fill={palette.isOutlineOnly ? '#FFFFFF' : palette.accentGold}
              stroke={palette.isOutlineOnly ? palette.ink : 'none'}
              strokeWidth={palette.isOutlineOnly ? 1.2 : 0}
            />

            {insideHasRecipient ? (
              <text
                x={insideLetterX}
                y={foldY + 52}
                fill={palette.primaryGreen}
                fontFamily={palette.titleFont}
                fontSize={14}
                fontWeight={700}
              >
                {recipientText}
              </text>
            ) : null}

            <g>
              {insideWrapped.lines.map((line, index) => {
                if (line.isParagraphBreak) {
                  insideCursorY += insidePg;
                  return null;
                }
                const yPos = insideCursorY;
                insideCursorY += insideLh;
                return (
                  <text
                    key={index}
                    x={insideLetterX}
                    y={yPos}
                    fill={palette.ink}
                    fontFamily={palette.bodyFont}
                    fontSize={insideFs}
                    fontWeight={400}
                  >
                    {line.text}
                  </text>
                );
              })}
            </g>

            {/* Closing line + Vector Heart */}
            <text
              x={insideLetterX}
              y={insideClosingY}
              fill={palette.primaryRed}
              fontFamily={palette.titleFont}
              fontSize={18.5}
              fontWeight={700}
            >
              {closingText}
            </text>
            <VectorHeart
              x={Math.min(insideLetterX + insideLetterW - 12, insideLetterX + insideClosingApproxW + 14)}
              y={insideClosingY - 5}
              scale={0.98}
              fill={palette.isOutlineOnly ? '#FFFFFF' : palette.primaryRed}
              stroke={palette.isOutlineOnly ? palette.ink : 'none'}
              strokeWidth={palette.isOutlineOnly ? 1.3 : 0}
            />

            {insideHasSig ? (
              <text
                x={insideLetterX}
                y={insideClosingY + 18}
                fill={palette.primaryGreen}
                fontFamily={palette.bodyFont}
                fontSize={11}
                fontWeight={700}
              >
                {signatureLine}
              </text>
            ) : null}
          </g>
        </svg>
      </div>
    </>
  );
}
