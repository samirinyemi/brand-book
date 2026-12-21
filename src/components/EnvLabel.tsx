import { appEnvironment } from '../lib/environment';

const LABELS = { development: 'Development', staging: 'Staging' } as const;

/** A small label in the bottom-left corner: "Development" or "Staging". Nothing in production. */
export function EnvLabel() {
  const env = appEnvironment();
  if (env === 'production') return null;
  return <div className={`env-label env-label-${env}`}>{LABELS[env]}</div>;
}
