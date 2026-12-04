import type { ErrorRequestHandler, RequestHandler } from 'express';
import { EmailDeliveryError } from '../contact/contact.service.ts';

export const notFound: RequestHandler = (_req, res) => {
  res.status(404).json({ error: 'Not found.' });
};

// 4 parámetros = Express lo reconoce como manejador de errores
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  // JSON mal formado en el body
  if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Invalid JSON.' });
    return;
  }

  console.error(err);

  // El detalle queda en el log del servidor; al cliente nunca se le muestra
  const status = err instanceof EmailDeliveryError ? 502 : 500;
  res.status(status).json({ error: 'Could not send your message. Please try again later.' });
};
