import type { ContactConfig } from './config.js';
import type { ContactMessage } from './validation.js';

export type SendContactEmail = (message: ContactMessage, meta: { ip: string; origin: string }) => Promise<void>;

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char);

/** Sends contact form mail through Resend's HTTPS API. The API key remains server-side. */
export function createResendSender(config: ContactConfig, request: typeof fetch = fetch): SendContactEmail {
  return async (message, meta) => {
    const sentAt = new Date().toUTCString();
    const text = [
      'New message from your portfolio contact form.',
      '',
      `Name:    ${message.name}`,
      `Email:   ${message.email}`,
      `Subject: ${message.subject}`,
      '',
      message.message,
      '',
      '—',
      `Sent ${sentAt} from ${meta.origin}`,
    ].join('\n');

    const html = `<!doctype html><html><body style="font-family:Arial,sans-serif;color:#0e0e11;line-height:1.6">
<p style="margin:0 0 16px;color:#d90b5a;font-weight:bold">New message from your portfolio contact form</p>
<table cellpadding="6" style="border-collapse:collapse;font-size:14px">
<tr><td style="color:#55555e">Name</td><td><strong>${escapeHtml(message.name)}</strong></td></tr>
<tr><td style="color:#55555e">Email</td><td><a href="mailto:${escapeHtml(message.email)}">${escapeHtml(message.email)}</a></td></tr>
<tr><td style="color:#55555e">Subject</td><td>${escapeHtml(message.subject)}</td></tr>
</table>
<div style="margin-top:16px;padding:16px;border-left:3px solid #f41067;background:#f7f7f9;white-space:pre-wrap;font-size:15px">${escapeHtml(message.message)}</div>
<p style="margin-top:16px;font-size:12px;color:#6e6e78">Sent ${escapeHtml(sentAt)} from ${escapeHtml(meta.origin)}. Reply to this email to answer ${escapeHtml(message.name)} directly.</p>
</body></html>`;

    let response: Response;
    try {
      response = await request('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${config.resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: config.from,
          to: [config.to],
          reply_to: message.email,
          subject: `[Portfolio] ${message.subject}`,
          text,
          html,
        }),
      });
    } catch {
      throw new Error('Could not connect to the Resend email API.');
    }

    if (!response.ok) throw new Error(`Resend API returned status ${response.status}.`);
  };
}
