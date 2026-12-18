import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { contrast, hexToRgb, rgbToHex, textOn } from '../lib/colour';
import type { Client, Logo } from '../lib/client';
import { logoStencil } from '../lib/logo-versions';
import { svgDataUrl } from '../lib/svg';
import type { Pairing, Template } from '../templates/types';

function mix(a: string, b: string, amountOfA: number): string {
  const x = hexToRgb(a);
  const y = hexToRgb(b);
  const t = amountOfA / 100;
  return rgbToHex([0, 1, 2].map((i) => x[i] * t + y[i] * (1 - t)) as [number, number, number]);
}

/**
 * Turns a template's tokens, the client's colours and the chosen pairing into
 * CSS variables. Pages read only these, never fixed values.
 */
/** The book's working colours, worked out from the client's colours. */
export function bookColours(client: Client) {
  const { light, dark } = client;
  const primary = client.colours[0]?.hex ?? dark;
  const secondary = client.colours[1]?.hex ?? primary;
  const accent = client.colours[2]?.hex ?? secondary;
  let muted = mix(dark, light, 68);
  if (contrast(muted, light) < 4.5) muted = dark;
  return {
    light, dark, primary, secondary, accent, muted,
    // The primary colour for large type on the light colour, or the dark one when it would be too faint.
    primaryInk: contrast(primary, light) >= 3 ? primary : dark,
    onPrimary: textOn(primary, light, dark),
    onSecondary: textOn(secondary, light, dark),
    onAccent: textOn(accent, light, dark),
  };
}

export function bookVars(template: Template, client: Client, pairing: Pairing): CSSProperties {
  const t = template.tokens;
  const c = bookColours(client);
  const { light, dark } = c;

  const vars: Record<string, string> = {
    '--bb-primary': c.primary,
    '--bb-primary-ink': c.primaryInk,
    '--bb-on-primary': c.onPrimary,
    '--bb-secondary': c.secondary,
    '--bb-on-secondary': c.onSecondary,
    '--bb-accent': c.accent,
    '--bb-on-accent': c.onAccent,
    '--bb-light': light,
    '--bb-dark': dark,
    '--bb-tint': mix(c.primary, light, t.tint),
    '--bb-muted': c.muted,
    '--bb-rule': mix(dark, light, 16),
    '--bb-rule-on-dark': mix(light, dark, 24),
    '--bb-rule-on-primary': mix(c.onPrimary, c.primary, 30),
    '--bb-head': pairing.heading.family,
    '--bb-head-weight': String(pairing.heading.weight),
    '--bb-body': pairing.body.family,
    '--bb-body-weight': String(pairing.body.weight),
    '--bb-body-strong': String(pairing.body.strongWeight),
    '--bb-margin': `${t.margin}px`,
    '--bb-gutter': `${t.gutter}px`,
    '--bb-radius-s': `${t.radius.s}px`,
    '--bb-radius-m': `${t.radius.m}px`,
    '--bb-measure': `${t.measure}px`,
  };
  for (const [k, v] of Object.entries(t.space)) vars[`--bb-space-${k}`] = `${v}px`;
  for (const [k, v] of Object.entries(t.type)) {
    vars[`--bb-t-${k}-size`] = `${v.size}px`;
    vars[`--bb-t-${k}-line`] = `${v.line}px`;
    vars[`--bb-t-${k}-tracking`] = v.tracking;
  }
  return vars as CSSProperties;
}

/** One brand book page at its real size, with the book's variables set. */
export function BookPage({ template, client, pairing, children }: {
  template: Template; client: Client; pairing: Pairing; children: ReactNode;
}) {
  const { width, height } = template.tokens.page;
  return (
    <div
      className="bb-page"
      style={{
        ...bookVars(template, client, pairing),
        width, height, position: 'relative', overflow: 'hidden',
        background: 'var(--bb-light)', color: 'var(--bb-dark)',
        fontFamily: 'var(--bb-body)', fontWeight: 'var(--bb-body-weight)' as unknown as number,
        fontSize: 'var(--bb-t-body-size)', lineHeight: 'var(--bb-t-body-line)',
        fontKerning: 'normal',
      }}
    >
      {children}
    </div>
  );
}

/** Shows a fixed-size page scaled to fit the width it is given. */
export function PageFrame({ width, height, children, label }: {
  width: number; height: number; children: ReactNode; label?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / width);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);
  return (
    <div ref={ref} role={label ? 'img' : undefined} aria-label={label}
      style={{ width: '100%', aspectRatio: `${width} / ${height}`, position: 'relative', overflow: 'hidden' }}>
      {scale > 0 && (
        <div style={{ position: 'absolute', left: 0, top: 0, width, height, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
          {children}
        </div>
      )}
    </div>
  );
}

/**
 * The client's logo. Without a colour it shows as uploaded; with one, every
 * shape is painted in that colour (for the logo on a coloured background), and
 * white details inside the logo stay cut out so the background shows through.
 */
export function LogoMark({ logo, height, width, colour, style }: {
  logo: Logo; height?: number; width?: number; colour?: string; style?: CSSProperties;
}) {
  const ratio = logo.width / logo.height;
  const h = height ?? (width ? width / ratio : 48);
  const w = width ?? h * ratio;
  const url = svgDataUrl(logo.svg);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  if (!colour) {
    return <img src={url} alt="" width={w} height={h} style={{ display: 'block', width: w, height: h, ...style }} />;
  }
  const stencil = logoStencil(logo);
  if (stencil) {
    const prefix = `lm${uid}`;
    return (
      <svg aria-hidden="true" width={w} height={h} viewBox={`${stencil.x} ${stencil.y} ${stencil.w} ${stencil.h}`}
        style={{ display: 'block', width: w, height: h, overflow: 'hidden', ...style }}>
        <defs dangerouslySetInnerHTML={{ __html: stencil.markup.replaceAll('__P__', prefix) }} />
        <rect x={stencil.x} y={stencil.y} width={stencil.w} height={stencil.h} mask={`url(#${prefix}m)`} style={{ fill: colour }} />
      </svg>
    );
  }
  // The logo couldn't be read as shapes: paint its outline instead.
  return (
    <div
      aria-hidden="true"
      style={{
        width: w, height: h, background: colour,
        WebkitMaskImage: `url("${url}")`, maskImage: `url("${url}")`,
        WebkitMaskSize: '100% 100%', maskSize: '100% 100%',
        WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat',
        ...style,
      }}
    />
  );
}

/** Fits a logo into a box without stretching it. */
export function fitLogo(logo: Logo, maxW: number, maxH: number): { width: number; height: number } {
  const ratio = logo.width / logo.height;
  let width = maxW;
  let height = width / ratio;
  if (height > maxH) {
    height = maxH;
    width = height * ratio;
  }
  return { width, height };
}
