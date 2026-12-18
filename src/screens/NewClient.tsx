import { ArrowLeft, LoaderCircle, Upload } from 'lucide-react';
import { useId, useRef, useState, type DragEvent } from 'react';
import { LogoMark } from '../components/book';
import { createClient, type Client, type Logo } from '../lib/client';
import { readLogoFile } from '../lib/svg';
import { templates } from '../templates';

type LogoState =
  | { kind: 'empty' }
  | { kind: 'reading' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; logo: Logo };

export function NewClientScreen({ current, draft, onBack, onCreate }: {
  current: Client | null;
  /** Coming back from Choose template: the name and logo already given. */
  draft?: Client;
  onBack?: () => void;
  onCreate: (client: Client) => void;
}) {
  const [name, setName] = useState(draft?.name ?? '');
  const [logo, setLogo] = useState<LogoState>(draft ? { kind: 'ready', logo: draft.logo } : { kind: 'empty' });
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const nameId = useId();
  const errorId = useId();

  async function take(file: File | undefined) {
    if (!file) return;
    setLogo({ kind: 'reading' });
    const result = await readLogoFile(file);
    setLogo(result.ok
      ? { kind: 'ready', logo: { svg: result.svg, width: result.width, height: result.height, fileName: file.name, tone: result.tone } }
      : { kind: 'error', message: result.message });
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    take(e.dataTransfer.files[0]);
  }

  const ready = name.trim().length > 0 && logo.kind === 'ready';

  function create() {
    if (!ready || logo.kind !== 'ready') return;
    // The template is picked next, on Choose template; the first one stands in until then.
    const template = templates[0];
    const made = createClient(name, logo.logo, template.id, template.pairings[0].id);
    // Coming back to change a word keeps the same client.
    onCreate(draft && draft.logo.svg === logo.logo.svg ? { ...draft, name: made.name } : made);
  }

  return (
    <div className="nc">
      <form className="nc-card" onSubmit={(e) => { e.preventDefault(); create(); }}>
        {onBack && (
          <button type="button" className="btn btn-quiet btn-sm nc-back" onClick={onBack}>
            <ArrowLeft size={16} strokeWidth={1.75} aria-hidden /> {current ? `Back to ${current.name}` : 'Back to clients'}
          </button>
        )}
        <div className="nc-head">
          <h1 className="t-title">New client</h1>
          <p className="t-small t-muted" style={{ margin: 0 }}>
            Type the business name and add their logo. The brand book is built from these two.
          </p>
        </div>

        <div className="field">
          <label htmlFor={nameId} className="t-body" style={{ fontWeight: 500 }}>Business name</label>
          <input id={nameId} className="input" value={name} autoComplete="organization"
            placeholder="For example, Kola Coffee" onChange={(e) => setName(e.target.value)} />
        </div>

        <div className="field">
          <span className="t-body" style={{ fontWeight: 500 }}>Logo</span>
          <button
            type="button"
            className={`nc-drop${dragging ? ' is-over' : ''}${logo.kind === 'error' ? ' is-error' : ''}`}
            onClick={() => input.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            aria-describedby={logo.kind === 'error' ? errorId : undefined}
          >
            {logo.kind === 'reading' && (
              <span className="nc-drop-inner">
                <LoaderCircle className="spin" size={24} strokeWidth={1.75} aria-hidden />
                <span>Reading your logo…</span>
              </span>
            )}
            {logo.kind === 'ready' && (
              <span className="nc-drop-inner">
                <span className={`nc-preview${logo.logo.tone === 'light' ? ' is-dark' : ''}`}><LogoMark logo={logo.logo} height={88} style={{ maxWidth: '100%', objectFit: 'contain' }} /></span>
                <span className="t-small t-muted">{logo.logo.fileName} · Click to replace</span>
              </span>
            )}
            {(logo.kind === 'empty' || logo.kind === 'error') && (
              <span className="nc-drop-inner">
                <Upload size={24} strokeWidth={1.75} aria-hidden />
                <span>Drop the logo here (SVG)</span>
                <span className="t-small t-muted">or click to choose a file</span>
              </span>
            )}
          </button>
          <input ref={input} type="file" accept=".svg,image/svg+xml" className="sr-only" tabIndex={-1} aria-hidden
            onChange={(e) => { take(e.target.files?.[0]); e.target.value = ''; }} />
          {logo.kind === 'error' && <p id={errorId} role="alert" className="t-small nc-error">{logo.message}</p>}
        </div>

        <div className="nc-actions">
          <button type="submit" className="btn btn-primary" disabled={!ready}>Create</button>
        </div>
      </form>
    </div>
  );
}
