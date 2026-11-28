# A11yLens

> **WCAG 2.2 AAA Contrast, Color-Blindness CVD Simulator & Plain-Language Accessibility Studio**  
> Built for **Code for Change Global 2026**

[![Live App](https://img.shields.io/badge/Live_Demo-GitHub_Pages-1E3A8A?style=flat-square)](https://ihnpop.github.io/a11ylens/)
[![Video Demo](https://img.shields.io/badge/YouTube-Demo_Video-DC2626?style=flat-square)](https://youtu.be/DqSaPQ9WSuc)
[![License](https://img.shields.io/badge/License-MIT-047857?style=flat-square)](./LICENSE)

![A11yLens Cover](./docs/cover.png)

---

## Social Impact Mission
Over **1.3 billion people** worldwide live with significant disability, and **over 96% of public web pages** fail basic WCAG contrast checks. Community health clinics, emergency flood advisories, and student financial aid portals routinely ship low-contrast color palettes, red-on-green color-blind traps, and college-level bureaucratic jargon that exclude seniors, non-native speakers, and people with visual or cognitive disabilities.

**A11yLens** is a 100% browser-private, zero-server digital inclusion workbench that lets any nonprofit, clinic, or student team audit and fix public notices in seconds:
1. **Exact W3C WCAG 2.2 Contrast Ratio Engine:** Computes sRGB relative luminance and checks Normal Text AA (`4.5:1`), AAA (`7.0:1`), and Large Text (`3.0:1`).
2. **4-Mode Color-Vision Deficiency (CVD) Simulator:** Applies **Viénot (1999)** sRGB transform matrices for **Protanopia**, **Deuteranopia**, **Tritanopia**, and **Achromatopsia**, rendering both a live simulated notice preview and exact perceived contrast ratios.
3. **One-Click Auto-Fix Solver + Plain-Language Rewriter:** Binary-searches the minimum lightness shift to guarantee `≥ 7.5:1 (WCAG AAA)` across all color-blind modes while simultaneously replacing bureaucratic jargon (*utilize → use, pursuant to → under, commence → start, prior to → before, immunization → vaccine*) to lower reading grade level.
4. **Export Accessible CSS Tokens:** Downloads drop-in `:root` CSS custom properties ready for production portals.

## Run Locally & Test
```bash
node --test tests/a11ylens.test.mjs
python -m http.server 8100
```
