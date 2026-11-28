import test from 'node:test';
import assert from 'node:assert/strict';
import {
  COMMUNITY_PRESETS,
  contrastRatio,
  evaluatePalette,
  solveAccessibleColor,
  analyzeReadability,
  simplifyToPlainLanguage,
  buildAccessibleCssTokens,
} from '../js/a11y-engine.js';

test('1. W3C WCAG contrast ratio is exact for black on white (21:1) and catches failing clinic palette', () => {
  assert.equal(contrastRatio('#000000', '#FFFFFF'), 21);
  const clinic = evaluatePalette(COMMUNITY_PRESETS.clinic_portal.fg, COMMUNITY_PRESETS.clinic_portal.bg);
  assert.equal(clinic.passAANormal, false);
  assert.equal(clinic.grade, 'FAIL');
});

test('2. Emergency Flood Alert red-on-green fails deuteranopia/protanopia CVD contrast badly', () => {
  const flood = evaluatePalette(COMMUNITY_PRESETS.flood_alert.fg, COMMUNITY_PRESETS.flood_alert.bg);
  assert.ok(flood.minCvdRatio < 2.0);
  assert.equal(flood.passAANormal, false);
});

test('3. Auto-fix solver guarantees WCAG AAA (>=7.0:1) while preserving accessible readability', () => {
  const fixedFg = solveAccessibleColor(COMMUNITY_PRESETS.clinic_portal.fg, COMMUNITY_PRESETS.clinic_portal.bg, 7.5);
  const evalAfter = evaluatePalette(fixedFg, COMMUNITY_PRESETS.clinic_portal.bg);
  assert.ok(evalAfter.ratio >= 7.0);
  assert.equal(evalAfter.grade, 'AAA');
  assert.ok(evalAfter.minCvdRatio >= 7.0);
});

test('4. Plain-language simplifier removes bureaucratic jargon and lowers Flesch-Kincaid grade', () => {
  const before = analyzeReadability(COMMUNITY_PRESETS.clinic_portal.body);
  assert.ok(before.jargonHits.length >= 6);
  const simplified = simplifyToPlainLanguage(COMMUNITY_PRESETS.clinic_portal.body);
  const after = analyzeReadability(simplified);
  assert.equal(after.jargonHits.length, 0);
  assert.ok(after.fkGrade < before.fkGrade);
});

test('5. Accessible CSS token exporter outputs valid custom properties', () => {
  const css = buildAccessibleCssTokens('#112233', '#FFFFFF', '#047857', '#ECFDF5');
  assert.match(css, /--text-primary: #112233;/);
  assert.match(css, /--surface-primary: #FFFFFF;/);
});
