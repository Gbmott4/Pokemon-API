import { prisma } from '../../src/infrastructure/database/prisma/client';
import { resetDatabase } from '../helpers/reset-db';
import {
  api,
  bearer,
  createWithRoleAndLogin,
  registerAndLogin,
} from '../helpers/http';

describe('RBAC e dono do recurso (integration)', () => {
  beforeEach(resetDatabase);

  afterAll(async () => {
    await resetDatabase();
    await prisma.$disconnect();
  });

  const changeRole = (id: string, token: string, role: string) =>
    api()
      .patch(`/api/v1/trainers/${id}/role`)
      .set(bearer(token))
      .send({ role });

  it('TRAINER recebe 403; ADMIN promove; GYM_LEADER não concede ADMIN', async () => {
    const ash = await registerAndLogin('Ash', 'ash@kanto.com');
    const misty = await registerAndLogin('Misty', 'misty@kanto.com');
    const admin = await createWithRoleAndLogin('Oak', 'oak@kanto.com', 'ADMIN');

    expect((await changeRole(misty.id, ash.token, 'GYM_LEADER')).status).toBe(
      403,
    );

    const promoted = await changeRole(misty.id, admin.token, 'GYM_LEADER');
    expect(promoted.status).toBe(200);
    expect(promoted.body.data.role).toBe('GYM_LEADER');

    // O token antigo da Misty ainda diz TRAINER: login de novo
    const mistyLogin = await api()
      .post('/api/v1/auth/login')
      .send({ email: 'misty@kanto.com', password: 'senhaSegura123' });
    const leaderToken = mistyLogin.body.data.token;

    expect((await changeRole(ash.id, leaderToken, 'GYM_LEADER')).status).toBe(
      200,
    );
    expect((await changeRole(ash.id, leaderToken, 'ADMIN')).status).toBe(403);
    expect((await changeRole(admin.id, leaderToken, 'TRAINER')).status).toBe(
      403,
    );
    expect((await changeRole(admin.id, admin.token, 'TRAINER')).status).toBe(
      403,
    );
    expect((await changeRole(ash.id, admin.token, 'MESTRE')).status).toBe(400);
  });

  it('PUT/DELETE de treinador: só o próprio ou ADMIN', async () => {
    const ash = await registerAndLogin('Ash', 'ash@kanto.com');
    const misty = await registerAndLogin('Misty', 'misty@kanto.com');
    const admin = await createWithRoleAndLogin('Oak', 'oak@kanto.com', 'ADMIN');
    const body = { name: 'Ash K.', email: 'ash@kanto.com', city: 'Viridian' };

    const byMisty = await api()
      .put(`/api/v1/trainers/${ash.id}`)
      .set(bearer(misty.token))
      .send(body);
    expect(byMisty.status).toBe(403);

    const byAsh = await api()
      .put(`/api/v1/trainers/${ash.id}`)
      .set(bearer(ash.token))
      .send(body);
    expect(byAsh.status).toBe(200);
    expect(byAsh.body.data.city).toBe('Viridian');

    // Consulta pública não mostra e-mail
    const publicView = await api().get(`/api/v1/trainers/${ash.id}`);
    expect(publicView.status).toBe(200);
    expect(publicView.body.data).not.toHaveProperty('email');

    expect(
      (
        await api()
          .delete(`/api/v1/trainers/${ash.id}`)
          .set(bearer(misty.token))
      ).status,
    ).toBe(403);
    expect(
      (
        await api()
          .delete(`/api/v1/trainers/${misty.id}`)
          .set(bearer(admin.token))
      ).status,
    ).toBe(204);
  });
});
