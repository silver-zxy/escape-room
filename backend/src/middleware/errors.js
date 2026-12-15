/** Fehler mit HTTP-Statuscode, dessen Text an den Client geht. */
export class HttpError extends Error {
  /**
   * @param {number} status
   * @param {string} message
   */
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** Antwortet mit 404 auf unbekannte API-Routen. */
export function notFound(req, _res, next) {
  next(new HttpError(404, `Route ${req.method} ${req.originalUrl} gibt es nicht`));
}

/** Gibt alle Fehler als { error } aus. Details zu 500ern landen nur im Log. */
export function errorHandler(err, _req, res, _next) {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Ungültiges JSON' });
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  if (status === 401) res.set('WWW-Authenticate', 'Basic realm="Escape Room", charset="UTF-8"');
  res.status(status).json({ error: status >= 500 ? 'Interner Serverfehler' : err.message });
}
