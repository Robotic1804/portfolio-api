import { z } from 'zod';

/**
 * Las MISMAS reglas que el formulario de Angular, repetidas en el servidor.
 * La validación del navegador es para la experiencia del usuario;
 * esta es la de seguridad: cualquiera puede llamar a la API sin pasar por el form.
 */
export const ContactSchema = z.object({
  email: z.email('Please enter a valid email.').max(254),
  subject: z.string().trim().min(3).max(120),
  message: z.string().trim().min(10).max(2000),
  // true = el visitante recibe una confirmación (texto fijo, sin repetir su mensaje)
  sendCopy: z.boolean().default(false),
  // Trampa anti-spam: un humano nunca la ve, así que siempre llega vacía
  // Sin límite acá: si la rechazáramos con 400, el bot se enteraría de la trampa.
  // La ruta la revisa y responde un "ok" falso.
  website: z.string().max(500).optional(),
});

// El tipo TypeScript se DEDUCE del esquema: una sola fuente de verdad
export type ContactMessage = z.infer<typeof ContactSchema>;
