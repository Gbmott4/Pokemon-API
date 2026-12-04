import { prisma } from '../../src/infrastructure/database/prisma/client';
import { resetDatabase } from '../helpers/reset-db';
import { api, bearer, PASSWORD, registerAndLogin } from '../helpers/http';

describe('Fluxo de autenticação (integration)', () => {
  beforeEach(resetDatabase);

  afterAll(async () => {
    await resetDatabase();
    await prisma.$disconnect();
  });

  it('register → login → me → logout → token revogado (201, 200, 200, 200, 401)', async () => {
    const register = await api().post('/api/v1/auth/register').send({
      name: 'Cynthia',
      email: 'Cynthia@Sinnoh.com',
      city: 'Celestic',
      password: PASSWORD,
    });

    expect(register.status).toBe(201);
    expect(register.body.data).toMatchObject({
      email: 'cynthia@sinnoh.com',
      role: 'TRAINER',
    });
    expect(JSON.stringify(register.body)).not.toMatch(/password|\$2[aby]\$/);

    // Senha salva com hash bcrypt
    const row = await prisma.trainers.findUnique({
      where: { email: 'cynthia@sinnoh.com' },
    });
    expect(row?.password).toMatch(/^\$2[aby]\$/);

    const login = await api()
      .post('/api/v1/auth/login')
      .send({ email: 'cynthia@sinnoh.com', password: PASSWORD });

    expect(login.status).toBe(200);
    const { token, refreshToken } = login.body.data;
    expect(token.split('.')).toHaveLength(3);
    expect(refreshToken).toBeDefined();

    const me = await api().get('/api/v1/auth/me').set(bearer(token));
    expect(me.status).toBe(200);
    expect(me.body.data.email).toBe('cynthia@sinnoh.com');
    expect(me.body.data).not.toHaveProperty('password');

    const logout = await api().post('/api/v1/auth/logout').set(bearer(token));
    expect(logout.status).toBe(200);

    const blocked = await api().get('/api/v1/auth/me').set(bearer(token));
    expect(blocked.status).toBe(401);

    // O logout também apaga o refresh token
    const refresh = await api()
      .post('/api/v1/auth/refresh-token')
      .send({ refreshToken });
    expect(refresh.status).toBe(401);
  });

  it('recusa e-mail duplicado (409) e dados inválidos (400)', async () => {
    await registerAndLogin('Ash', 'ash@kanto.com');

    const duplicated = await api().post('/api/v1/auth/register').send({
      name: 'Ash 2',
      email: 'ash@kanto.com',
      city: 'Pallet',
      password: PASSWORD,
    });
    expect(duplicated.status).toBe(409);

    const invalid = await api()
      .post('/api/v1/auth/register')
      .send({ name: 'A', email: 'nao-e-email', city: 'P', password: '123' });
    expect(invalid.status).toBe(400);
    expect(invalid.body.details.map((d: { field: string }) => d.field)).toEqual(
      expect.arrayContaining(['name', 'email', 'password']),
    );
  });

  it('login inválido responde 401 com a mesma mensagem', async () => {
    await registerAndLogin('Ash', 'ash@kanto.com');

    const wrongPassword = await api()
      .post('/api/v1/auth/login')
      .send({ email: 'ash@kanto.com', password: 'errada123' });
    const unknownEmail = await api()
      .post('/api/v1/auth/login')
      .send({ email: 'ninguem@kanto.com', password: PASSWORD });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body.message).toBe(unknownEmail.body.message);
  });

  it('refresh token rotaciona: o antigo deixa de valer', async () => {
    const { refreshToken } = await registerAndLogin('Ash', 'ash@kanto.com');

    const first = await api()
      .post('/api/v1/auth/refresh-token')
      .send({ refreshToken });
    expect(first.status).toBe(200);
    expect(first.body.data.refreshToken).not.toBe(refreshToken);

    const reused = await api()
      .post('/api/v1/auth/refresh-token')
      .send({ refreshToken });
    expect(reused.status).toBe(401);

    const second = await api()
      .post('/api/v1/auth/refresh-token')
      .send({ refreshToken: first.body.data.refreshToken });
    expect(second.status).toBe(200);
  });
});
