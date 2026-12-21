/**
 * Which of the three places this copy of the app is running in.
 *
 * Vercel sets VITE_VERCEL_ENV when it builds: "production" for the live link (built from main)
 * and "preview" for a branch's preview link (staging). On this computer it is not set, and
 * `npm run dev` is development. A build with no value at all counts as production, so the
 * live app never shows a label by mistake.
 */
export type AppEnvironment = 'development' | 'staging' | 'production';

export function appEnvironment(): AppEnvironment {
  const vercel = import.meta.env.VITE_VERCEL_ENV as string | undefined;
  if (vercel === 'production') return 'production';
  if (vercel === 'preview') return 'staging';
  if (vercel === 'development') return 'development';
  return import.meta.env.DEV ? 'development' : 'production';
}
