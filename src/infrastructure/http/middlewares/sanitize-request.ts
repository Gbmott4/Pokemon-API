import { NextFunction, Request, Response } from 'express';

// Campos que nunca são alterados (a senha vai direto para o bcrypt)
const SKIPPED_KEYS = new Set(['password']);

/** Remove tags HTML, javascript: e eventos inline (anti-XSS). */
export function sanitizeString(value: string): string {
  return value
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '');
}

export function deepSanitize(target: unknown): unknown {
  if (typeof target === 'string') {
    return sanitizeString(target);
  }

  if (Array.isArray(target)) {
    return target.map(deepSanitize);
  }

  if (target !== null && typeof target === 'object') {
    const result: Record<string, unknown> = {};

    for (const [key, value] of Object.entries(target)) {
      // Chaves com $ ou . são descartadas (proteção contra injeção de operadores)
      if (key.startsWith('$') || key.includes('.')) {
        continue;
      }

      result[key] = SKIPPED_KEYS.has(key) ? value : deepSanitize(value);
    }

    return result;
  }

  return target;
}

/**
 * Sanitiza body, params e query antes do Zod e dos controllers.
 * No Express 5, req.query é um getter só de leitura: por isso ele é
 * redefinido com Object.defineProperty em vez de atribuído.
 */
export function sanitizeRequest(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  if (req.body && typeof req.body === 'object') {
    req.body = deepSanitize(req.body);
  }

  if (req.params && typeof req.params === 'object') {
    req.params = deepSanitize(req.params) as Request['params'];
  }

  const query = req.query;

  if (query && typeof query === 'object' && Object.keys(query).length > 0) {
    Object.defineProperty(req, 'query', {
      value: deepSanitize(query),
      writable: true,
      configurable: true,
      enumerable: true,
    });
  }

  return next();
}
