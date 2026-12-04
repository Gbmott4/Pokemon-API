import express from 'express';
import request from 'supertest';
import { prisma } from '../../src/infrastructure/database/prisma/client';
import { createAuthRateLimiter } from '../../src/infrastructure/http/middlewares/rate-limiter';
import { resetDatabase } from '../helpers/reset-db';
import { api, bearer } from '../helpers/http';

describe('Segurança de borda e validação (integration)', () => {
  beforeEach(resetDatabase);

  afterAll(async () => {
    await resetDatabase();
    await prisma.$disconnect();
  });

  it('rota protegida sem token ou com token inválido → 401', async () => {
    expect((await api().get('/api/v1/me/team')).status).toBe(401);
    expect(
      (await api().get('/api/v1/me/team').set(bearer('abc.def.ghi'))).status,
    ).toBe(401);
    expect(
      (
        await api()
          .get('/api/v1/me/team')
          .set('Authorization', 'Token qualquer')
      ).status,
    ).toBe(401);
  });

  it('sanitiza XSS no cadastro antes de salvar', async () => {
    const response = await api().post('/api/v1/auth/register').send({
      name: '<script>alert("xss")</script>Red Trainer',
      email: 'red@kanto.com',
      city: '<b>Pallet</b>',
      password: 'charizard123',
    });

    expect(response.status).toBe(201);
    expect(response.body.data.name).toBe('Red Trainer');
    expect(response.body.data.city).toBe('Pallet');
  });

  it('JSON malformado → 400 e body acima de 10 kb → 413', async () => {
    const malformed = await api()
      .post('/api/v1/auth/login')
      .set('Content-Type', 'application/json')
      .send('{oi');
    expect(malformed.status).toBe(400);

    const huge = await api()
      .post('/api/v1/auth/register')
      .send({ name: 'a'.repeat(20_000) });
    expect(huge.status).toBe(413);
  });

  it('Helmet esconde o X-Powered-By e envia os headers defensivos', async () => {
    const response = await api().get('/api/v1/trainer-pokemons');

    expect(response.headers['x-powered-by']).toBeUndefined();
    expect(response.headers['x-frame-options']).toBe('DENY');
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['strict-transport-security']).toContain('max-age');
  });

  it('CORS só libera origens da whitelist', async () => {
    const evil = await api()
      .get('/api/v1/trainer-pokemons')
      .set('Origin', 'http://site-malicioso.com');
    const allowed = await api()
      .get('/api/v1/trainer-pokemons')
      .set('Origin', 'http://localhost:3000');

    expect(evil.headers['access-control-allow-origin']).toBeUndefined();
    expect(allowed.headers['access-control-allow-origin']).toBe(
      'http://localhost:3000',
    );
  });

  it('rate limiter de login bloqueia a 6ª tentativa com 429', async () => {
    const mini = express();
    mini.post(
      '/login',
      createAuthRateLimiter({ enabledInTest: true }),
      (_req, res) => res.status(401).json({ message: 'credenciais inválidas' }),
    );

    for (let i = 0; i < 5; i++) {
      expect((await request(mini).post('/login')).status).toBe(401);
    }

    const blocked = await request(mini).post('/login');
    expect(blocked.status).toBe(429);
    expect(blocked.body.message).toContain('Muitas tentativas');
  });

  it('/health responde 200 com o banco conectado', async () => {
    const response = await api().get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      status: 'healthy',
      database: 'connected',
    });
  });
});
