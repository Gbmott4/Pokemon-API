import request from 'supertest';
import { hash } from 'bcryptjs';
import { app } from '../../src/main/app';
import { prisma } from '../../src/infrastructure/database/prisma/client';
import { Role } from '../../src/domain/entities/trainer';

export const api = () => request(app);

export const PASSWORD = 'senhaSegura123';

/** Cadastra pela API e faz login. Devolve id, token e refreshToken. */
export async function registerAndLogin(name: string, email: string) {
  const register = await api()
    .post('/api/v1/auth/register')
    .send({ name, email, city: 'Pallet', password: PASSWORD });

  const login = await api()
    .post('/api/v1/auth/login')
    .send({ email, password: PASSWORD });

  return {
    id: register.body.data.id as string,
    token: login.body.data.token as string,
    refreshToken: login.body.data.refreshToken as string,
  };
}

/** Cria um treinador com papel específico direto no banco e faz login. */
export async function createWithRoleAndLogin(
  name: string,
  email: string,
  role: Role,
) {
  const trainer = await prisma.trainers.create({
    data: {
      name,
      email,
      city: 'Indigo',
      password: await hash(PASSWORD, 4),
      role,
    },
  });

  const login = await api()
    .post('/api/v1/auth/login')
    .send({ email, password: PASSWORD });

  return { id: trainer.id, token: login.body.data.token as string };
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });
