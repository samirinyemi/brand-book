import { useMemo, useState, type CSSProperties } from 'react';
import { Download, Loader2 } from 'lucide-react';
import type { Client } from '../lib/client';
import { saveFile } from '../lib/asset-files';
import { backdrops, colourways, logoSvg, oneLogo, PNG_SIZES, readableOn } from '../lib/logo-kit';
import { svgDataUrl } from '../lib/svg';

/*
 * In the Assets section: make any logo file from the one uploaded SVG. Pick a
 * colour, a background, a format and a size, see it, and download it. Drawn
 * with the look's own tokens, so it sits in Studio or Index like the rest.
 */

const v = (name: string) => `var(--bb-${name})`;
const w = (name: string) => `var(--bw-${name})`;
const label: CSSProperties = {
  fontSize: w('label-size'), lineHeight: w('label-line'), letterSpacing: w('label-tracking'),
  fontWeight: v('body-strong') as unknown as number, textTransform: 'uppercase', color: v('muted'),
};

type Format = 'svg' | 'png' | 'jpg';
const ROOM = [{ id: 0.08, name: 'Tight' }, { id: 0.18, name: 'Clear space' }, { id: 0.3, name: 'Generous' }];

function Chips<T extends string | number>({ name, value, options, onPick }: { name: string; value: T; options: { id: T; name: string; hex?: string }[]; onPick: (id: T) => void }) {
  return (
    <div role="radiogroup" aria-label={name} style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button key={String(o.id)} role="radio" aria-checked={on} onClick={() => onPick(o.id)} style={{
            display: 'inline-flex', alignItems: 'center', gap: 8, height: 36, padding: '0 14px', borderRadius: 'calc(var(--bw-radius) * 4)', cursor: 'pointer', font: 'inherit',
            fontSize: w('small-size'), border: `1px solid ${on ? v('dark') : v('rule')}`, background: on ? v('dark') : 'transparent', color: on ? v('light') : v('dark'),
          }}>
            {o.hex && <span aria-hidden style={{ width: 14, height: 14, borderRadius: '50%', background: o.hex, boxShadow: `inset 0 0 0 1px ${on ? 'rgba(255,255,255,0.4)' : v('rule')}` }} />}
            {o.name}
          </button>
        );
      })}
    </div>
  );
}

export function LogoMaker({ client }: { client: Client }) {
  const ways = useMemo(() => colourways(client), [client]);
  const bgs = useMemo(() => backdrops(client), [client]);
  const [bgId, setBgId] = useState('clear');
  const bg = bgs.find((b) => b.id === bgId) ?? bgs[0];
  const [wayId, setWayId] = useState<string | null>(null);
  // Until the designer picks a colour, it follows the background so the logo always reads.
  const way = ways.find((x) => x.id === wayId) ?? readableOn(client, bg.hex);
  const [format, setFormat] = useState<Format>('png');
  const [width, setWidth] = useState(2000);
  const [room, setRoom] = useState(0.18);
  const [busy, setBusy] = useState(false);
  const preview = useMemo(() => svgDataUrl(logoSvg(client, way)), [client, way]);
  const clearBg = !bg.hex;
  const checker = `repeating-conic-gradient(${v('rule')} 0% 25%, transparent 0% 50%) 50% / 20px 20px`;

  const go = async () => {
    setBusy(true);
    try {
      const f = await oneLogo(client, { way, bg: bg.hex, format, width, pad: room });
      saveFile(f.fileName, f.data, f.type);
    } catch (e) { console.error(e); }
    setBusy(false);
  };

  return (
    <section aria-label="Make a logo file" className="wb-logo-maker" style={{ marginTop: 'clamp(40px, 6cqi, 80px)', paddingTop: 'var(--bb-space-s)', borderTop: `1px solid ${v('rule')}` }}>
      <div className="wb-assets-group" style={{ alignItems: 'start' }}>
        <div>
          <h3 style={{ fontFamily: v('head'), fontWeight: v('head-weight') as unknown as number, fontSize: w('heading-size'), lineHeight: w('heading-line'), letterSpacing: w('heading-tracking'), margin: 0 }}>Make a logo file</h3>
          <p style={{ margin: '8px 0 0', color: v('muted'), maxWidth: '30em' }}>Any colour, on any brand colour, as SVG, PNG or JPG, at the size you need. Made from the one logo, so it is always the real thing.</p>
        </div>
        <div style={{ display: 'grid', gap: 'var(--bb-space-s)', minWidth: 0 }}>
          <div style={{
            aspectRatio: '16 / 9', borderRadius: w('radius'), background: clearBg ? checker : bg.hex, boxShadow: `inset 0 0 0 1px ${v('rule')}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: `${room * 60}%`, transition: 'background 0.3s, padding 0.3s',
          }}>
            <img src={preview} alt={`${client.name} logo, ${way.name}${bg.hex ? ` on ${bg.name}` : ''}`} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', display: 'block' }} />
          </div>
          <div style={{ display: 'grid', gap: 14 }}>
            <div><span style={label}>Background</span><div style={{ marginTop: 6 }}><Chips name="Background" value={bgId} options={bgs} onPick={(id) => { setBgId(id); setWayId(null); }} /></div></div>
            <div><span style={label}>Logo colour</span><div style={{ marginTop: 6 }}><Chips name="Logo colour" value={way.id} options={ways} onPick={setWayId} /></div></div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--bb-space-s)' }}>
              <div><span style={label}>Format</span><div style={{ marginTop: 6 }}><Chips name="Format" value={format} options={[{ id: 'svg', name: 'SVG' }, { id: 'png', name: 'PNG' }, { id: 'jpg', name: 'JPG' }] as { id: Format; name: string }[]} onPick={setFormat} /></div></div>
              {format !== 'svg' && <div><span style={label}>Width in pixels</span><div style={{ marginTop: 6 }}><Chips name="Width" value={width} options={PNG_SIZES.map((s) => ({ id: s, name: String(s) }))} onPick={setWidth} /></div></div>}
              {(bg.hex || format === 'jpg') && <div><span style={label}>Room round it</span><div style={{ marginTop: 6 }}><Chips name="Room round it" value={room} options={ROOM} onPick={setRoom} /></div></div>}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
              <button onClick={go} disabled={busy} style={{
                display: 'inline-flex', alignItems: 'center', gap: 8, height: 44, padding: '0 20px', borderRadius: 'calc(var(--bw-radius) * 4)', border: 0, cursor: busy ? 'default' : 'pointer',
                background: v('dark'), color: v('light'), font: 'inherit', fontWeight: v('body-strong') as unknown as number,
              }}>
                {busy ? <Loader2 size={16} className="spin" aria-hidden /> : <Download size={16} strokeWidth={1.75} aria-hidden />}
                Download {format.toUpperCase()}
              </button>
              <span style={{ fontSize: w('small-size'), color: v('muted') }}>
                {format === 'svg' ? 'Sharp at any size, for print and the web.' : format === 'png' ? (clearBg ? 'Clear background, for slides and documents.' : 'For slides, documents and social.') : 'No clear background; for email and older tools.'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
