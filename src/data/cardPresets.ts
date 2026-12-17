import type {
  CardLayoutId,
  ElfCardFormState,
  PresetId,
  ThemeId,
  ThemeOption,
} from '../types/print';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Crisp black & white line-art edition (great for coloring too)',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#18181B]', 'bg-[#94A3B8]'],
  },
  {
    id: 'classic-cream',
    name: 'Classic Cream Festive',
    description: 'Warm cream stock with jolly vermilion, holly green & honey gold',
    isPro: true,
    swatchClasses: ['bg-[#FBF6EB]', 'bg-[#D94426]', 'bg-[#246B3B]'],
  },
  {
    id: 'north-pole-navy',
    name: 'North Pole Navy & Gold',
    description: 'Midnight polar navy with antique gold & winter spruce accents',
    isPro: true,
    swatchClasses: ['bg-[#FAFBFD]', 'bg-[#162A4A]', 'bg-[#C5963E]'],
  },
  {
    id: 'cozy-gingerbread',
    name: 'Cozy Gingerbread',
    description: 'Warm biscuit paper with cranberry red & spiced caramel tones',
    isPro: true,
    swatchClasses: ['bg-[#FBF2E6]', 'bg-[#A9262E]', 'bg-[#B46934]'],
  },
];

export interface CardVectorPalette {
  sheetBg: string;
  cardBg: string;
  isOutlineOnly: boolean;
  strokeWidth: number;
  ink: string;
  inkMuted: string;
  primaryRed: string;
  primaryGreen: string;
  greenLight: string;
  accentGold: string;
  goldLight: string;
  potBrown: string;
  cocoaDark: string;
  cookieFill: string;
  cookieRim: string;
  cookieChip: string;
  creamWhite: string;
  frameStroke: string;
  guideStroke: string;
  titleFont: string;
  bodyFont: string;
  metaFont: string;
}

export const THEME_PALETTES: Record<ThemeId, CardVectorPalette> = {
  'ink-saver': {
    sheetBg: '#FFFFFF',
    cardBg: '#FFFFFF',
    isOutlineOnly: true,
    strokeWidth: 1.5,
    ink: '#18181B',
    inkMuted: '#52525B',
    primaryRed: '#18181B',
    primaryGreen: '#27272A',
    greenLight: '#FFFFFF',
    accentGold: '#52525B',
    goldLight: '#FFFFFF',
    potBrown: '#FFFFFF',
    cocoaDark: '#E4E4E7',
    cookieFill: '#FFFFFF',
    cookieRim: '#D4D4D8',
    cookieChip: '#27272A',
    creamWhite: '#FFFFFF',
    frameStroke: '#27272A',
    guideStroke: '#94A3B8',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Courier", monospace',
  },
  'classic-cream': {
    sheetBg: '#FBF6EB',
    cardBg: '#FBF6EB',
    isOutlineOnly: false,
    strokeWidth: 0,
    ink: '#221D1A',
    inkMuted: '#6C5E53',
    primaryRed: '#D94426',
    primaryGreen: '#246B3B',
    greenLight: '#3C8C52',
    accentGold: '#E6A229',
    goldLight: '#F4BE49',
    potBrown: '#8C4E2B',
    cocoaDark: '#5B321C',
    cookieFill: '#D48A37',
    cookieRim: '#B97024',
    cookieChip: '#542B16',
    creamWhite: '#FFFDF7',
    frameStroke: '#E4D8C1',
    guideStroke: '#B6A893',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Courier", monospace',
  },
  'north-pole-navy': {
    sheetBg: '#FAFBFD',
    cardBg: '#FAFBFD',
    isOutlineOnly: false,
    strokeWidth: 0,
    ink: '#162A4A',
    inkMuted: '#556987',
    primaryRed: '#B8383B',
    primaryGreen: '#162A4A',
    greenLight: '#28594A',
    accentGold: '#C5963E',
    goldLight: '#DEB45C',
    potBrown: '#7C5840',
    cocoaDark: '#472B1F',
    cookieFill: '#C98F49',
    cookieRim: '#A87131',
    cookieChip: '#3F2418',
    creamWhite: '#FFFFFF',
    frameStroke: '#C5963E',
    guideStroke: '#94A3B8',
    titleFont: '"Times", Georgia, serif',
    bodyFont: '"Times", Georgia, serif',
    metaFont: '"Courier", monospace',
  },
  'cozy-gingerbread': {
    sheetBg: '#FBF2E6',
    cardBg: '#FBF2E6',
    isOutlineOnly: false,
    strokeWidth: 0,
    ink: '#2D1E17',
    inkMuted: '#75594A',
    primaryRed: '#A9262E',
    primaryGreen: '#1F4E3D',
    greenLight: '#336E58',
    accentGold: '#C88433',
    goldLight: '#E0A352',
    potBrown: '#94522D',
    cocoaDark: '#4F2819',
    cookieFill: '#B46934',
    cookieRim: '#8F4E22',
    cookieChip: '#421F12',
    creamWhite: '#FFFBF4',
    frameStroke: '#DFC7AE',
    guideStroke: '#B59B82',
    titleFont: '"Times", Georgia, serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Courier", monospace',
  },
};

export interface CardLayoutOption {
  id: CardLayoutId;
  label: string;
  shortLabel: string;
  pages: number;
  summary: string;
}

export const CARD_LAYOUT_OPTIONS: CardLayoutOption[] = [
  {
    id: 'full-page',
    label: 'Full-Page Letter',
    shortLabel: 'Full Page',
    pages: 1,
    summary: '1 sheet · Full-size farewell keepsake letter',
  },
  {
    id: 'two-up-5x7',
    label: '2-Up 5×7" Cards',
    shortLabel: '2-Up 5×7"',
    pages: 1,
    summary: '1 sheet · Two exact 5×7 in cards with trim guides',
  },
  {
    id: 'folded-card',
    label: 'Half-Fold Card',
    shortLabel: 'Half-Fold',
    pages: 2,
    summary: '2 pages · Illustrated front cover + inside letter',
  },
];

export interface MessagePreset {
  id: Exclude<PresetId, 'custom'>;
  name: string;
  tagline: string;
  headlineTop: string;
  headlineMid: string;
  headlineMain: string;
  recipient: string;
  messageBody: string;
  closingLine: string;
}

export const MESSAGE_PRESETS: MessagePreset[] = [
  {
    id: 'classic-elf',
    name: 'Classic Playful Elf',
    tagline: 'Playful Christmas Eve goodbye',
    headlineTop: 'GOODBYE',
    headlineMid: 'FROM YOUR',
    headlineMain: 'ELF!',
    recipient: '',
    messageBody:
      "We had so much fun together this year! You made me laugh, smile, and believe in magic. I might have stirred up a little trouble, sneaked a few treats, and left a bit of mess—but that's part of elfing around!\n\nI'm off to help Santa get ready for a big night, so I have to say goodbye for now. Keep being kind, brave, and your amazing self!\n\nI'll be watching and can't wait to return next year! Dream big and be good (most of the time)!",
    closingLine: 'See you soon!',
  },
  {
    id: 'friends-family',
    name: 'Friends & Family',
    tagline: 'Warm holiday wishes for loved ones',
    headlineTop: 'HAPPY HOLIDAYS',
    headlineMid: 'FROM YOUR',
    headlineMain: 'ELF!',
    recipient: 'Dear Friends & Family,',
    messageBody:
      "Sending big North Pole hugs and warm holiday cheer your way! Thank you for filling this season with laughter, kindness, and cozy memories.\n\nSanta's sleigh is packed and it's time for me to head back to the workshop. Wishing your home peace, joy, and sweet holiday treats all winter long.\n\nMay the new year bring bright adventures and happy moments to everyone you love!",
    closingLine: 'Warmest wishes!',
  },
  {
    id: 'little-ones',
    name: 'Little Ones',
    tagline: 'Short & sweet for younger kids',
    headlineTop: 'GOODBYE',
    headlineMid: 'FROM YOUR',
    headlineMain: 'ELF!',
    recipient: 'Dear Sweet Friend,',
    messageBody:
      "Thank you for being my best holiday buddy this year! I loved playing hide-and-seek and watching you share so many big smiles.\n\nTonight I'm flying back with Santa to help deliver presents around the world. Be sweet, listen well, and dream of snowy magic tonight.\n\nI'll be back next December for even more fun!",
    closingLine: 'Love you lots!',
  },
];

export const DEFAULT_FORM_STATE: ElfCardFormState = {
  layout: 'full-page',
  paperSize: 'letter',
  themeId: 'classic-cream',
  presetId: 'classic-elf',
  headlineTop: MESSAGE_PRESETS[0].headlineTop,
  headlineMid: MESSAGE_PRESETS[0].headlineMid,
  headlineMain: MESSAGE_PRESETS[0].headlineMain,
  recipient: MESSAGE_PRESETS[0].recipient,
  messageBody: MESSAGE_PRESETS[0].messageBody,
  closingLine: MESSAGE_PRESETS[0].closingLine,
  elfName: '',
  holidayYear: '',
};

/**
 * Character-width-aware word wrapper for pure SVG <text> blocks.
 * Never overflows maxWidthPt and preserves explicit paragraph breaks.
 */
function estimateCharUnits(char: string): number {
  if ('ilI.,!|:;\'"` '.includes(char)) return 0.34;
  if ('fjrt()-'.includes(char)) return 0.42;
  if ('mwMW@%#&'.includes(char)) return 0.86;
  if (char >= 'A' && char <= 'Z') return 0.68;
  return 0.56;
}

function estimateWordWidthPt(word: string, fontSize: number, isSerif: boolean): number {
  const serifFactor = isSerif ? 0.96 : 1.02;
  let units = 0;
  for (let i = 0; i < word.length; i += 1) {
    units += estimateCharUnits(word[i]);
  }
  return units * fontSize * serifFactor;
}

export interface WrappedLine {
  text: string;
  isParagraphBreak?: boolean;
}

export function wrapSvgParagraphs(
  rawText: string,
  maxWidthPt: number,
  fontSize: number,
  isSerif: boolean,
  maxLines: number
): WrappedLine[] {
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return [];
  }

  const rawParagraphs = normalized.split(/\n+/);
  const result: WrappedLine[] = [];
  const spaceWidth = estimateWordWidthPt(' ', fontSize, isSerif);

  for (let pIndex = 0; pIndex < rawParagraphs.length; pIndex += 1) {
    const paragraph = rawParagraphs[pIndex].trim();
    if (!paragraph) continue;

    if (result.length > 0) {
      result.push({ text: '', isParagraphBreak: true });
    }

    const words = paragraph.split(/\s+/);
    let currentLine = '';
    let currentWidth = 0;

    for (const word of words) {
      const wordW = estimateWordWidthPt(word, fontSize, isSerif);
      if (!currentLine) {
        currentLine = word;
        currentWidth = wordW;
      } else if (currentWidth + spaceWidth + wordW <= maxWidthPt) {
        currentLine = `${currentLine} ${word}`;
        currentWidth += spaceWidth + wordW;
      } else {
        result.push({ text: currentLine });
        currentLine = word;
        currentWidth = wordW;
      }
    }

    if (currentLine) {
      result.push({ text: currentLine });
    }
  }

  if (result.length <= maxLines) {
    return result;
  }

  const trimmed = result.slice(0, maxLines);
  for (let i = trimmed.length - 1; i >= 0; i -= 1) {
    if (!trimmed[i].isParagraphBreak && trimmed[i].text) {
      const base = trimmed[i].text.replace(/[.,!?;:\s]+$/, '');
      trimmed[i] = { text: `${base}...` };
      break;
    }
  }
  return trimmed;
}

export function clampSingleLine(text: string, maxChars: number): string {
  const cleaned = text.trim();
  if (cleaned.length <= maxChars) {
    return cleaned;
  }
  return `${cleaned.slice(0, maxChars - 1).trimEnd()}...`;
}
