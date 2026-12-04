import { Resend } from 'resend';
import { env } from '../config/env.ts';
import type { ContactMessage } from './contact.schema.ts';
import { confirmationEmail, ownerEmail } from './email-templates.ts';

const resend = new Resend(env.RESEND_API_KEY);

/** Error "esperado" del envío: el error handler lo responde como 502 */
export class EmailDeliveryError extends Error {}

/**
 * Único lugar que sabe CÓMO se envían los correos (igual que ContactApi en Angular).
 * Si mañana cambiás Resend por otro servicio, solo cambia este archivo.
 */
export async function sendContactMessage(msg: ContactMessage): Promise<void> {
  // Resend no lanza excepciones: devuelve { data, error }
  const { error } = await resend.emails.send({
    from: env.CONTACT_FROM,
    to: env.CONTACT_TO,
    replyTo: msg.email, // al tocar "Responder" le contestás directo al visitante
    ...ownerEmail(msg),
  });

  if (error) {
    throw new EmailDeliveryError(`Resend: ${error.name} - ${error.message}`);
  }

  // La confirmación es secundaria: si falla, tu mensaje ya llegó, así que no rompemos la respuesta.
  // Lleva un texto fijo (ver confirmationEmail) para que nadie use tu dominio para mandar spam.
  if (msg.sendCopy) {
    const confirmation = await resend.emails.send({
      from: env.CONTACT_FROM,
      to: msg.email,
      ...confirmationEmail(),
    });
    if (confirmation.error) {
      console.warn('No se pudo enviar la confirmación:', confirmation.error.message);
    }
  }
}
