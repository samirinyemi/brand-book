// The small text files the book offers in its Assets list, made in the browser.
import type { Client } from './client';
import { cmykLabel, hexToRgb, hslLabel, textOn } from './colour';
import type { Pairing, Template } from '../templates/types';
import { colourShares } from '../components/web';
import { bezierCss, motionStyle } from './motion';
import { visibleSections } from './sections';

export function slug(text: string, fallback = 'brand'): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || fallback;
}

function allColours(client: Client) {
  return [
    ...client.colours.map((c) => ({ name: c.name, hex: c.hex })),
    { name: 'Light', hex: client.light },
    { name: 'Dark', hex: client.dark },
  ];
}

/** The colours as CSS variables, ready to paste into a website. */
export function coloursCss(client: Client): string {
  const seen = new Set<string>();
  const lines = allColours(client).map(({ name, hex }) => {
    let key = slug(name, 'colour');
    for (let n = 2; seen.has(key); n++) key = `${slug(name, 'colour')}-${n}`;
    seen.add(key);
    return `  --${key}: ${hex.toLowerCase()};`;
  });
  return `/* ${client.name} colours, from Brand Book */\n:root {\n${lines.join('\n')}\n}\n`;
}

/**
 * The brand as data: everything a tool or an AI needs to use it correctly.
 * Colours with their roles and how much of a layout each should cover, the
 * fonts and the type sizes, the logo's versions and clear space, the motion
 * curves and the voice, and the sections of the guide.
 */
export function brandJson(client: Client, pairing: Pairing, template: Template): string {
  const t = template.tokens;
  const book = visibleSections(client, template.web.book);
  const motion = book.find((s) => s.type === 'motion');
  const voice = book.find((s) => s.type === 'voice');
  const principles = book.find((s) => s.type === 'principles');
  const statement = book.find((s) => s.type === 'statement');
  const found = book.find((s) => s.type === 'foundations');
  const m = motion ? motionStyle(motion.text?.preset) : undefined;
  const shares = colourShares(client, t.proportions);
  const share = (hex: string) => shares.find((k) => k.hex === hex)?.share;
  const role = (i: number) => (i === 0 ? 'primary' : i === 1 ? 'secondary' : 'accent');
  const fontSource = (slot: 'heading' | 'body') => client.fonts?.[slot]?.source === 'google' ? 'google-fonts' : client.fonts?.[slot]?.source === 'upload' ? 'uploaded' : 'bundled';
  const colour = (name: string, hex: string, r: string, usage?: number) => ({
    name, role: r, hex: hex.toUpperCase(), rgb: hexToRgb(hex), hsl: hslLabel(hex), cmyk: cmykLabel(hex),
    usagePercent: usage, textOn: textOn(hex, client.light, client.dark).toUpperCase(),
  });
  const data = {
    contract: 'brand-book/1',
    brand: {
      name: client.name,
      statement: statement?.text?.statement ?? `${client.name} makes the everyday a little better, and says so plainly.`,
    },
    palette: [
      ...client.colours.map((c, i) => colour(c.name, c.hex, role(i), share(c.hex))),
      colour('Light', client.light, 'background and text on dark', share(client.light)),
      colour('Dark', client.dark, 'text and background', share(client.dark)),
    ],
    typography: {
      heading: { family: pairing.heading.name, weight: pairing.heading.weight, source: fontSource('heading') },
      body: { family: pairing.body.name, weights: [...new Set([pairing.body.weight, pairing.body.strongWeight])], source: fontSource('body') },
      scale: t.scale.map((r) => ({ name: r.name, font: r.font === 'head' ? 'heading' : 'body', sizePx: r.size, lineHeightPx: r.line, tracking: r.tracking, use: r.use })),
    },
    logo: {
      file: client.logo.fileName, format: 'svg', width: Math.round(client.logo.width), height: Math.round(client.logo.height),
      background: client.logo.tone === 'light' ? 'dark backgrounds only' : 'light or colour backgrounds',
      versions: ['full colour', `one colour on ${client.colours[0]?.name ?? 'Primary'}`, 'one colour Dark', 'one colour Light'],
      clearSpace: { shareOfHeight: t.clearSpace, rule: `Keep ${Math.round(t.clearSpace * 100)}% of the logo's height clear on every side.` },
      minimumSize: { screenPx: t.minimum.screenPx, printMm: t.minimum.printMm },
      dont: ['stretch or squash it', 'tilt it', 'recolour it outside the palette', 'add shadows or effects', 'place it on busy images', 'crowd it inside its clear space'],
    },
    motion: m ? {
      style: m.name, feel: m.feel,
      easings: { enter: bezierCss(m.ease.enter), move: bezierCss(m.ease.move), exit: bezierCss(m.ease.exit) },
      durationsMs: m.ms,
    } : undefined,
    voice: voice ? {
      traits: [1, 2, 3].map((i, k) => ({ is: voice.text?.[`is${i}`] ?? ['Clear', 'Warm', 'Confident'][k], isNot: voice.text?.[`not${i}`] ?? ['Cold', 'Gushing', 'Loud'][k] })),
      sayThis: voice.text?.say, notThis: voice.text?.notsay,
    } : undefined,
    foundations: found ? {
      mission: found.text?.mission, vision: found.text?.vision, audience: found.text?.audience,
      tagline: found.text?.tagline, boilerplate: found.text?.boilerplate,
      values: [1, 2, 3].map((i) => ({ name: found.text?.[`value${i}name`], line: found.text?.[`value${i}`] })).filter((x) => x.name || x.line),
    } : undefined,
    principles: principles ? [1, 2, 3].map((i, k) => principles.text?.[`p${i}`] ?? ['Say it plainly', 'Made with care', 'Leave room'][k]) : undefined,
    sections: book.map((s, i) => ({ number: i + 1, title: s.title, type: s.type, layout: s.layout })),
    meta: { look: template.name, made: new Date().toISOString().slice(0, 10), source: 'Brand Book' },
  };
  return JSON.stringify(data, null, 2) + '\n';
}

/** A plain summary of the brand for AI tools (llms.txt), from the same data as brand.json. */
export function brandLlmsTxt(client: Client, pairing: Pairing, template: Template): string {
  const d = JSON.parse(brandJson(client, pairing, template));
  const lines = [
    `# ${d.brand.name} brand guidelines`,
    '',
    `> ${d.brand.statement}`,
    '',
    '## Colours',
    ...d.palette.map((c: { name: string; role: string; hex: string; usagePercent?: number; textOn: string }) =>
      `- ${c.name} (${c.role}): ${c.hex}${c.usagePercent ? `, about ${c.usagePercent}% of a layout` : ''}. Text on it: ${c.textOn}.`),
    '',
    '## Type',
    `- Headings: ${d.typography.heading.family}, weight ${d.typography.heading.weight}.`,
    `- Body: ${d.typography.body.family}, weights ${d.typography.body.weights.join(' and ')}.`,
    ...d.typography.scale.map((r: { name: string; sizePx: number; lineHeightPx: number; use: string }) => `- ${r.name}: ${r.sizePx}/${r.lineHeightPx} px. ${r.use}.`),
    '',
    '## Logo',
    `- Use the SVG file as supplied, on ${d.logo.background}.`,
    `- ${d.logo.clearSpace.rule}`,
    `- Never smaller than ${d.logo.minimumSize.screenPx} px on screen or ${d.logo.minimumSize.printMm} mm in print.`,
    `- Don't ${d.logo.dont.join(', ')}.`,
  ];
  if (d.motion) lines.push('', '## Motion', `- ${d.motion.style}: ${d.motion.feel}`, `- Enter ${d.motion.easings.enter}, move ${d.motion.easings.move}, exit ${d.motion.easings.exit}.`);
  if (d.voice) lines.push('', '## Voice', ...d.voice.traits.map((t: { is: string; isNot: string }) => `- ${t.is}, not ${t.isNot}.`));
  if (d.foundations) {
    const f = d.foundations as { mission?: string; vision?: string; audience?: string; tagline?: string; boilerplate?: string; values: { name?: string; line?: string }[] };
    lines.push('', '## Foundations');
    if (f.mission) lines.push(`- Mission: ${f.mission}`);
    if (f.vision) lines.push(`- Vision: ${f.vision}`);
    if (f.audience) lines.push(`- Audience: ${f.audience}`);
    if (f.tagline) lines.push(`- Tagline: ${f.tagline}`);
    for (const x of f.values) lines.push(`- Value: ${[x.name, x.line].filter(Boolean).join(': ')}`);
    if (f.boilerplate) lines.push('', f.boilerplate);
  }
  if (d.principles) lines.push('', '## Principles', ...d.principles.map((p: string) => `- ${p}`));
  lines.push('', `Made with Brand Book. Sections: ${d.sections.map((s: { title: string }) => s.title).join(', ')}.`, '');
  return lines.join('\n');
}

/**
 * Design tokens in the W3C format (DTCG): colours, fonts and type sizes.
 * Figma (Variables > Import), Tokens Studio and Style Dictionary read it.
 */
export function designTokens(client: Client, pairing: Pairing, template: Template): string {
  const key = (s: string) => slug(s, 'colour');
  const color: Record<string, unknown> = {};
  client.colours.forEach((c, i) => { color[key(c.name) + (Object.keys(color).includes(key(c.name)) ? `-${i}` : '')] = { $type: 'color', $value: c.hex.toUpperCase(), $description: i === 0 ? 'Primary' : i === 1 ? 'Secondary' : 'Accent' }; });
  color.light = { $type: 'color', $value: client.light.toUpperCase(), $description: 'Backgrounds, and text on dark' };
  color.dark = { $type: 'color', $value: client.dark.toUpperCase(), $description: 'Text, and dark backgrounds' };
  const type: Record<string, unknown> = {};
  for (const r of template.tokens.scale) {
    type[key(r.name)] = {
      $type: 'typography',
      $value: {
        fontFamily: r.font === 'head' ? '{font.heading}' : '{font.body}',
        fontWeight: r.font === 'head' ? pairing.heading.weight : pairing.body.weight,
        fontSize: { value: r.size, unit: 'px' }, lineHeight: +(r.line / r.size).toFixed(3),
        letterSpacing: { value: parseFloat(r.tracking) || 0, unit: /px$/.test(r.tracking) ? 'px' : 'em' },
      },
      $description: r.use,
    };
  }
  return JSON.stringify({
    $description: `${client.name} design tokens, from Brand Book`,
    color,
    font: {
      heading: { $type: 'fontFamily', $value: [pairing.heading.name, 'sans-serif'] },
      body: { $type: 'fontFamily', $value: [pairing.body.name, 'sans-serif'] },
    },
    type,
  }, null, 2);
}

/** The same tokens for Tailwind CSS 4 (a @theme block to paste into the main CSS file). */
export function tailwindTheme(client: Client, pairing: Pairing, template: Template): string {
  const lines = [`/* ${client.name} for Tailwind CSS 4: paste into your main CSS file */`, '@theme {'];
  client.colours.forEach((c) => lines.push(`  --color-${slug(c.name, 'brand')}: ${c.hex.toUpperCase()};`));
  lines.push(`  --color-light: ${client.light.toUpperCase()};`, `  --color-dark: ${client.dark.toUpperCase()};`);
  lines.push(`  --font-heading: "${pairing.heading.name}", sans-serif;`, `  --font-body: "${pairing.body.name}", sans-serif;`);
  for (const r of template.tokens.scale) lines.push(`  --text-${slug(r.name, 'size')}: ${r.size / 16}rem;`, `  --text-${slug(r.name, 'size')}--line-height: ${+(r.line / r.size).toFixed(3)};`);
  lines.push('}');
  return lines.join('\n') + '\n';
}
