import React from 'react';
import type { CardVectorPalette } from '../data/cardPresets';

interface MotifProps {
  palette: CardVectorPalette;
  x?: number;
  y?: number;
  scale?: number;
  rotate?: number;
}

function buildTransform(x = 0, y = 0, scale = 1, rotate = 0): string {
  const parts: string[] = [];
  if (x !== 0 || y !== 0) parts.push(`translate(${x}, ${y})`);
  if (rotate !== 0) parts.push(`rotate(${rotate})`);
  if (scale !== 1) parts.push(`scale(${scale})`);
  return parts.join(' ');
}

/** 5-point crisp vector star */
export function VectorStar({
  x = 0,
  y = 0,
  r = 10,
  fill,
  stroke = 'none',
  strokeWidth = 0,
  rotate = 0,
}: {
  x?: number;
  y?: number;
  r?: number;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
  rotate?: number;
}) {
  const inner = r * 0.44;
  const pts: string[] = [];
  for (let i = 0; i < 10; i += 1) {
    const angle = (-Math.PI / 2) + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? r : inner;
    pts.push(`${(Math.cos(angle) * rad).toFixed(2)},${(Math.sin(angle) * rad).toFixed(2)}`);
  }
  return (
    <polygon
      points={pts.join(' ')}
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
      transform={buildTransform(x, y, 1, rotate)}
    />
  );
}

/** Classic rounded heart beside closing line */
export function VectorHeart({
  x = 0,
  y = 0,
  scale = 1,
  fill,
  stroke = 'none',
  strokeWidth = 0,
}: {
  x?: number;
  y?: number;
  scale?: number;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
}) {
  return (
    <path
      d="M 0 5 C -2 1 -8 -1 -8 -5.5 C -8 -9 -4.8 -11 -2 -10 C -0.8 -9.5 0 -8.2 0 -7.2 C 0 -8.2 0.8 -9.5 2 -10 C 4.8 -11 8 -9 8 -5.5 C 8 -1 2 1 0 5 Z"
      fill={fill}
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
      transform={buildTransform(x, y, scale, 0)}
    />
  );
}

/** Playful 3-stroke burst ticks */
export function BurstLines({
  x = 0,
  y = 0,
  rotate = 0,
  scale = 1,
  stroke,
}: {
  x?: number;
  y?: number;
  rotate?: number;
  scale?: number;
  stroke: string;
}) {
  return (
    <g transform={buildTransform(x, y, scale, rotate)}>
      <line x1={0} y1={-10} x2={-5} y2={-17} stroke={stroke} strokeWidth={2.4} strokeLinecap="round" />
      <line x1={-3} y1={-1} x2={-12} y2={-4} stroke={stroke} strokeWidth={2.4} strokeLinecap="round" />
      <line x1={-2} y1={8} x2={-10} y2={11} stroke={stroke} strokeWidth={2.4} strokeLinecap="round" />
    </g>
  );
}

/** Playful curly loop flourish next to "ELF!" */
export function CurlySwirl({
  x = 0,
  y = 0,
  scale = 1,
  stroke,
}: {
  x?: number;
  y?: number;
  scale?: number;
  stroke: string;
}) {
  return (
    <path
      d="M 0 6 C 12 10 24 4 24 -4 C 24 -10 17 -10 16 -4 C 15 4 27 12 42 8 C 52 5 57 -2 54 -8 C 51 -13 44 -10 46 -4 C 48 2 58 6 68 2"
      fill="none"
      stroke={stroke}
      strokeWidth={2.2}
      strokeLinecap="round"
      transform={buildTransform(x, y, scale, 0)}
    />
  );
}

/** 1. Pointed Elf Hat with zigzag brim & pom-pom (top-right motif) */
export function ElfHatMotif({ palette, x = 0, y = 0, scale = 1, rotate = 0 }: MotifProps) {
  const outline = palette.isOutlineOnly ? palette.ink : 'none';
  const sw = palette.isOutlineOnly ? 1.7 : 0;

  return (
    <g transform={buildTransform(x, y, scale, rotate)}>
      {/* Main curved green cone */}
      <path
        d="M -38 14 C -30 -18 -8 -44 24 -42 C 42 -40 48 -28 46 -18 C 38 -25 28 -22 24 -10 C 20 2 22 14 26 24 Z"
        fill={palette.isOutlineOnly ? '#FFFFFF' : palette.primaryGreen}
        stroke={outline}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      {/* Subtle inner highlight fold on colored themes */}
      {!palette.isOutlineOnly ? (
        <path
          d="M -22 10 C -15 -14 0 -30 20 -33 C 10 -22 6 -8 10 16 Z"
          fill={palette.greenLight}
          opacity={0.45}
        />
      ) : null}
      {/* Zigzag red/accent cuff brim */}
      <path
        d="M -45 24 L -39 4 L -24 17 L -9 3 L 7 18 L 22 7 L 35 28 C 12 36 -18 35 -45 24 Z"
        fill={palette.isOutlineOnly ? '#FFFFFF' : palette.primaryRed}
        stroke={outline}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      {/* Pom-pom at hat tip */}
      <circle
        cx={46}
        cy={-16}
        r={9}
        fill={palette.isOutlineOnly ? '#FFFFFF' : palette.accentGold}
        stroke={outline}
        strokeWidth={sw}
      />
      {!palette.isOutlineOnly ? (
        <circle cx={43.5} cy={-18.5} r={3} fill={palette.goldLight} />
      ) : null}
    </g>
  );
}

/** 2. Wrapped Gift Box with ribbon & plump bow (upper-right motif) */
export function GiftBoxMotif({ palette, x = 0, y = 0, scale = 1, rotate = 14 }: MotifProps) {
  const outline = palette.isOutlineOnly ? palette.ink : 'none';
  const sw = palette.isOutlineOnly ? 1.6 : 0;

  return (
    <g transform={buildTransform(x, y, scale, rotate)}>
      {/* Box body */}
      <rect
        x={-40}
        y={-18}
        width={80}
        height={66}
        rx={5}
        fill={palette.isOutlineOnly ? '#FFFFFF' : palette.accentGold}
        stroke={outline}
        strokeWidth={sw}
      />
      {/* Right-edge shade strip */}
      {!palette.isOutlineOnly ? (
        <rect x={28} y={-18} width={12} height={66} rx={3} fill={palette.cookieRim} opacity={0.35} />
      ) : null}
      {/* Lid overhang */}
      <rect
        x={-44}
        y={-32}
        width={88}
        height={18}
        rx={4}
        fill={palette.isOutlineOnly ? '#FFFFFF' : palette.goldLight}
        stroke={outline}
        strokeWidth={sw}
      />
      {/* Horizontal ribbon */}
      <rect
        x={-40}
        y={8}
        width={80}
        height={11}
        fill={palette.isOutlineOnly ? '#E4E4E7' : palette.primaryGreen}
        stroke={outline}
        strokeWidth={palette.isOutlineOnly ? 1.2 : 0}
      />
      {/* Vertical ribbon across box & lid */}
      <rect
        x={-7.5}
        y={-32}
        width={15}
        height={80}
        fill={palette.isOutlineOnly ? '#E4E4E7' : palette.primaryGreen}
        stroke={outline}
        strokeWidth={palette.isOutlineOnly ? 1.2 : 0}
      />
      {/* Bow left loop */}
      <path
        d="M -2 -32 C -18 -56 -40 -48 -32 -34 C -26 -26 -10 -28 -2 -32 Z"
        fill={palette.isOutlineOnly ? '#FFFFFF' : palette.primaryGreen}
        stroke={outline}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      {/* Bow right loop */}
      <path
        d="M 2 -32 C 18 -56 40 -48 32 -34 C 26 -26 10 -28 2 -32 Z"
        fill={palette.isOutlineOnly ? '#FFFFFF' : palette.greenLight}
        stroke={outline}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      {/* Bow center knot */}
      <circle
        cx={0}
        cy={-32}
        r={7}
        fill={palette.isOutlineOnly ? '#FFFFFF' : palette.primaryGreen}
        stroke={outline}
        strokeWidth={sw}
      />
    </g>
  );
}

/** 3. Hot Cocoa Mug with marshmallows, striped straw & smiling star (mid-right motif) */
export function HotCocoaMotif({ palette, x = 0, y = 0, scale = 1, rotate = 4 }: MotifProps) {
  const outline = palette.isOutlineOnly ? palette.ink : 'none';
  const sw = palette.isOutlineOnly ? 1.6 : 0;

  return (
    <g transform={buildTransform(x, y, scale, rotate)}>
      {/* Mug handle */}
      <path
        d="M 32 -12 C 54 -14 54 22 30 22"
        fill="none"
        stroke={palette.isOutlineOnly ? palette.ink : palette.primaryGreen}
        strokeWidth={palette.isOutlineOnly ? 6 : 9}
        strokeLinecap="round"
      />
      {palette.isOutlineOnly ? (
        <path
          d="M 32 -12 C 54 -14 54 22 30 22"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth={3}
          strokeLinecap="round"
        />
      ) : null}

      {/* Mug body */}
      <path
        d="M -36 -24 L 36 -24 L 33 26 C 32 39 18 44 0 44 C -18 44 -32 39 -33 26 Z"
        fill={palette.isOutlineOnly ? '#FFFFFF' : palette.primaryGreen}
        stroke={outline}
        strokeWidth={sw}
        strokeLinejoin="round"
      />

      {/* Cocoa rim & liquid surface */}
      <ellipse
        cx={0}
        cy={-24}
        rx={36}
        ry={12}
        fill={palette.isOutlineOnly ? '#FFFFFF' : palette.creamWhite}
        stroke={outline}
        strokeWidth={sw}
      />
      <ellipse
        cx={0}
        cy={-24}
        rx={31}
        ry={9}
        fill={palette.cocoaDark}
        stroke={palette.isOutlineOnly ? palette.ink : 'none'}
        strokeWidth={palette.isOutlineOnly ? 1.1 : 0}
      />

      {/* Striped straw poking up-right (pure vector segments, zero clipPath) */}
      <g transform="translate(15, -24) rotate(18)">
        <rect
          x={-4.5}
          y={-38}
          width={9}
          height={40}
          rx={2}
          fill={palette.creamWhite}
          stroke={palette.isOutlineOnly ? palette.ink : palette.primaryRed}
          strokeWidth={1.1}
        />
        <polygon points="-4.5,-32 4.5,-35 4.5,-29 -4.5,-26" fill={palette.primaryRed} />
        <polygon points="-4.5,-21 4.5,-24 4.5,-18 -4.5,-15" fill={palette.primaryRed} />
        <polygon points="-4.5,-10 4.5,-13 4.5,-7 -4.5,-4" fill={palette.primaryRed} />
      </g>

      {/* Three floating marshmallows */}
      <rect
        x={-21}
        y={-30}
        width={12}
        height={9}
        rx={2.5}
        fill={palette.creamWhite}
        stroke={palette.isOutlineOnly ? palette.ink : palette.cocoaDark}
        strokeWidth={0.9}
        transform="rotate(-8, -15, -25)"
      />
      <rect
        x={-6}
        y={-33}
        width={12}
        height={9}
        rx={2.5}
        fill={palette.creamWhite}
        stroke={palette.isOutlineOnly ? palette.ink : palette.cocoaDark}
        strokeWidth={0.9}
        transform="rotate(6, 0, -28)"
      />
      <rect
        x={2}
        y={-25}
        width={11}
        height={8.5}
        rx={2.5}
        fill={palette.creamWhite}
        stroke={palette.isOutlineOnly ? palette.ink : palette.cocoaDark}
        strokeWidth={0.9}
        transform="rotate(-10, 7, -21)"
      />

      {/* Cute smiling white star on mug front */}
      <VectorStar
        x={-2}
        y={12}
        r={18}
        fill={palette.creamWhite}
        stroke={palette.isOutlineOnly ? palette.ink : 'none'}
        strokeWidth={palette.isOutlineOnly ? 1.3 : 0}
      />
      <circle cx={-6} cy={10} r={1.6} fill={palette.ink} />
      <circle cx={2} cy={10} r={1.6} fill={palette.ink} />
      <path
        d="M -6 14.5 Q -2 18 2 14.5"
        fill="none"
        stroke={palette.ink}
        strokeWidth={1.4}
        strokeLinecap="round"
      />
    </g>
  );
}

/** 4. Striped Elf Stockings & Curly-Toed Elf Boots (lower-right motif) */
export function ElfBootsMotif({ palette, x = 0, y = 0, scale = 1, rotate = 0 }: MotifProps) {
  const outline = palette.isOutlineOnly ? palette.ink : 'none';
  const sw = palette.isOutlineOnly ? 1.5 : 0;

  const renderSingleBoot = (flipX: number, tx: number, ty: number, rot: number) => (
    <g transform={`translate(${tx}, ${ty}) rotate(${rot}) scale(${flipX}, 1)`}>
      {/* Striped stocking leg */}
      <rect
        x={-13}
        y={-56}
        width={26}
        height={58}
        rx={3}
        fill={palette.creamWhite}
        stroke={palette.isOutlineOnly ? palette.ink : palette.primaryRed}
        strokeWidth={palette.isOutlineOnly ? 1.4 : 0.8}
      />
      {/* Crisp horizontal stripes (pure vector rects) */}
      <rect x={-13} y={-49} width={26} height={8} fill={palette.primaryRed} />
      <rect x={-13} y={-33} width={26} height={8} fill={palette.primaryRed} />
      <rect x={-13} y={-17} width={26} height={8} fill={palette.primaryRed} />
      {/* Top cuff */}
      <rect
        x={-16}
        y={-61}
        width={32}
        height={8}
        rx={3.5}
        fill={palette.isOutlineOnly ? '#FFFFFF' : palette.primaryRed}
        stroke={outline}
        strokeWidth={sw}
      />
      {/* Curly-toed elf shoe */}
      <path
        d="M -15 -4 L -6 4 L 3 -5 L 14 4 L 18 -2 L 22 18 C 22 30 8 34 -10 34 C -28 34 -44 26 -46 11 C -47 1 -39 -5 -33 -1 C -29 2 -31 10 -24 11 C -18 11 -16 5 -15 -4 Z"
        fill={palette.isOutlineOnly ? '#FFFFFF' : palette.primaryGreen}
        stroke={outline}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      {/* Jingle bell on curled toe */}
      <circle
        cx={-37}
        cy={-2}
        r={5.5}
        fill={palette.isOutlineOnly ? '#FFFFFF' : palette.primaryRed}
        stroke={outline}
        strokeWidth={sw}
      />
      {/* Cute little shoe highlight dot */}
      <circle
        cx={-10}
        cy={19}
        r={2.5}
        fill={palette.isOutlineOnly ? palette.ink : palette.goldLight}
      />
    </g>
  );

  return (
    <g transform={buildTransform(x, y, scale, rotate)}>
      {renderSingleBoot(1, -24, 0, 8)}
      {renderSingleBoot(-1, 30, 12, -10)}
    </g>
  );
}

/** 5. Chocolate Chip Cookie (bottom-right motif) */
export function CookieMotif({ palette, x = 0, y = 0, scale = 1 }: MotifProps) {
  const outline = palette.isOutlineOnly ? palette.ink : 'none';
  const sw = palette.isOutlineOnly ? 1.6 : 0;

  return (
    <g transform={buildTransform(x, y, scale, 0)}>
      <circle
        cx={0}
        cy={0}
        r={28}
        fill={palette.cookieFill}
        stroke={outline}
        strokeWidth={sw}
      />
      <circle
        cx={0}
        cy={0}
        r={22}
        fill="none"
        stroke={palette.cookieRim}
        strokeWidth={1.6}
        strokeDasharray="6 4"
      />
      <circle cx={-10} cy={-10} r={3.6} fill={palette.cookieChip} />
      <circle cx={8} cy={-12} r={3.2} fill={palette.cookieChip} />
      <circle cx={14} cy={1} r={3.8} fill={palette.cookieChip} />
      <circle cx={-2} cy={2} r={3.2} fill={palette.cookieChip} />
      <circle cx={-13} cy={8} r={3.4} fill={palette.cookieChip} />
      <circle cx={5} cy={14} r={3.6} fill={palette.cookieChip} />
      <circle cx={-4} cy={17} r={2.4} fill={palette.cookieChip} />
    </g>
  );
}

/** 6. Potted Christmas Tree with ornaments & star topper (mid-left motif) */
export function PottedTreeMotif({ palette, x = 0, y = 0, scale = 1 }: MotifProps) {
  const outline = palette.isOutlineOnly ? palette.ink : 'none';
  const sw = palette.isOutlineOnly ? 1.6 : 0;

  return (
    <g transform={buildTransform(x, y, scale, 0)}>
      {/* Trunk */}
      <rect
        x={-7}
        y={42}
        width={14}
        height={14}
        fill={palette.isOutlineOnly ? '#FFFFFF' : palette.cocoaDark}
        stroke={outline}
        strokeWidth={sw}
      />
      {/* Tapered pot */}
      <polygon
        points="-21,54 21,54 15,84 -15,84"
        fill={palette.potBrown}
        stroke={outline}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      <rect
        x={-23}
        y={50}
        width={46}
        height={9}
        rx={3}
        fill={palette.potBrown}
        stroke={outline}
        strokeWidth={sw}
      />

      {/* Bottom tier */}
      <path
        d="M 0 -22 L 42 44 C 28 49 14 48 0 46 C -14 48 -28 49 -42 44 Z"
        fill={palette.isOutlineOnly ? '#FFFFFF' : palette.primaryGreen}
        stroke={outline}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      {/* Middle tier */}
      <path
        d="M 0 -54 L 34 10 C 22 15 10 14 0 12 C -10 14 -22 15 -34 10 Z"
        fill={palette.isOutlineOnly ? '#FFFFFF' : palette.greenLight}
        stroke={outline}
        strokeWidth={sw}
        strokeLinejoin="round"
      />
      {/* Top tier */}
      <path
        d="M 0 -84 L 24 -26 C 14 -22 7 -23 0 -24 C -7 -23 -14 -22 -24 -26 Z"
        fill={palette.isOutlineOnly ? '#FFFFFF' : palette.primaryGreen}
        stroke={outline}
        strokeWidth={sw}
        strokeLinejoin="round"
      />

      {/* Ornaments */}
      <circle cx={-6} cy={-44} r={3.6} fill={palette.isOutlineOnly ? '#FFFFFF' : palette.primaryRed} stroke={outline} strokeWidth={palette.isOutlineOnly ? 1.2 : 0} />
      <circle cx={9} cy={-36} r={3.2} fill={palette.isOutlineOnly ? '#FFFFFF' : palette.accentGold} stroke={outline} strokeWidth={palette.isOutlineOnly ? 1.2 : 0} />
      <circle cx={-12} cy={-10} r={3.8} fill={palette.isOutlineOnly ? '#FFFFFF' : palette.accentGold} stroke={outline} strokeWidth={palette.isOutlineOnly ? 1.2 : 0} />
      <circle cx={4} cy={-4} r={4} fill={palette.isOutlineOnly ? '#FFFFFF' : palette.primaryRed} stroke={outline} strokeWidth={palette.isOutlineOnly ? 1.2 : 0} />
      <circle cx={18} cy={4} r={3.2} fill={palette.isOutlineOnly ? '#FFFFFF' : palette.accentGold} stroke={outline} strokeWidth={palette.isOutlineOnly ? 1.2 : 0} />
      <circle cx={-18} cy={24} r={4} fill={palette.isOutlineOnly ? '#FFFFFF' : palette.primaryRed} stroke={outline} strokeWidth={palette.isOutlineOnly ? 1.2 : 0} />
      <circle cx={0} cy={28} r={3.5} fill={palette.isOutlineOnly ? '#FFFFFF' : palette.accentGold} stroke={outline} strokeWidth={palette.isOutlineOnly ? 1.2 : 0} />
      <circle cx={20} cy={26} r={4} fill={palette.isOutlineOnly ? '#FFFFFF' : palette.primaryRed} stroke={outline} strokeWidth={palette.isOutlineOnly ? 1.2 : 0} />

      {/* Star topper */}
      <VectorStar
        x={0}
        y={-90}
        r={13}
        fill={palette.isOutlineOnly ? '#FFFFFF' : palette.accentGold}
        stroke={outline}
        strokeWidth={sw}
      />
    </g>
  );
}

/** 7. Striped Candy Cane (lower-left motif, zero clipPath for 100% svg2pdf.js fidelity) */
export function CandyCaneMotif({ palette, x = 0, y = 0, scale = 1, rotate = -14 }: MotifProps) {
  return (
    <g transform={buildTransform(x, y, scale, rotate)}>
      {/* Outer outline on Ink Saver */}
      {palette.isOutlineOnly ? (
        <path
          d="M 16 -24 C 16 -44 -14 -44 -14 -22 L -14 54"
          fill="none"
          stroke={palette.ink}
          strokeWidth={17}
          strokeLinecap="round"
        />
      ) : null}
      {/* Base cream cane body */}
      <path
        d="M 16 -24 C 16 -44 -14 -44 -14 -22 L -14 54"
        fill="none"
        stroke={palette.creamWhite}
        strokeWidth={14}
        strokeLinecap="round"
      />
      {/* Crisp dashed red stripe overlay following the exact cane curve */}
      <path
        d="M 16 -24 C 16 -44 -14 -44 -14 -22 L -14 54"
        fill="none"
        stroke={palette.primaryRed}
        strokeWidth={13.5}
        strokeDasharray="7.5 8.5"
        strokeLinecap="butt"
      />
      {/* Rounded end caps in red */}
      <circle cx={16} cy={-24} r={6.5} fill={palette.primaryRed} />
      <circle cx={-14} cy={54} r={6.5} fill={palette.primaryRed} />
    </g>
  );
}

/** 8. North Pole Express Circular Postmark Stamp (used on Half-Fold Back Cover) */
export function NorthPolePostmark({
  palette,
  x = 0,
  y = 0,
  year,
}: {
  palette: CardVectorPalette;
  x?: number;
  y?: number;
  year?: string;
}) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <circle
        cx={0}
        cy={0}
        r={54}
        fill="none"
        stroke={palette.primaryRed}
        strokeWidth={1.8}
        strokeDasharray="4 3"
      />
      <circle
        cx={0}
        cy={0}
        r={46}
        fill="none"
        stroke={palette.primaryGreen}
        strokeWidth={1}
      />
      <ElfHatMotif palette={palette} x={-2} y={-10} scale={0.42} rotate={8} />
      <text
        x={0}
        y={15}
        fill={palette.primaryGreen}
        fontFamily={palette.titleFont}
        fontSize={8}
        fontWeight={700}
        letterSpacing={1.2}
        textAnchor="middle"
      >
        NORTH POLE
      </text>
      <text
        x={0}
        y={26}
        fill={palette.primaryRed}
        fontFamily={palette.metaFont}
        fontSize={7}
        fontWeight={700}
        letterSpacing={0.8}
        textAnchor="middle"
      >
        ELF EXPRESS
      </text>
      {year ? (
        <text
          x={0}
          y={37}
          fill={palette.inkMuted}
          fontFamily={palette.metaFont}
          fontSize={6.5}
          textAnchor="middle"
        >
          {year}
        </text>
      ) : null}
    </g>
  );
}
