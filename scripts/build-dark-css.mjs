#!/usr/bin/env node
/**
 * Generates src/styles/dark.generated.css from the light theme.
 *
 * The site's look lives in hand-written CSS (src/index.css) and in Tailwind
 * classes with literal colours (e.g. bg-[#e7f6fd]). Rather than keeping a
 * second copy of every colour by hand, this script reads those colours and
 * emits a dark counterpart for each, scoped under `html.dark`:
 *   - light surfaces and borders become deep blue-grey surfaces,
 *   - dark text becomes light text (same hue),
 *   - mid-tone brand colours (buttons, the hero card) are kept as they are.
 *
 * Run `npm run gen:dark` after changing colours in index.css or adding new
 * literal colour classes. `npm run build` fails if the committed file is out of date.
 * Hand-tuned tweaks belong in src/styles/dark.css, not in the generated file.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(root, 'src/styles/dark.generated.css');

/* ---------- colour maths ---------- */

function parseColor(str) {
  let m = str.match(/^#([0-9a-f]{3,8})$/i);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
    const n = parseInt(h.slice(0, 6), 16);
    const a = h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1;
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a };
  }
  m = str.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i);
  if (m) {
    let a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return { r: +m[1], g: +m[2], b: +m[3], a };
  }
  if (/^white$/i.test(str)) return { r: 255, g: 255, b: 255, a: 1 };
  return null;
}

function toHsl({ r, g, b }) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return { h: h * 60, s, l };
}

function fromHsl({ h, s, l }) {
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return { r: Math.round(f(0) * 255), g: Math.round(f(8) * 255), b: Math.round(f(4) * 255) };
}

function fmt({ r, g, b }, a) {
  const hex = '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
  return a >= 1 ? hex : `rgba(${r}, ${g}, ${b}, ${+a.toFixed(3)})`;
}

const NEUTRAL_HUE = 205; // greys pick up the brand's blue so dark surfaces feel related

/**
 * Light surface -> dark surface. Mid and dark tones are kept, and so are faint
 * white washes (alpha < .35): those sit on already-dark panels such as the hero.
 * White cards land just above the page background (set in dark.css); tinted
 * surfaces land a little lighter and more saturated so chips still stand out.
 */
function darkSurface(c, threshold = 0.78) {
  const hsl = toHsl(c);
  if (hsl.l < threshold || c.a < 0.35) return null;
  const neutral = hsl.s < 0.05;
  return fmt(
    fromHsl({
      h: neutral ? NEUTRAL_HUE : hsl.h,
      s: neutral ? 0.32 : Math.min(hsl.s, 0.62) * 0.85,
      l: 0.12 + (1 - hsl.l) * 0.35,
    }),
    c.a,
  );
}

/** Dark text -> light text of the same hue. Light text is kept. */
function lightText(c) {
  const hsl = toHsl(c);
  if (hsl.l >= 0.5) return null;
  return fmt(fromHsl({ h: hsl.h, s: Math.min(hsl.s, 0.85), l: 0.95 - hsl.l * 0.7 }), c.a);
}

/** Borders: light lines go dark; faint dark lines become faint light lines. */
function darkBorder(c) {
  if (toHsl(c).l >= 0.78 && c.a < 0.5) return null; // translucent white lines on dark panels
  const surface = darkSurface(c, 0.78);
  if (surface) return surface;
  if (toHsl(c).l < 0.5 && c.a < 0.5) return lightText(c);
  return null;
}

/** Shadows: white highlights are dimmed; dark shadows are kept. */
function darkShadow(c) {
  const hsl = toHsl(c);
  if (hsl.l > 0.9) return fmt({ r: 255, g: 255, b: 255 }, +(c.a * 0.06).toFixed(3));
  return null;
}

const COLOR_RE = /#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|\bwhite\b/gi;

function mapValue(value, fn) {
  let changed = false;
  const out = value.replace(COLOR_RE, (tok) => {
    const c = parseColor(tok);
    if (!c) return tok;
    const next = fn(c);
    if (next === null) return tok;
    changed = true;
    return next;
  });
  return changed ? out : null;
}

function mapperFor(p) {
  if (p.startsWith('--')) return null; // custom properties are themed by hand in dark.css
  if (p === 'background' || p === 'background-color' || p === 'background-image') return (c) => darkSurface(c);
  if (p.startsWith('background') || p === '-webkit-background-clip') return () => null; // echoed, see below
  if (p === 'color' || p === 'fill' || p === 'stroke' || p === 'caret-color' || p === 'outline-color' || p === 'text-decoration-color' || p === '-webkit-text-fill-color') return lightText;
  if (p.startsWith('border') && !p.includes('radius') && !p.includes('width') && !p.includes('style')) return darkBorder;
  if (p === 'box-shadow') return darkShadow;
  return null;
}

/**
 * Returns the dark value for a colour-related declaration, or null for other
 * properties. Unchanged values are echoed on purpose: the dark rules carry one
 * extra class of specificity, so every colour-related declaration has to be
 * mirrored for later light rules (e.g. `border: 0`, `background: transparent`)
 * to keep overriding earlier ones, and for `background` shorthands not to
 * reset a `background-clip` set beside them.
 */
function transformDecl(prop, value) {
  const fn = mapperFor(prop.toLowerCase());
  if (!fn) return null;
  return mapValue(value, fn) ?? value;
}

/* ---------- minimal CSS walker (enough for index.css) ---------- */

function stripComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '');
}

/** Parses a block body into [{ type: 'rule'|'at', prelude, body }] and decls. */
function parseBlock(css) {
  const items = [];
  let i = 0, start = 0, depth = 0, preludeStart = 0;
  for (; i < css.length; i++) {
    const ch = css[i];
    if (ch === '{') {
      if (depth === 0) { preludeStart = start; start = i + 1; items.push({ prelude: css.slice(preludeStart, i).trim(), open: i + 1 }); }
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0) { const item = items[items.length - 1]; item.body = css.slice(item.open, i); start = i + 1; }
    } else if (ch === ';' && depth === 0) {
      start = i + 1;
    }
  }
  return items.filter((it) => it.body !== undefined);
}

function prefixSelector(sel) {
  return sel
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      if (s === ':root' || s === 'html') return null;
      if (s.startsWith('html')) return 'html.dark' + s.slice(4);
      return `html.dark ${s}`;
    })
    .filter(Boolean)
    .join(', ');
}

function declsOf(body) {
  // Only top-level declarations; nested blocks are not used in index.css.
  return body
    .replace(/\{[^{}]*\}/g, '')
    .split(';')
    .map((d) => d.trim())
    .filter((d) => d && !d.startsWith('@') && d.includes(':'))
    .map((d) => {
      const idx = d.indexOf(':');
      return [d.slice(0, idx).trim(), d.slice(idx + 1).trim()];
    });
}

function walk(css, depthIndent = '') {
  const out = [];
  for (const { prelude, body } of parseBlock(css)) {
    if (prelude.startsWith('@keyframes') || prelude.startsWith('@font-face') || prelude.startsWith('@theme') || prelude.startsWith('@import')) continue;
    if (prelude.startsWith('@layer')) { out.push(...walk(body, depthIndent)); continue; }
    if (prelude.startsWith('@media') || prelude.startsWith('@supports')) {
      const inner = walk(body, depthIndent + '  ');
      if (inner.length) out.push(`${depthIndent}${prelude} {\n${inner.join('\n')}\n${depthIndent}}`);
      continue;
    }
    if (prelude.startsWith('@')) continue;
    const decls = [];
    for (const [prop, rawValue] of declsOf(body)) {
      const important = /!important\s*$/.test(rawValue);
      const value = rawValue.replace(/\s*!important\s*$/, '');
      const next = transformDecl(prop, value);
      if (next !== null) decls.push(`${prop}: ${next}${important ? ' !important' : ''};`);
    }
    const sel = prefixSelector(prelude);
    if (decls.length && sel) out.push(`${depthIndent}${sel} { ${decls.join(' ')} }`);
  }
  return out;
}

/* ---------- Tailwind classes with literal colours ---------- */

function listFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return listFiles(p);
    return /\.(tsx|ts)$/.test(e.name) && !/\.test\./.test(e.name) ? [p] : [];
  });
}

function escapeClass(cls) {
  return cls.replace(/([^a-zA-Z0-9_-])/g, '\\$1');
}

function utilityRules() {
  const classRe = /(?<![\w-])((?:hover|focus|group-hover):)?(bg|text|border|from|via|to)-(\[#[0-9a-fA-F]{3,8}\](?:\/\d+)?|white(?:\/\d+)?)(?![\w-])/g;
  const found = new Map();
  for (const file of listFiles(path.join(root, 'src')).sort()) {
    const src = fs.readFileSync(file, 'utf8');
    for (const m of src.matchAll(classRe)) found.set(m[0], m);
  }
  const rules = [];
  for (const [cls, m] of [...found.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    const [, variant, kind, raw] = m;
    if (kind === 'text' && raw.startsWith('white')) continue; // white text sits on dark/brand fills
    let color;
    if (raw.startsWith('[')) {
      const [hex, alpha] = raw.split('/');
      color = parseColor(hex.slice(1, -1));
      if (color && alpha) color.a = +alpha / 100;
    }
    else { const [, alpha] = raw.split('/'); color = { r: 255, g: 255, b: 255, a: alpha ? +alpha / 100 : 1 }; }
    if (!color) continue;
    const prop = { bg: 'background-color', text: 'color', border: 'border-color', from: '--tw-gradient-from', via: '--tw-gradient-via', to: '--tw-gradient-to' }[kind];
    const fn = kind === 'text' ? lightText : kind === 'border' ? darkBorder : (c) => darkSurface(c);
    const next = fn(color);
    if (next === null) continue;
    let sel = `.${escapeClass(cls)}`;
    if (variant === 'hover:') sel += ':hover';
    if (variant === 'focus:') sel += ':focus';
    if (variant === 'group-hover:') sel = `.group:hover ${sel}`;
    rules.push(`html.dark ${sel} { ${prop}: ${next}; }`);
  }
  return rules;
}

/* ---------- output ---------- */

export function generate() {
  const css = stripComments(fs.readFileSync(path.join(root, 'src/index.css'), 'utf8'));
  const componentRules = walk(css, '  ');
  return [
    '/* GENERATED by scripts/build-dark-css.mjs — do not edit by hand.',
    '   Run `npm run gen:dark` after changing colours. Hand-tuned dark styles live in dark.css. */',
    '',
    '@layer components {',
    componentRules.join('\n'),
    '}',
    '',
    '/* Tailwind classes with literal colours. Unlayered so they win over the utilities layer. */',
    utilityRules().join('\n'),
    '',
  ].join('\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const css = generate();
  if (process.argv.includes('--check')) {
    const current = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n') : '';
    if (current !== css) {
      console.error('src/styles/dark.generated.css is out of date. Run: npm run gen:dark');
      process.exit(1);
    }
    console.log('dark.generated.css is up to date');
    process.exit(0);
  }
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, css);
  console.log(`wrote ${path.relative(root, OUT)} (${css.split('\n').length} lines)`);
}
