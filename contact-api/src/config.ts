export interface ContactConfig {
  resendApiKey: string;
  from: string;
  to: string;
  allowedOrigins: string[];
}

const DEFAULT_ORIGINS = ['https://codeanik.github.io'];
/** Inbox that receives contact-form messages when CONTACT_TO is not set. */
export const DEFAULT_RECIPIENT = 'cse.anik.world@gmail.com';

/**
 * Reads Resend settings from server-side environment variables.
 * Returns null (instead of throwing) so the handler can answer with a clean 500.
 */
export function readConfig(env: Record<string, string | undefined> = process.env): ContactConfig | null {
  const resendApiKey = env.RESEND_API_KEY?.trim();
  const from = env.CONTACT_FROM?.trim();
  const to = env.CONTACT_TO?.trim() || DEFAULT_RECIPIENT;

  if (!resendApiKey?.startsWith('re_') || !from || !to) return null;

  const allowedOrigins = (env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  return {
    resendApiKey,
    from,
    to,
    allowedOrigins: allowedOrigins.length ? allowedOrigins : DEFAULT_ORIGINS,
  };
}
