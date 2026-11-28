import {
  COMMUNITY_PRESETS,
  evaluatePalette,
  solveAccessibleColor,
  analyzeReadability,
  simplifyToPlainLanguage,
  buildAccessibleCssTokens,
} from './a11y-engine.js';

let activePresetId = 'clinic_portal';
let state = { ...COMMUNITY_PRESETS[activePresetId] };
let activeCvdPreview = 'normal';
let baselineSnapshot = null;
let autoFixed = false;

const MODE_LABELS = {
  normal: 'Typical Vision',
  protanopia: 'Protanopia (Red-Blind)',
  deuteranopia: 'Deuteranopia (Green-Blind)',
  tritanopia: 'Tritanopia (Blue-Blind)',
  achromatopsia: 'Achromatopsia (Monochrome)',
};

function syncControls() {
  document.getElementById('in-fg-color').value = state.fg;
  document.getElementById('in-fg-hex').value = state.fg.toUpperCase();
  document.getElementById('in-bg-color').value = state.bg;
  document.getElementById('in-bg-hex').value = state.bg.toUpperCase();
  document.getElementById('in-title').value = state.title;
  document.getElementById('in-body').value = state.body;
}

function renderAll() {
  const pal = evaluatePalette(state.fg, state.bg);
  const read = analyzeReadability(state.body);

  // Overall Inclusivity Score (0-100)
  const contrastPts = Math.min(50, Math.round((pal.ratio / 7.0) * 50));
  const cvdPts = Math.min(20, Math.round((pal.minCvdRatio / 4.5) * 20));
  const readPts = Math.max(0, Math.min(30, Math.round(30 - Math.max(0, read.fkGrade - 8) * 3.5 - read.jargonHits.length * 2.5)));
  const totalScore = Math.min(100, contrastPts + cvdPts + readPts);

  const verdictPanel = document.getElementById('verdict-panel');
  const isPass = pal.passAANormal && pal.minCvdRatio >= 4.5 && read.fkGrade <= 9.5;
  verdictPanel.className = `verdict-panel ${isPass ? 'pass' : 'fail'}`;
  document.getElementById('verdict-badge').textContent = isPass
    ? `WCAG ${pal.grade} · INCLUSIVE`
    : `ACCESSIBILITY BARRIERS (${pal.grade})`;

  document.getElementById('kpi-score').textContent = `${totalScore}/100`;
  document.getElementById('kpi-contrast').textContent = `${pal.ratio}:1`;
  document.getElementById('kpi-wcag').textContent = pal.passAAANormal
    ? 'Passes AAA (≥7:1)'
    : pal.passAANormal
      ? 'Passes AA (≥4.5:1)'
      : 'Fails WCAG AA (<4.5:1)';
  document.getElementById('kpi-cvd').textContent = `${pal.minCvdRatio}:1`;
  document.getElementById('kpi-grade').textContent = `Grade ${read.fkGrade}`;
  document.getElementById('kpi-jargon').textContent =
    read.jargonHits.length === 0 ? 'Plain language clear' : `${read.jargonHits.length} jargon traps`;

  // Live Simulated Notice Card
  const activeMode = pal.cvd.find((c) => c.mode === activeCvdPreview) || pal.cvd[0];
  const previewCard = document.getElementById('preview-card');
  previewCard.style.backgroundColor = activeMode.bg;
  previewCard.style.color = activeMode.fg;
  document.getElementById('preview-title').textContent = state.title;
  document.getElementById('preview-body').textContent = state.body;
  document.getElementById('preview-mode-tag').textContent = `${MODE_LABELS[activeMode.mode]} · Perceived ${activeMode.ratio}:1`;

  // CVD Matrix Table
  const cvdList = document.getElementById('cvd-matrix');
  cvdList.innerHTML = pal.cvd
    .map((c) => {
      const selected = c.mode === activeCvdPreview ? 'active' : '';
      const badgeClass = c.passAAA ? 'ok' : c.passAA ? 'warn' : 'bad';
      const badgeText = c.passAAA ? 'AAA' : c.passAA ? 'AA' : 'FAIL';
      return `
        <button type="button" class="cvd-row ${selected}" data-cvd="${c.mode}">
          <span class="swatch-pair">
            <span class="swatch-chip" style="background:${c.bg};color:${c.fg}">Aa</span>
            <span>${MODE_LABELS[c.mode]}</span>
          </span>
          <span class="mono cvd-right">
            <strong>${c.ratio}:1</strong>
            <span class="pill ${badgeClass}">${badgeText}</span>
          </span>
        </button>
      `;
    })
    .join('');

  cvdList.querySelectorAll('.cvd-row').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCvdPreview = btn.dataset.cvd;
      renderAll();
    });
  });

  // Readability & Jargon diagnostics
  const jargonBox = document.getElementById('jargon-list');
  if (read.jargonHits.length === 0) {
    jargonBox.innerHTML = `<div class="clean-callout">Zero bureaucratic jargon traps detected. Average sentence length: <strong>${read.avgWordsPerSentence} words</strong> (Reading Grade ${read.fkGrade}).</div>`;
  } else {
    jargonBox.innerHTML = read.jargonHits
      .map(
        (h) => `
        <div class="jargon-chip">
          <span class="j-bad">${h.term}</span>
          <span aria-hidden="true">→</span>
          <span class="j-good">${h.suggestion}</span>
        </div>
      `
      )
      .join('');
  }

  // Delta Banner
  const deltaBanner = document.getElementById('delta-banner');
  const resetBtn = document.getElementById('btn-reset');
  if (autoFixed && baselineSnapshot) {
    deltaBanner.hidden = false;
    resetBtn.hidden = false;
    document.getElementById('delta-text').textContent =
      `Contrast jumped ${baselineSnapshot.ratio}:1 → ${pal.ratio}:1 (WCAG ${pal.grade}); Worst Color-Blind ratio rose ${baselineSnapshot.minCvd}:1 → ${pal.minCvdRatio}:1; Reading Level simplified Grade ${baselineSnapshot.fkGrade} → Grade ${read.fkGrade}.`;
  } else {
    deltaBanner.hidden = true;
    resetBtn.hidden = true;
  }

  window.__a11yState = { pal, read, totalScore };
}

function downloadFile(name, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function init() {
  syncControls();
  renderAll();

  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activePresetId = btn.dataset.preset;
      state = { ...COMMUNITY_PRESETS[activePresetId] };
      activeCvdPreview = 'normal';
      autoFixed = false;
      baselineSnapshot = null;
      document.querySelectorAll('.preset-btn').forEach((b) => b.classList.toggle('active', b === btn));
      syncControls();
      renderAll();
    });
  });

  const bindColor = (pickerId, hexId, key) => {
    document.getElementById(pickerId)?.addEventListener('input', (e) => {
      state[key] = e.target.value.toUpperCase();
      document.getElementById(hexId).value = state[key];
      renderAll();
    });
    document.getElementById(hexId)?.addEventListener('change', (e) => {
      const val = e.target.value.trim();
      if (/^#[0-9a-fA-F]{6}$/.test(val)) {
        state[key] = val.toUpperCase();
        document.getElementById(pickerId).value = state[key];
        renderAll();
      }
    });
  };
  bindColor('in-fg-color', 'in-fg-hex', 'fg');
  bindColor('in-bg-color', 'in-bg-hex', 'bg');

  document.getElementById('in-title')?.addEventListener('input', (e) => {
    state.title = e.target.value;
    renderAll();
  });
  document.getElementById('in-body')?.addEventListener('input', (e) => {
    state.body = e.target.value;
    renderAll();
  });

  document.getElementById('btn-fix-all')?.addEventListener('click', () => {
    const beforePal = evaluatePalette(state.fg, state.bg);
    const beforeRead = analyzeReadability(state.body);
    if (!autoFixed) {
      baselineSnapshot = {
        ratio: beforePal.ratio,
        minCvd: beforePal.minCvdRatio,
        fkGrade: beforeRead.fkGrade,
      };
    }
    // If background is dark saturated green/red (like flood alert), move to clean high-contrast background
    if (beforePal.minCvdRatio < 4.5 && state.bg.toUpperCase() === '#2E7D32') {
      state.bg = '#FFFBEB';
    }
    state.fg = solveAccessibleColor(state.fg, state.bg, 7.5);
    state.body = simplifyToPlainLanguage(state.body);
    autoFixed = true;
    syncControls();
    renderAll();
  });

  document.getElementById('btn-reset')?.addEventListener('click', () => {
    state = { ...COMMUNITY_PRESETS[activePresetId] };
    autoFixed = false;
    baselineSnapshot = null;
    syncControls();
    renderAll();
  });

  document.getElementById('btn-export-css')?.addEventListener('click', () => {
    const css = buildAccessibleCssTokens(state.fg, state.bg, state.accent, state.accentBg);
    downloadFile(`a11ylens-tokens-${activePresetId}.css`, css, 'text/css;charset=utf-8');
  });
}

init();
