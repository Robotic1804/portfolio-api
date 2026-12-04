import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.ts';
import { contactRouter } from './contact/contact.routes.ts';
import { errorHandler, notFound } from './middleware/error-handler.ts';

export const app = express();

// En Render (y casi cualquier hosting) hay un proxy delante: sin esto,
// todas las visitas tendrían la IP del proxy y el rate limit bloquearía a todos juntos
app.set('trust proxy', 1);

app.use(helmet()); // headers de seguridad estándar
app.use(cors({ origin: env.ALLOWED_ORIGINS, methods: ['POST'] }));
app.use(express.json({ limit: '10kb' })); // un mensaje de 2000 caracteres entra de sobra

// Render lo llama para saber si el servidor está vivo
app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/contact', contactRouter);

app.use(notFound);
app.use(errorHandler);
