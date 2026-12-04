import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { ContactSchema } from './contact.schema.ts';
import { sendContactMessage } from './contact.service.ts';

export const contactRouter = Router();

// Máximo 5 mensajes por IP cada hora: frena el spam y que usen tu form
// para mandar "copias" a direcciones ajenas
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8', // informa el límite en los headers de la respuesta
  legacyHeaders: false,
  message: { error: 'Too many messages. Please try again later.' },
});

// Express 5: si una función async lanza un error, llega solo al error handler
// (en Express 4 había que envolverla o usar try/catch + next(err))
contactRouter.post('/', contactLimiter, async (req, res) => {
  const result = ContactSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({
      error: 'Invalid data.',
      // { email: ["Please enter a valid email."], ... }
      fields: z.flattenError(result.error).fieldErrors,
    });
    return;
  }

  // Bot detectado (llenó la trampa): respondemos "ok" para que no lo sepa
  if (result.data.website) {
    res.status(202).json({ ok: true });
    return;
  }

  await sendContactMessage(result.data);
  res.status(202).json({ ok: true });
});
