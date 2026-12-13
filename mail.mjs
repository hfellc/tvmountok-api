// Customer emails via SMTP (plain text). Disabled when SMTP_HOST is unset.
import nodemailer from 'nodemailer';

const env = process.env;
const FROM = env.MAIL_FROM || 'TV Mount OK <contact@tvmountok.com>';
const BCC = env.MAIL_BCC || '';
const TZ = env.BUSINESS_TZ || 'America/Chicago';
const PHONE = env.BUSINESS_PHONE || '';
export const mailEnabled = !!(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);

const transport = mailEnabled
  ? nodemailer.createTransport({
      host: env.SMTP_HOST, port: Number(env.SMTP_PORT || 465), secure: Number(env.SMTP_PORT || 465) === 465,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS }, connectionTimeout: 15000, socketTimeout: 20000,
    })
  : null;

const when = (iso) => new Date(iso).toLocaleString('en-US', { timeZone: TZ, weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
const first = (n) => String(n).trim().split(/\s+/)[0] || 'there';
const sign = () => `\nTV Mount OK (veteran-owned)\ncontact@tvmountok.com${PHONE ? '\n' + PHONE : ''}\ntvmountok.com`;

// ---- HTML layout: table-based, inline styles, web-safe fonts so Outlook (Word engine) renders it like Gmail/Apple Mail ----
const FONT = 'Arial, Helvetica, sans-serif';
const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const telHref = PHONE.replace(/[^\d+]/g, '').replace(/^(\d{10})$/, '+1$1');

const para = (t) => `<p style="margin:0 0 16px 0;font-family:${FONT};font-size:16px;line-height:24px;color:#2b2b33;">${t}</p>`;

const detailsTable = (rows) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f4f6fb" style="background-color:#f4f6fb;border-left:4px solid #006cf6;margin:0 0 20px 0;"><tr><td style="padding:14px 18px;">
${rows.map(([k, v]) => `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%"><tr><td width="104" valign="top" style="font-family:${FONT};font-size:13px;line-height:22px;color:#6b7080;text-transform:uppercase;letter-spacing:0.5px;">${k}</td><td valign="top" style="font-family:${FONT};font-size:16px;line-height:22px;color:#0b0b10;font-weight:bold;">${v}</td></tr></table>`).join('\n')}
</td></tr></table>`;

const signature = () => `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-top:28px;"><tr><td style="border-top:2px solid #006cf6;padding-top:18px;">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td valign="top" style="padding-right:20px;"><img src="cid:tvmok-logo" width="200" alt="TV Mount OK" style="display:block;width:200px;height:auto;border:0;outline:none;"></td>
<td valign="top" style="border-left:1px solid #d7dbe6;padding-left:20px;font-family:${FONT};font-size:14px;line-height:22px;color:#2b2b33;">
<b style="font-size:15px;color:#0b0b10;">TV Mount OK</b><br>
<span style="color:#6b7080;">Veteran-owned &middot; TV mounting &amp; smart home installs &middot; Sapulpa, Tulsa &amp; surrounding area</span><br>
${PHONE ? `<a href="tel:${esc(telHref)}" style="color:#006cf6;text-decoration:none;">${esc(PHONE)}</a><br>` : ''}
<a href="mailto:contact@tvmountok.com" style="color:#006cf6;text-decoration:none;">contact@tvmountok.com</a><br>
<a href="https://tvmountok.com" style="color:#006cf6;text-decoration:none;">tvmountok.com</a>
</td></tr></table>
</td></tr></table>`;

function wrap(preheader, body) {
  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light">
<!--[if mso]><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml><![endif]-->
<title>TV Mount OK</title></head>
<body style="margin:0;padding:0;background-color:#eef0f5;">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:#eef0f5;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#eef0f5" style="background-color:#eef0f5;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="width:100%;max-width:600px;background-color:#ffffff;">
<tr><td height="6" bgcolor="#006cf6" style="background-color:#006cf6;font-size:0;line-height:0;">&nbsp;</td></tr>
<tr><td style="padding:32px 36px 28px 36px;">${body}${signature()}</td></tr>
</table>
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;"><tr><td align="center" style="padding:16px 12px;font-family:${FONT};font-size:12px;line-height:18px;color:#8a8fa0;">TV Mount OK LLC &middot; Veteran-owned &middot; Sapulpa, Oklahoma<br>You are receiving this because you requested a quote from TV Mount OK.</td></tr></table>
</td></tr></table>
</body></html>`;
}

const logoAttachment = { filename: 'tv-mount-ok.png', path: new URL('./assets/email-logo.png', import.meta.url).pathname, cid: 'tvmok-logo', contentDisposition: 'inline' };

// Smart-home leads get smart-home wording; everything else is a TV job.
const isSmart = (l) => /smart/i.test(l.service || '');
const jobKind = (l) => (isSmart(l) ? 'smart home installation' : 'TV mounting');
const photoHint = (l) => `If you have photos of ${isSmart(l) ? 'the spot and the device' : 'the wall or the TV'}, just reply to this email and attach them.`;

export function ackEmail(l) {
  const text = `Hi ${first(l.name)},\n\nThanks for reaching out. We received your request${l.service ? ' for ' + l.service : ''} in ${l.town}.\n\nWe will review the details and reply with a price and available times. ${photoHint(l)}\n${sign()}\n`;
  const html = wrap('We received your request and will reply with a price and times.',
    para(`Hi ${esc(first(l.name))},`) +
    para(`Thanks for reaching out. We received your request${l.service ? ' for <b>' + esc(l.service) + '</b>' : ''} in ${esc(l.town)}.`) +
    para(`We will review the details and reply with a price and available times. ${esc(photoHint(l))}`));
  return { subject: `We got your ${jobKind(l)} request`, text, html };
}

// Appointment confirmation: TV mounting and smart-home versions (adapted from Rob's Honor First template).
const TECH = env.TECHNICIAN || 'Robert D.';
const dayOf = (iso) => new Date(iso).toLocaleDateString('en-US', { timeZone: TZ, weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
const timeOf = (iso) => new Date(iso).toLocaleTimeString('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
const heading = (t) => `<p style="margin:26px 0 10px 0;font-family:${FONT};font-size:17px;line-height:24px;font-weight:bold;color:#0b0b10;">${t}</p>`;
const bullets = (items) => `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:0 0 6px 0;">${items.map((t) =>
  `<tr><td width="20" valign="top" style="font-family:${FONT};font-size:16px;line-height:24px;color:#006cf6;padding:0 0 8px 0;">&bull;</td><td valign="top" style="font-family:${FONT};font-size:16px;line-height:24px;color:#2b2b33;padding:0 0 8px 0;">${t}</td></tr>`).join('')}</table>`;

const CONFIRM_COPY = {
  tv: {
    expect: [
      'Your technician will arrive at the scheduled time.',
      (l) => (/premium|hidden|conceal|in-wall/i.test(`${l.service} ${l.size}`)
        ? 'With in-wall wire concealment or the Premium Mount, plan on about 1 to 2 hours.'
        : 'A standard mount usually takes under an hour. If we are hiding the wires in the wall, plan on 1 to 2 hours.'),
      'We will make sure your TV is mounted safely, securely and at the best viewing height.',
    ],
    prepare: [
      'The TV and mount are on site (if you are getting the mount from us, we will bring it).',
      'The wall where the TV will go, and the space in front of it, are clear and easy to reach.',
      'Your cable box, streaming device, game console or soundbar is handy if you want it connected.',
      'An adult (18+) is home during the appointment.',
      'Pets are secured so everyone stays safe.',
    ],
    closing: 'We look forward to seeing you and getting your TV on the wall.',
  },
  smart: {
    expect: [
      'Your technician will arrive at the scheduled time.',
      'We check your wiring first. If something is not compatible (for example a thermostat with no C-wire, or a switch box with no neutral wire), we explain your options before doing any work.',
      'Install time depends on the devices. Most single devices take under an hour.',
      'Before we leave, everything is connected to your Wi-Fi and the app, and we test it with you.',
    ],
    prepare: [
      'Your device(s) are on site with everything that came in the box.',
      'You know your Wi-Fi network name and password.',
      'You have downloaded the device\'s app and signed in or created your account, so the device is registered to you.',
      'We can reach each install spot (including the garage for a door opener), and the breaker panel if a switch, floodlight or hardwired detector is being replaced (power is turned off briefly).',
      'An adult (18+) is home during the appointment.',
      'Pets are secured so everyone stays safe.',
    ],
    closing: 'We look forward to getting your smart home set up.',
  },
};
const POLICIES = [
  'Payment is due when the job is complete. We accept card, Cash App, Venmo or Zelle.',
  'If you need to reschedule, please let us know at least 24 hours in advance to avoid a rescheduling fee.',
];

export function confirmEmail(l) {
  const base = CONFIRM_COPY[isSmart(l) ? 'smart' : 'tv'];
  const copy = { ...base, expect: base.expect.map((t) => (typeof t === 'function' ? t(l) : t)) };
  const kind = jobKind(l);
  const where = l.address ? `${l.address}${l.town && !String(l.address).toLowerCase().includes(String(l.town).toLowerCase()) ? ', ' + l.town : ''}` : `${l.town}, OK`;
  const rows = [['Date', dayOf(l.scheduled_start)], ['Time', timeOf(l.scheduled_start)], ['Location', where]];
  if (l.service) rows.push(['Job', `${l.service}${l.size && !isSmart(l) ? ' (' + l.size + ')' : ''}`]);
  if (l.price != null) rows.push(['Price', `$${l.price}`]);
  rows.push(['Technician', TECH]);
  const contact = `${PHONE ? `call or text ${PHONE}, or ` : ''}just reply to this email`;

  const text = [
    `Hi ${first(l.name)},`, '',
    `Thank you for choosing TV Mount OK, a local veteran-owned business. This email confirms your upcoming ${kind} appointment. Please review the details below.`, '',
    'APPOINTMENT DETAILS', ...rows.map(([k, v]) => `${k}: ${v}`), '',
    'WHAT TO EXPECT', ...copy.expect.map((t) => `- ${t}`), '',
    'HOW TO PREPARE', 'To help everything go smoothly, please make sure:', ...copy.prepare.map((t) => `- ${t}`), '',
    'PAYMENT & POLICIES', ...POLICIES.map((t) => `- ${t}`), '',
    'QUESTIONS?', `We are here to help: ${contact}. You can also visit tvmountok.com.`, '',
    copy.closing, '', 'With gratitude,', TECH, sign(), '',
  ].join('\n');

  const html = wrap(`Confirmed: ${dayOf(l.scheduled_start)} at ${timeOf(l.scheduled_start)}`,
    para(`Hi ${esc(first(l.name))},`) +
    para(`Thank you for choosing TV Mount OK, a local veteran-owned business. This email confirms your upcoming <b>${esc(kind)}</b> appointment. Please review the details below.`) +
    heading('&#128197; Appointment details') + detailsTable(rows.map(([k, v]) => [k, esc(v)])) +
    heading('&#128295; What to expect') + bullets(copy.expect.map(esc)) +
    heading('&#128230; How to prepare') + para('To help everything go smoothly, please make sure:') + bullets(copy.prepare.map(esc)) +
    heading('&#128179; Payment &amp; policies') + bullets(POLICIES.map(esc)) +
    heading('&#128222; Questions?') + para(`We are here to help: ${esc(contact)}. You can also visit <a href="https://tvmountok.com" style="color:#006cf6;">tvmountok.com</a>.`) +
    para(esc(copy.closing)) + para(`With gratitude,<br>${esc(TECH)}`));
  return { subject: `Confirmed: your ${kind} appointment on ${dayOf(l.scheduled_start).replace(/, \d{4}$/, '')}`, text, html };
}

export async function sendMail(to, { subject, text, html }) {
  if (!transport) return { ok: false, error: 'email not configured' };
  try {
    await transport.sendMail({ from: FROM, to, bcc: BCC || undefined, replyTo: 'contact@tvmountok.com', subject, text, html, attachments: html ? [logoAttachment] : undefined });
    return { ok: true };
  } catch (e) { console.error('mail error', e.message); return { ok: false, error: e.message.slice(0, 120) }; }
}
