import { z } from 'zod';

/**
 * Las variables de entorno se validan UNA vez al arrancar.
 * Si falta alguna, el servidor no arranca y dice cuál: mejor que fallar
 * recién cuando alguien manda el primer mensaje.
 */
const EnvSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  RESEND_API_KEY: z.string().startsWith('re_', 'RESEND_API_KEY debe empezar con "re_"'),
  CONTACT_TO: z.email(),
  CONTACT_FROM: z.string().min(1),
  // "a,b,c" → ["a", "b", "c"]
  ALLOWED_ORIGINS: z
    .string()
    .default('')
    .transform((value) => value.split(',').map((o) => o.trim()).filter(Boolean)),
});

const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Variables de entorno inválidas:');
  console.error(z.prettifyError(parsed.error));
  process.exit(1);
}

export const env = parsed.data;
