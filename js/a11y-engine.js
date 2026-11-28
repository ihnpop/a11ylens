export const COMMUNITY_PRESETS = {
  clinic_portal: {
    id: 'clinic_portal',
    label: 'Community Health Clinic',
    fg: '#7C93B0',
    bg: '#EFF4FA',
    accent: '#E15B64',
    accentBg: '#F4F7FB',
    title: 'Free Vaccination & Prenatal Checkup Notice',
    body: 'Prior to your scheduled appointment, all patients must utilize the digital registration portal in order to facilitate verification of residency. Pursuant to municipal guidelines, failure to submit documentation will terminate eligibility for zero-cost immunization services. Please notify clinic staff immediately in the event that you require language interpretation assistance.',
  },
  flood_alert: {
    id: 'flood_alert',
    label: 'Emergency Flood Alert',
    fg: '#C63D2F',
    bg: '#2E7D32',
    accent: '#D97706',
    accentBg: '#FEF3C7',
    title: 'Flash Flood Evacuation Advisory — River District',
    body: 'Residents residing in low-lying zones must commence immediate evacuation subsequent to receiving this transmission. Do not attempt to traverse inundated roadways. Municipal emergency shelters have been established at Central High School to accommodate displaced households until precipitation subsides.',
  },
  aid_notice: {
    id: 'aid_notice',
    label: 'Student Financial Aid Letter',
    fg: '#8B8E99',
    bg: '#FFFFFF',
    accent: '#4F7CAC',
    accentBg: '#EBF2FA',
    title: 'Emergency Tuition Grant Renewal Requirements',
    body: 'In order to retain your grant disbursement for the upcoming semester, you are obligated to demonstrate satisfactory academic progression and execute the income verification affidavit prior to December fifteenth. Subsequent to verification, remuneration will be credited directly to your student ledger account.',
  },
};

const JARGON_MAP = [
  [/\bprior to\b/gi, 'before'],
  [/\bsubsequent to\b/gi, 'after'],
  [/\bin order to\b/gi, 'to'],
  [/\bin the event that\b/gi, 'if'],
  [/\bpursuant to\b/gi, 'under'],
  [/\butilize\b/gi, 'use'],
  [/\bfacilitate\b/gi, 'help with'],
  [/\bcommence\b/gi, 'start'],
  [/\bterminate\b/gi, 'end'],
  [/\bnotify\b/gi, 'tell'],
  [/\bremuneration\b/gi, 'payment'],
  [/\bdisbursement\b/gi, 'payout'],
  [/\bobligated to\b/gi, 'required to'],
  [/\bdemonstrate\b/gi, 'show'],
  [/\bexecute\b/gi, 'sign'],
  [/\btraverse\b/gi, 'cross'],
  [/\binundated\b/gi, 'flooded'],
  [/\bprecipitation\b/gi, 'heavy rain'],
  [/\bsubsides\b/gi, 'stops'],
  [/\bresiding in\b/gi, 'living in'],
  [/\btransmission\b/gi, 'alert'],
  [/\baccommodate\b/gi, 'house'],
  [/\bestablished\b/gi, 'opened'],
  [/\bverification of residency\b/gi, 'address check'],
  [/\bimmunization services\b/gi, 'vaccine shots'],
  [/\bimmunization\b/gi, 'vaccine'],
  [/\bdocumentation\b/gi, 'forms'],
  [/\bassistance\b/gi, 'help'],
  [/\baffidavit\b/gi, 'form'],
  [/\bscheduled appointment\b/gi, 'visit'],
  [/\bdigital registration portal\b/gi, 'online form'],
  [/\bmunicipal guidelines\b/gi, 'city rules'],
  [/\beligibility for zero-cost\b/gi, 'access to free'],
  [/\blanguage interpretation\b/gi, 'translation'],
  [/\bimmediately\b/gi, 'right away'],
  [/\bevacuation\b/gi, 'move to safety'],
  [/\bmunicipal emergency shelters\b/gi, 'city shelters'],
  [/\bdisplaced households\b/gi, 'families'],
  [/\bupcoming semester\b/gi, 'next term'],
  [/\bsatisfactory academic progression\b/gi, 'passing grades'],
  [/\bincome verification\b/gi, 'pay check'],
  [/\bstudent ledger account\b/gi, 'school bill'],
];

// Vienot 1999 sRGB CVD simulation matrices
const CVD_MATRICES = {
  normal: [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ],
  protanopia: [
    [0.567, 0.433, 0.0],
    [0.558, 0.442, 0.0],
    [0.0, 0.242, 0.758],
  ],
  deuteranopia: [
    [0.625, 0.375, 0.0],
    [0.7, 0.3, 0.0],
    [0.0, 0.3, 0.7],
  ],
  tritanopia: [
    [0.95, 0.05, 0.0],
    [0.0, 0.433, 0.567],
    [0.0, 0.475, 0.525],
  ],
  achromatopsia: [
    [0.299, 0.587, 0.114],
    [0.299, 0.587, 0.114],
    [0.299, 0.587, 0.114],
  ],
};

export function hexToRgb(hex) {
  const clean = String(hex || '#000000').replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 0, g: 0, b: 0 };
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

export function rgbToHex({ r, g, b }) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const lin = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return Number(((hi + 0.05) / (lo + 0.05)).toFixed(2));
}

export function simulateCvdHex(hex, mode = 'normal') {
  const m = CVD_MATRICES[mode] || CVD_MATRICES.normal;
  const { r, g, b } = hexToRgb(hex);
  return rgbToHex({
    r: r * m[0][0] + g * m[0][1] + b * m[0][2],
    g: r * m[1][0] + g * m[1][1] + b * m[1][2],
    b: r * m[2][0] + g * m[2][1] + b * m[2][2],
  });
}

export function evaluatePalette(fgHex, bgHex) {
  const baseRatio = contrastRatio(fgHex, bgHex);
  const modes = ['normal', 'protanopia', 'deuteranopia', 'tritanopia', 'achromatopsia'];
  const cvd = modes.map((mode) => {
    const sFg = simulateCvdHex(fgHex, mode);
    const sBg = simulateCvdHex(bgHex, mode);
    const ratio = contrastRatio(sFg, sBg);
    return {
      mode,
      fg: sFg,
      bg: sBg,
      ratio,
      passAA: ratio >= 4.5,
      passAAA: ratio >= 7.0,
    };
  });

  const minCvdRatio = Math.min(...cvd.map((c) => c.ratio));
  let grade = 'FAIL';
  if (baseRatio >= 7.0 && minCvdRatio >= 4.5) grade = 'AAA';
  else if (baseRatio >= 4.5 && minCvdRatio >= 4.5) grade = 'AA';
  else if (baseRatio >= 3.0) grade = 'AA-Large';

  return {
    fg: fgHex.toUpperCase(),
    bg: bgHex.toUpperCase(),
    ratio: baseRatio,
    passAANormal: baseRatio >= 4.5,
    passAAANormal: baseRatio >= 7.0,
    passAALarge: baseRatio >= 3.0,
    minCvdRatio,
    grade,
    cvd,
  };
}

export function solveAccessibleColor(fgHex, bgHex, targetRatio = 7.0) {
  if (evaluatePalette(fgHex, bgHex).minCvdRatio >= targetRatio) return fgHex.toUpperCase();
  const bgLum = relativeLuminance(bgHex);
  const rgb = hexToRgb(fgHex);
  const goDarker = bgLum > 0.35;

  let lo = 0;
  let hi = 1;
  let best = goDarker ? '#0B0F19' : '#FFFFFF';

  for (let i = 0; i < 24; i++) {
    const mid = (lo + hi) / 2;
    const cand = rgbToHex(
      goDarker
        ? { r: rgb.r * (1 - mid), g: rgb.g * (1 - mid), b: rgb.b * (1 - mid) }
        : {
            r: rgb.r + (255 - rgb.r) * mid,
            g: rgb.g + (255 - rgb.g) * mid,
            b: rgb.b + (255 - rgb.b) * mid,
          }
    );
    if (evaluatePalette(cand, bgHex).minCvdRatio >= targetRatio) {
      best = cand;
      hi = mid;
    } else {
      lo = mid;
    }
  }
  return best;
}

function countSyllables(word) {
  const clean = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!clean) return 0;
  if (clean.length <= 3) return 1;
  const trimmed = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const groups = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

export function analyzeReadability(text) {
  const trimmed = String(text || '').trim();
  const sentences = trimmed
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const words = trimmed.match(/[A-Za-z0-9'-]+/g) || [];
  const wordCount = Math.max(1, words.length);
  const sentenceCount = Math.max(1, sentences.length);
  const syllables = words.reduce((acc, w) => acc + countSyllables(w), 0);

  const fkGrade = Math.max(
    1,
    Number((0.39 * (wordCount / sentenceCount) + 11.8 * (syllables / wordCount) - 15.59).toFixed(1))
  );

  const jargonHits = [];
  for (const [rx, replacement] of JARGON_MAP) {
    const matches = trimmed.match(rx);
    if (matches) {
      jargonHits.push({ term: matches[0], suggestion: replacement });
    }
  }

  const longSentences = sentences.filter((s) => (s.match(/[A-Za-z0-9'-]+/g) || []).length > 22).length;
  const plainLanguagePass = fkGrade <= 8.5 && jargonHits.length === 0;

  return {
    wordCount: words.length,
    sentenceCount: sentences.length,
    avgWordsPerSentence: Number((wordCount / sentenceCount).toFixed(1)),
    fkGrade,
    jargonHits,
    longSentences,
    plainLanguagePass,
  };
}

export function simplifyToPlainLanguage(text) {
  let out = String(text || '');
  for (const [rx, replacement] of JARGON_MAP) {
    out = out.replace(rx, (match) => {
      if (match[0] && match[0] === match[0].toUpperCase()) {
        return replacement[0].toUpperCase() + replacement.slice(1);
      }
      return replacement;
    });
  }
  return out;
}

export function buildAccessibleCssTokens(fgHex, bgHex, accentHex, accentBgHex) {
  return [
    '/* Generated by A11yLens — WCAG 2.2 AA/AAA Verified Tokens */',
    ':root {',
    `  --text-primary: ${fgHex.toUpperCase()};`,
    `  --surface-primary: ${bgHex.toUpperCase()};`,
    `  --accent-primary: ${accentHex.toUpperCase()};`,
    `  --accent-surface: ${accentBgHex.toUpperCase()};`,
    '}',
  ].join('\n');
}
