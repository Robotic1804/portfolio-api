import type { ContactMessage } from './contact.schema.ts';

/**
 * Lo que escribe el visitante va dentro de HTML: hay que "escaparlo".
 * Si no, alguien podría mandar <script> o un link falso dentro del correo.
 */
function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const layout = (content: string) => `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#1f242d">
    ${content}
    <hr style="border:none;border-top:1px solid #ddd;margin:24px 0">
    <p style="font-size:12px;color:#888">Sent from the contact form at norman-webdesigner.com</p>
  </div>`;

const messageBlock = (message: string) =>
  `<div style="white-space:pre-wrap;background:#f4f7fa;border-left:4px solid #00abf0;padding:16px;border-radius:4px">${escapeHtml(message)}</div>`;

/** Correo que te llega a vos */
export function ownerEmail({ email, subject, message }: ContactMessage) {
  return {
    subject: `[Portfolio] ${subject}`,
    html: layout(`
      <h2 style="color:#00abf0">New message from your portfolio</h2>
      <p><strong>From:</strong> ${escapeHtml(email)}</p>
      <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
      ${messageBlock(message)}
      <p style="font-size:13px;color:#666">Hit "Reply" to answer: it goes straight to the sender.</p>`),
    text: `From: ${email}\nSubject: ${subject}\n\n${message}`,
  };
}

/**
 * Confirmación para el visitante, si marcó la casilla del formulario.
 *
 * A propósito NO repite nada de lo que escribió (ni asunto ni mensaje): si lo hiciera,
 * cualquiera podría llamar a la API con la dirección de un tercero y usar tu dominio
 * para mandarle el texto que quisiera (spam o phishing con tu nombre). Con un texto fijo,
 * el correo no le sirve a un spammer.
 */
export function confirmationEmail() {
  return {
    subject: 'Thanks for reaching out — Norman Navarro',
    html: layout(`
      <h2 style="color:#00abf0">Thanks for reaching out!</h2>
      <p>I got your message and I'll get back to you within 24 hours.</p>
      <p>— Norman Navarro</p>`),
    text: "Thanks for reaching out! I got your message and I'll get back to you within 24 hours.\n\n— Norman Navarro",
  };
}
