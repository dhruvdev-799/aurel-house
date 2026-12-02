/**
 * Typed access to public environment variables.
 *
 * Only `NEXT_PUBLIC_*` variables may be read here — they are inlined into the
 * client bundle. Server-only secrets must be read inside server code
 * (Route Handlers, Server Actions, Server Components) and never re-exported.
 */

const DEFAULT_SITE_URL = "http://localhost:3000";

function normaliseUrl(value: string | undefined): string {
  const raw = value?.trim() || DEFAULT_SITE_URL;
  try {
    return new URL(raw).origin;
  } catch {
    throw new Error(`NEXT_PUBLIC_SITE_URL must be an absolute URL (received "${raw}").`);
  }
}

export const env = {
  siteUrl: normaliseUrl(process.env.NEXT_PUBLIC_SITE_URL),
} as const;
